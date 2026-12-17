import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ajukanKeluhan, bayarTagihan, createBooking, getKamarAktifPenghuni,
  getKamarKosong, getKeluhanPenghuni, getTagihanPenghuni, getTenantBookings,
  getTransaksiPenghuni,
} from "../api/api";
import DashboardShell from "./DashboardShell";
import Icon from "./Icon";
import RoomCard from "./RoomCard";
import { formatRupiah } from "../utils/format";

const nav = [
  { id: "overview", label: "Ringkasan", icon: "grid" },
  { id: "booking", label: "Booking & hunian", icon: "bed" },
  { id: "bills", label: "Tagihan", icon: "receipt" },
  { id: "care", label: "Perawatan", icon: "wrench" },
  { id: "profile", label: "Profil", icon: "users" },
];

const money = (value) => formatRupiah(value || 0);
const dateLabel = (value) => value ? new Date(`${value}T00:00:00`).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : "-";

export default function PenghuniDashboard({ user, initialRoomNumber, onLogout, showNotice, onOpenInvoice }) {
  const [active, setActive] = useState("overview");
  const [rooms, setRooms] = useState([]);
  const [activeRooms, setActiveRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [bills, setBills] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [bookingForm, setBookingForm] = useState({ tanggalMasuk: new Date().toISOString().slice(0, 10), durasiBulan: 6, catatan: "" });
  const [complaintForm, setComplaintForm] = useState({ judul: "", kategori: "Fasilitas", nomorKamar: "", deskripsi: "", waktuAkses: "", fotoUrl: "" });
  const [payTarget, setPayTarget] = useState(null);
  const [payMethod, setPayMethod] = useState("Transfer Bank");

  const load = useCallback(async () => {
    setLoading(true);
    const tasks = await Promise.allSettled([
      getKamarAktifPenghuni(user.nik), getTenantBookings(user.nik), getTagihanPenghuni(user.nik),
      getKeluhanPenghuni(user.nik), getTransaksiPenghuni(user.nik), getKamarKosong(),
    ]);
    const assign = (index, setter) => { if (tasks[index].status === "fulfilled") setter(tasks[index].value || []); };
    assign(0, setActiveRooms); assign(1, setBookings); assign(2, setBills);
    assign(3, setComplaints); assign(4, setTransactions); assign(5, setRooms);
    const failed = tasks.find((task) => task.status === "rejected");
    if (failed) showNotice("error", failed.reason?.message || "Sebagian data penghuni tidak dapat dimuat.");
    setLoading(false);
  }, [user.nik, showNotice]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (!initialRoomNumber || rooms.length === 0) return;
    const requestedRoom = rooms.find((room) => room.nomorKamar === initialRoomNumber);
    if (requestedRoom) {
      setSelectedRoom(requestedRoom);
      setActive("booking");
    }
    window.history.replaceState({}, "", "/app");
  }, [initialRoomNumber, rooms]);

  const nextBill = useMemo(() => bills.find((bill) => !bill.statusLunas), [bills]);
  const activeRoom = activeRooms[0];
  const pendingBookings = bookings.filter((booking) => booking.status === "MENUNGGU");
  const openComplaints = complaints.filter((item) => !["Selesai", "Selesai Diperbaiki"].includes(item.statusPerbaikan));

  const submitBooking = async (event) => {
    event.preventDefault();
    if (!selectedRoom) return;
    try {
      const result = await createBooking({ nikPenghuni: user.nik, nomorKamar: selectedRoom.nomorKamar,
        tanggalMasuk: bookingForm.tanggalMasuk, durasiBulan: Number(bookingForm.durasiBulan), catatan: bookingForm.catatan });
      showNotice("success", `Pengajuan ${result.idBooking} terkirim. Pemilik akan meninjau permintaanmu.`);
      setSelectedRoom(null); setBookingForm({ tanggalMasuk: new Date().toISOString().slice(0, 10), durasiBulan: 6, catatan: "" });
      await load();
    } catch (error) { showNotice("error", error.message); }
  };

  const submitPayment = async (event) => {
    event.preventDefault();
    if (!payTarget) return;
    try {
      const invoice = await bayarTagihan(payTarget.idTagihan, {
        jumlahBayar: Number(payTarget.totalTagihan || (Number(payTarget.nominal || 0) + Number(payTarget.denda || 0))),
        diskon: 0, metodeBayar: payMethod, tanggalBayar: new Date().toISOString().slice(0, 10),
      });
      setPayTarget(null);
      await load();
      onOpenInvoice?.(invoice.idTransaksi);
    } catch (error) { showNotice("error", error.message); }
  };

  const handleComplaintPhoto = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showNotice("error", "Lampiran harus berupa file gambar.");
      return;
    }
    if (file.size > 1.5 * 1024 * 1024) {
      showNotice("error", "Ukuran foto maksimal 1,5 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setComplaintForm((current) => ({ ...current, fotoUrl: String(reader.result || "") }));
    reader.onerror = () => showNotice("error", "Foto tidak dapat dibaca. Coba pilih file lain.");
    reader.readAsDataURL(file);
  };

  const submitComplaint = async (event) => {
    event.preventDefault();
    if (!complaintForm.nomorKamar) return showNotice("error", "Pilih kamar yang akan dilaporkan.");
    try {
      const data = await ajukanKeluhan({ nikPenghuni: user.nik, ...complaintForm });
      setComplaintForm({ judul: "", kategori: "Fasilitas", nomorKamar: activeRoom?.nomorKamar || "", deskripsi: "", waktuAkses: "", fotoUrl: "" });
      await load();
      showNotice("success", `Laporan ${data.idKeluhan} berhasil dikirim.`);
    } catch (error) { showNotice("error", error.message); }
  };

  const content = () => {
    if (active === "overview") return <>
      <div className="page-heading"><div><span className="eyebrow">RUANG KERJA / RINGKASAN</span><h1>Selamat datang, {user.nama?.split(" ")[0]}.</h1><p>Pantau hunian, tagihan, dan laporan perawatanmu.</p></div><span className="today-chip">{new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long" })}</span></div>
      {activeRoom ? <section className="tenant-home-banner"><img src={activeRoom.tipeKamar === "VIP" ? "/images/kamar-vip.webp" : "/images/kamar-reguler.webp"} alt="Kamar aktif"/><div><span className="eyebrow">HUNIAN AKTIF · {activeRoom.tipeKamar} / {activeRoom.nomorKamar}</span><h2>Kos Melati Indah</h2><p>Jl. Veteran No. 45, Gresik · Kamar {activeRoom.nomorKamar}</p></div><button className="btn-outline" onClick={() => setActive("booking")}>Detail hunian <Icon name="arrow" size={15}/></button></section> : <section className="notice-banner"><strong>Belum ada hunian aktif</strong><span>Jelajahi kamar tersedia dan ajukan booking untuk memulai masa tinggal.</span><button className="btn-primary" onClick={() => setActive("booking")}>Cari kamar <Icon name="arrow" size={15}/></button></section>}
      <div className="metric-grid three"><Metric icon="wallet" label="Tagihan berikutnya" value={nextBill ? money(nextBill.totalTagihan) : "Tidak ada"} note={nextBill ? nextBill.bulanTagihan : "Semua tagihan tercatat lunas"}/><Metric icon="wrench" label="Laporan perawatan" value={`${openComplaints.length} aktif`} note="Dalam pemantauan pengelola"/><Metric icon="calendar" label="Booking menunggu" value={pendingBookings.length} note="Pengajuan yang perlu ditinjau"/></div>
      <div className="content-grid two"><section className="panel"><PanelTitle title="Tagihan sewa" action="Lihat semua" onAction={() => setActive("bills")}/>{bills.slice(0, 3).map((bill) => <div className="list-row" key={bill.idTagihan}><div><strong>{bill.bulanTagihan}</strong><small>{bill.idTagihan} · {money(bill.totalTagihan)}</small></div><Status status={bill.statusLunas ? "LUNAS" : "BELUM LUNAS"}/></div>)}{bills.length === 0 && <Empty text="Belum ada data tagihan."/>}</section><section className="panel"><PanelTitle title="Aktivitas hunian" action="Lihat perawatan" onAction={() => setActive("care")}/>{complaints.slice(0, 3).map((item) => <div className="list-row" key={item.idKeluhan}><div><strong>{item.judul || item.deskripsi}</strong><small>{item.idKeluhan} · Kamar {item.nomorKamar}</small></div><Status status={item.statusPerbaikan}/></div>)}{complaints.length === 0 && <Empty text="Belum ada laporan perawatan."/>}</section></div>
    </>;

    if (active === "booking") return <>
      <PageHeading eyebrow="PENGHUNI / BOOKING & HUNIAN" title="Booking dan hunian" subtitle="Ajukan kamar baru dan pantau status pengajuan maupun masa tinggalmu."/>
      {activeRoom && <section className="tenant-home-banner compact"><img src={activeRoom.tipeKamar === "VIP" ? "/images/kamar-vip.webp" : "/images/kamar-reguler.webp"} alt="Kamar aktif"/><div><span className="eyebrow">HUNIAN AKTIF</span><h2>Kamar {activeRoom.nomorKamar} · {activeRoom.tipeKamar}</h2><p>Kos Melati Indah · Gresik</p></div><Status status="AKTIF"/></section>}
      <section className="panel"><PanelTitle title="Pengajuan booking saya"/><div className="booking-list">{bookings.map((booking) => <div className="booking-row" key={booking.idBooking}><div className="booking-room-mark"><Icon name="bed" size={20}/></div><div className="booking-row-main"><strong>Kamar {booking.nomorKamar} · {booking.tipeKamar}</strong><small>{dateLabel(booking.tanggalMasuk)} · {booking.durasiBulan} bulan · {booking.idBooking}</small>{booking.status === "DISETUJUI" && <small className="success-text">Disetujui. Tagihan awal telah dibuat pada menu Tagihan.</small>}{booking.status === "MENUNGGU" && <small>Pengajuan diterima. Ketersediaan kamar menunggu konfirmasi pemilik.</small>}</div><Status status={booking.status}/></div>)}{bookings.length === 0 && <Empty text="Belum ada pengajuan booking."/>}</div></section>
      {bookings.filter((booking) => booking.status === "DISETUJUI").map((booking) => <section className="panel checkin-panel" key={`checkin-${booking.idBooking}`}><div className="panel-title"><div><span className="eyebrow">BOOKING {booking.idBooking} DISETUJUI</span><h2>Persiapan masuk</h2><p>Simpan jadwal dan ikuti panduan check-in sebelum mulai tinggal.</p></div><Status status="Disetujui"/></div><div className="content-grid two"><div className="checkin-steps"><article><span>01</span><div><strong>Konfirmasi jam kedatangan</strong><p>Pastikan waktu kedatangan sudah sesuai dengan tanggal masuk yang diajukan.</p></div></article><article><span>02</span><div><strong>Siapkan identitas</strong><p>Bawa identitas diri untuk pencocokan data saat serah terima kamar.</p></div></article><article><span>03</span><div><strong>Serah terima kunci dan kamar</strong><p>Temui pengelola dan periksa kondisi kamar bersama sebelum menempati kamar.</p></div></article></div><aside className="checkin-address"><span className="eyebrow">RINGKASAN KEDATANGAN</span><strong>{booking.namaProperti || "Kos Melati Indah"}</strong><p>{booking.alamatProperti || "Jl. Veteran No. 45, Gresik"}</p><div className="side-stat"><span>Kamar</span><strong>{booking.nomorKamar}</strong></div><div className="side-stat"><span>Tanggal masuk</span><strong>{dateLabel(booking.tanggalMasuk)}</strong></div><div className="side-stat"><span>Durasi</span><strong>{booking.durasiBulan} bulan</strong></div><button className="btn-primary btn-block" onClick={() => setActive("bills")}>Lihat tagihan <Icon name="arrow" size={14}/></button></aside></div></section>)}
      <section className="panel"><PanelTitle title="Kamar tersedia" description="Pilih kamar yang ingin kamu ajukan. Booking perlu persetujuan pemilik."/><div className="room-grid dashboard-room-grid">{rooms.map((room) => <RoomCard key={room.nomorKamar} kamar={room} actionSlot={<button className="btn-primary btn-block" onClick={() => setSelectedRoom(room)}>Pilih kamar <Icon name="arrow" size={14}/></button>}/>)}</div>{rooms.length === 0 && <Empty text="Belum ada kamar yang tersedia."/>}</section>
      {selectedRoom && <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setSelectedRoom(null)}><form className="modal-card" onSubmit={submitBooking}><button type="button" className="modal-close" onClick={() => setSelectedRoom(null)}>×</button><span className="eyebrow">PENGAJUAN KAMAR</span><h2>Ajukan Kamar {selectedRoom.nomorKamar}</h2><p className="muted">{selectedRoom.tipeKamar} · {money(selectedRoom.totalHargaSewa)} per bulan</p><div className="form-grid-two"><label>Tanggal masuk<input type="date" value={bookingForm.tanggalMasuk} onChange={(e) => setBookingForm({ ...bookingForm, tanggalMasuk: e.target.value })} required/></label><label>Durasi sewa<select value={bookingForm.durasiBulan} onChange={(e) => setBookingForm({ ...bookingForm, durasiBulan: e.target.value })}><option value="1">1 bulan</option><option value="3">3 bulan</option><option value="6">6 bulan</option><option value="12">12 bulan</option></select></label></div><label>Catatan untuk pemilik (opsional)<textarea rows="3" value={bookingForm.catatan} onChange={(e) => setBookingForm({ ...bookingForm, catatan: e.target.value })} placeholder="Contoh: Saya dapat check-in setelah pukul 14.00."/></label><div className="info-callout"><Icon name="calendar"/><span>Pengajuan akan menunggu persetujuan pemilik. Belum ada pembayaran sebelum booking disetujui.</span></div><button className="btn-primary btn-block" type="submit">Kirim booking <Icon name="arrow" size={15}/></button></form></div>}
    </>;

    if (active === "bills") return <>
      <PageHeading eyebrow="PENGHUNI / TAGIHAN" title="Tagihan dan pembayaran" subtitle="Periksa rincian tagihan, lakukan pembayaran simulasi, dan buka invoice setelah transaksi tercatat."/>
      <div className="bill-layout"><section className="panel"><PanelTitle title="Daftar tagihan" description="Tagihan disimpan di database dan diperbarui setelah transaksi."/>{bills.map((bill) => <article className="bill-card" key={bill.idTagihan}><div className="bill-card-header"><div><span className="eyebrow">{bill.idTagihan}</span><h3>{bill.bulanTagihan}</h3></div><Status status={bill.statusLunas ? "LUNAS" : "BELUM LUNAS"}/></div><strong className="bill-amount">{money(bill.totalTagihan)}</strong><div className="bill-breakdown"><span>Sewa kamar <b>{money(bill.nominal)}</b></span><span>Denda <b>{money(bill.denda)}</b></span></div>{!bill.statusLunas && <button className="btn-primary" onClick={() => setPayTarget(bill)}>Bayar tagihan <Icon name="arrow" size={15}/></button>}</article>)}{bills.length === 0 && <Empty text="Belum ada tagihan untuk akun ini."/>}</section><section className="panel payment-side"><span className="side-icon"><Icon name="wallet" size={22}/></span><h3>Pembayaran tercatat</h3><p>Pembayaran pada aplikasi ini merupakan simulasi transaksi untuk tugas SmartKos. Tidak ada dana yang benar-benar ditransfer.</p><div className="side-stat"><span>Tagihan belum lunas</span><strong>{bills.filter((item) => !item.statusLunas).length}</strong></div><div className="side-stat"><span>Total transaksi</span><strong>{transactions.length}</strong></div></section></div>
      {payTarget && <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setPayTarget(null)}><form className="modal-card" onSubmit={submitPayment}><button type="button" className="modal-close" onClick={() => setPayTarget(null)}>×</button><span className="eyebrow">KONFIRMASI PEMBAYARAN</span><h2>{payTarget.bulanTagihan}</h2><p className="muted">Tagihan {payTarget.idTagihan}</p><div className="payment-total"><span>Total dibayar</span><strong>{money(payTarget.totalTagihan)}</strong></div><label>Metode pembayaran<select value={payMethod} onChange={(e) => setPayMethod(e.target.value)}><option>Transfer Bank</option><option>Virtual Account</option><option>Tunai ke pengelola</option></select></label><div className="info-callout"><Icon name="receipt"/><span>Setelah konfirmasi, sistem mencatat transaksi dan membuka halaman invoice digital.</span></div><button className="btn-primary btn-block" type="submit">Konfirmasi pembayaran <Icon name="arrow" size={15}/></button></form></div>}
      <section className="panel"><PanelTitle title="Riwayat pembayaran" action="Lihat invoice"/><div className="table-wrap"><table className="data-table"><thead><tr><th>Invoice</th><th>Tanggal</th><th>Metode</th><th>Jumlah</th><th>Aksi</th></tr></thead><tbody>{transactions.map((item) => <tr key={item.idTransaksi}><td><strong>{item.idTransaksi}</strong></td><td>{dateLabel(item.tanggalBayar)}</td><td>{item.metodeBayar}</td><td>{money(item.jumlahDibayar)}</td><td><button className="text-action" onClick={() => onOpenInvoice(item.idTransaksi)}>Buka invoice <Icon name="arrow" size={14}/></button></td></tr>)}</tbody></table></div>{transactions.length === 0 && <Empty text="Belum ada transaksi pembayaran."/>}</section>
    </>;

    if (active === "care") return <>
      <PageHeading eyebrow="PENGHUNI / PERAWATAN" title="Perawatan kamar" subtitle="Buat laporan kerusakan dan pantau tindak lanjut dari pengelola."/>
      <div className="content-grid two care-layout"><section className="panel"><PanelTitle title="Laporan saya"/><div className="booking-list">{complaints.map((item) => <div className="booking-row" key={item.idKeluhan}><div className="booking-room-mark"><Icon name="wrench"/></div><div className="booking-row-main"><strong>{item.judul || item.deskripsi}</strong><small>{item.idKeluhan} · Kamar {item.nomorKamar} · {dateLabel(item.dibuatPada?.slice(0, 10))}</small><p>{item.deskripsi}</p>{item.fotoUrl && <img className="complaint-photo-thumb" src={item.fotoUrl} alt="Lampiran laporan kerusakan"/>}{item.penanggungJawab && <small>Penanggung jawab: {item.penanggungJawab}</small>}{item.jadwalKunjungan && <small>Jadwal: {item.jadwalKunjungan}</small>}</div><Status status={item.statusPerbaikan}/></div>)}{complaints.length === 0 && <Empty text="Belum ada laporan perawatan."/>}</div></section>
        <section className="panel"><PanelTitle title="Lapor masalah" description="Berikan detail agar pengelola dapat menindaklanjuti laporan."/><form className="stack-form" onSubmit={submitComplaint}><label>Judul laporan<input value={complaintForm.judul} onChange={(e) => setComplaintForm({ ...complaintForm, judul: e.target.value })} placeholder="Contoh: AC kurang dingin" required/></label><div className="form-grid-two"><label>Kategori<select value={complaintForm.kategori} onChange={(e) => setComplaintForm({ ...complaintForm, kategori: e.target.value })}><option>Fasilitas</option><option>Pipa & air</option><option>Listrik</option><option>Kebersihan</option><option>Keamanan</option><option>Lainnya</option></select></label><label>Kamar<select value={complaintForm.nomorKamar} onChange={(e) => setComplaintForm({ ...complaintForm, nomorKamar: e.target.value })}><option value="">Pilih kamar</option>{activeRooms.map((room) => <option key={room.nomorKamar} value={room.nomorKamar}>{room.nomorKamar}</option>)}</select></label></div><label>Deskripsi<textarea rows="4" value={complaintForm.deskripsi} onChange={(e) => setComplaintForm({ ...complaintForm, deskripsi: e.target.value })} placeholder="Jelaskan masalah yang terjadi..." required/></label><label>Foto pendukung (opsional)<input type="file" accept="image/*" onChange={(e) => handleComplaintPhoto(e.target.files?.[0])}/><small className="muted">Format gambar, maksimal 1,5 MB.</small></label>{complaintForm.fotoUrl && <div className="complaint-photo-preview"><img src={complaintForm.fotoUrl} alt="Pratinjau foto laporan"/><button type="button" className="text-action" onClick={() => setComplaintForm((current) => ({ ...current, fotoUrl: "" }))}>Hapus foto</button></div>}<label>Waktu yang memungkinkan untuk akses kamar<input value={complaintForm.waktuAkses} onChange={(e) => setComplaintForm({ ...complaintForm, waktuAkses: e.target.value })} placeholder="Contoh: Setiap hari setelah pukul 16.00"/></label><button className="btn-primary" type="submit">Kirim laporan <Icon name="arrow" size={15}/></button></form></section></div>
    </>;

    return <><PageHeading eyebrow="PENGHUNI / PROFIL" title="Profil saya" subtitle="Informasi akun yang digunakan untuk layanan SmartKos."/><section className="panel profile-panel"><div className="profile-avatar">{user.nama?.slice(0,1)}</div><div><h2>{user.nama}</h2><p>{user.username} · Penghuni kos</p></div><div className="profile-details"><ProfileItem label="NIK" value={user.nik}/><ProfileItem label="Nomor HP" value={user.noHp}/><ProfileItem label="Pekerjaan" value={user.pekerjaan}/><ProfileItem label="Kontak darurat" value={user.kontakDarurat}/></div></section></>;
  };

  return <DashboardShell role="PENGHUNI" user={user} items={nav} active={active} onNavigate={setActive} onLogout={onLogout}>
    {loading && <div className="loading-strip">Memuat data hunian...</div>}
    {content()}
  </DashboardShell>;
}

function PageHeading({ eyebrow, title, subtitle }) { return <div className="page-heading"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{subtitle}</p></div></div>; }
function PanelTitle({ title, description, action, onAction }) { return <div className="panel-title"><div><h2>{title}</h2>{description && <p>{description}</p>}</div>{action && <button className="text-action" onClick={onAction}>{action} <Icon name="arrow" size={14}/></button>}</div>; }
function Metric({ icon, label, value, note }) { return <article className="metric-card"><span className="metric-icon"><Icon name={icon}/></span><span className="metric-label">{label}</span><strong>{value}</strong><small>{note}</small></article>; }
function Status({ status }) { const text = String(status || "Belum diketahui"); const lower = text.toLowerCase(); const type = /lunas|aktif|tersedia|selesai|disetujui/.test(lower) ? "good" : /ditolak|terlambat|terisi/.test(lower) ? "bad" : "pending"; return <span className={`status-pill status-${type}`}>{text.replaceAll("_", " ")}</span>; }
function Empty({ text }) { return <div className="empty-state"><span className="empty-mark">—</span>{text}</div>; }
function ProfileItem({ label, value }) { return <div className="profile-detail"><small>{label}</small><strong>{value || "Belum diisi"}</strong></div>; }
