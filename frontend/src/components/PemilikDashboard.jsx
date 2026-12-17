import { useCallback, useEffect, useState } from "react";
import {
  approveBooking, createExpense, createPropertyDraft, getAllKeluhan, getAllKamar,
  getAllTagihan, getAllTransaksi, getAllKontrak, getBookings, getExpenses, getLaporan,
  getOwnerProperties, getAllUsers, publishProperty, rejectBooking, tambahFasilitasKamar,
  tambahKamar, updateStatusKeluhan, validasiTagihan,
} from "../api/api";
import DashboardShell from "./DashboardShell";
import Icon from "./Icon";
import RoomCard from "./RoomCard";
import { formatRupiah } from "../utils/format";

const nav = [
  { id: "overview", label: "Ringkasan", icon: "grid" },
  { id: "bookings", label: "Booking", icon: "calendar" },
  { id: "properties", label: "Properti & kamar", icon: "house" },
  { id: "tenants", label: "Penghuni", icon: "users" },
  { id: "care", label: "Perawatan", icon: "wrench" },
  { id: "bills", label: "Tagihan", icon: "receipt" },
  { id: "invoices", label: "Transaksi & invoice", icon: "wallet" },
  { id: "reports", label: "Laporan keuangan", icon: "chart" },
];
const money = (value) => formatRupiah(value || 0);
const dateLabel = (value) => value ? new Date(`${String(value).slice(0, 10)}T00:00:00`).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "-";

export default function PemilikDashboard({ user, onLogout, showNotice, onOpenInvoice }) {
  const [active, setActive] = useState("overview");
  const [properties, setProperties] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [bills, setBills] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedProperty, setSelectedProperty] = useState("");
  const [propertyForm, setPropertyForm] = useState({ namaProperti: "", alamatLengkap: "", kabupaten: "Gresik, Jawa Timur", jumlahKamarRencana: 6, deskripsi: "", imageUrl: "/images/kos-melati-indah.webp" });
  const [roomForm, setRoomForm] = useState({ tipe: "REGULER", nomorKamar: "", kapasitas: 1 });
  const [facilityForm, setFacilityForm] = useState({ nomorKamar: "", namaBarang: "", kondisi: "Baik", jumlah: 1 });
  const [expenseForm, setExpenseForm] = useState({ kategori: "Perawatan", keterangan: "", nominal: "", tanggal: new Date().toISOString().slice(0, 10) });
  const [maintenanceForm, setMaintenanceForm] = useState({});
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [period, setPeriod] = useState("Desember 2026");

  const load = useCallback(async () => {
    setLoading(true);
    const results = await Promise.allSettled([
      getOwnerProperties(user.idUser), getAllKamar(), getBookings(), getAllUsers(),
      getAllKeluhan(), getAllTagihan(), getAllTransaksi(), getAllKontrak(),
    ]);
    const setIf = (index, setter, transform = (value) => value || []) => {
      if (results[index].status === "fulfilled") setter(transform(results[index].value));
    };
    setIf(0, setProperties); setIf(1, setRooms);
    setIf(2, setBookings); setIf(3, setTenants, (value) => (value || []).filter((item) => item.role === "PENGHUNI"));
    setIf(4, setComplaints); setIf(5, setBills); setIf(6, setInvoices); setIf(7, setContracts);
    const failed = results.find((item) => item.status === "rejected");
    if (failed) showNotice("error", failed.reason?.message || "Sebagian data pengelola tidak dapat dimuat.");
    setLoading(false);
  }, [user.idUser, showNotice]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    getLaporan(period, selectedProperty)
      .then(setReport)
      .catch((error) => showNotice("error", error.message || "Laporan keuangan tidak dapat dimuat."));
  }, [period, selectedProperty, showNotice]);
  useEffect(() => {
    if (properties.length && !selectedProperty) setSelectedProperty(properties.find((item) => item.status === "AKTIF")?.idProperti || properties[0].idProperti);
  }, [properties, selectedProperty]);
  useEffect(() => {
    if (!selectedProperty) return;
    getExpenses(selectedProperty).then(setExpenses).catch(() => setExpenses([]));
  }, [selectedProperty]);

  const currentProperty = properties.find((item) => item.idProperti === selectedProperty) || properties[0];
  const propertyRooms = rooms.filter((item) => !currentProperty?.idProperti || item.idProperti === currentProperty.idProperti);
  const propertyRoomNumbers = new Set(propertyRooms.map((item) => item.nomorKamar));
  const propertyContracts = contracts.filter((item) => item.kamar?.idProperti === currentProperty?.idProperti);
  const propertyBookings = bookings.filter((item) => !currentProperty?.idProperti || item.idProperti === currentProperty.idProperti);
  const propertyTenantNiks = new Set([
    ...propertyContracts.map((item) => item.penghuni?.nik).filter(Boolean),
    ...propertyBookings.map((item) => item.nikPenghuni).filter(Boolean),
  ]);
  const propertyTenants = tenants.filter((item) => !currentProperty?.idProperti || propertyTenantNiks.has(item.nik));
  const propertyBills = bills.filter((item) => !currentProperty?.idProperti || propertyTenantNiks.has(item.nikPenghuni));
  const propertyInvoices = invoices.filter((item) => !currentProperty?.idProperti || propertyTenantNiks.has(item.nikPenghuni));
  const propertyComplaints = complaints.filter((item) => !currentProperty?.idProperti || propertyRoomNumbers.has(item.nomorKamar));
  const pending = propertyBookings.filter((item) => item.status === "MENUNGGU");
  const occupied = propertyRooms.filter((item) => item.statusTerisi).length;
  const activeComplaints = propertyComplaints.filter((item) => !["Selesai", "Selesai Diperbaiki"].includes(item.statusPerbaikan));

  const submitProperty = async (event) => {
    event.preventDefault();
    try {
      const created = await createPropertyDraft({ ...propertyForm, idPemilik: user.idUser, jumlahKamarRencana: Number(propertyForm.jumlahKamarRencana) });
      await load();
      setSelectedProperty(created.idProperti);
      setActive("properties");
      showNotice("success", `Draf ${created.namaProperti} berhasil disimpan.`);
      setPropertyForm({ namaProperti: "", alamatLengkap: "", kabupaten: "Gresik, Jawa Timur", jumlahKamarRencana: 6, deskripsi: "", imageUrl: "/images/kos-melati-indah.webp" });
    } catch (error) { showNotice("error", error.message); }
  };

  const submitRoom = async (event) => {
    event.preventDefault();
    if (!selectedProperty) return showNotice("error", "Pilih properti terlebih dahulu.");
    try {
      await tambahKamar({ ...roomForm, nomorKamar: roomForm.nomorKamar.trim(), kapasitas: Number(roomForm.kapasitas), idProperti: selectedProperty });
      setRoomForm({ tipe: "REGULER", nomorKamar: "", kapasitas: 1 });
      await load();
      showNotice("success", "Kamar berhasil ditambahkan ke inventaris properti.");
    } catch (error) { showNotice("error", error.message); }
  };

  const submitFacility = async (event) => {
    event.preventDefault();
    if (!facilityForm.nomorKamar || !facilityForm.namaBarang.trim()) return showNotice("error", "Pilih kamar dan masukkan nama fasilitas.");
    try {
      await tambahFasilitasKamar(facilityForm.nomorKamar, { namaBarang: facilityForm.namaBarang, kondisi: facilityForm.kondisi, jumlah: Number(facilityForm.jumlah) });
      setFacilityForm({ nomorKamar: "", namaBarang: "", kondisi: "Baik", jumlah: 1 });
      await load();
      showNotice("success", "Fasilitas berhasil ditambahkan ke kamar.");
    } catch (error) { showNotice("error", error.message); }
  };

  const handlePublish = async (id) => {
    try { await publishProperty(id); await load(); showNotice("success", "Properti berhasil dipublikasikan untuk pengunjung."); }
    catch (error) { showNotice("error", error.message); }
  };

  const handleBookingDecision = async (booking, approve) => {
    try {
      if (approve) await approveBooking(booking.idBooking);
      else await rejectBooking(booking.idBooking);
      setSelectedBooking(null);
      await load();
      showNotice("success", approve ? `Booking ${booking.idBooking} disetujui. Kontrak dan tagihan awal telah dibuat.` : `Booking ${booking.idBooking} ditolak.`);
    } catch (error) { showNotice("error", error.message); }
  };

  const handleMaintenanceUpdate = async (item, status) => {
    try {
      const extra = maintenanceForm[item.idKeluhan] || {};
      await updateStatusKeluhan(item.idKeluhan, status, extra);
      await load();
      showNotice("success", `Status laporan ${item.idKeluhan} diperbarui.`);
    } catch (error) { showNotice("error", error.message); }
  };

  const handleValidateBill = async (bill) => {
    try {
      const invoice = await validasiTagihan(bill.idTagihan);
      await load();
      if (invoice?.idTransaksi) onOpenInvoice(invoice.idTransaksi);
      showNotice("success", "Pembayaran divalidasi dan invoice diterbitkan.");
    } catch (error) { showNotice("error", error.message); }
  };

  const submitExpense = async (event) => {
    event.preventDefault();
    if (!selectedProperty) return showNotice("error", "Pilih properti terlebih dahulu.");
    try {
      await createExpense({ ...expenseForm, idProperti: selectedProperty, nominal: Number(expenseForm.nominal) });
      setExpenseForm({ kategori: "Perawatan", keterangan: "", nominal: "", tanggal: new Date().toISOString().slice(0, 10) });
      await load();
      showNotice("success", "Pengeluaran berhasil dicatat.");
    } catch (error) { showNotice("error", error.message); }
  };

  const content = () => {
    if (active === "overview") return <>
      <PageHeading eyebrow="RUANG KERJA / RINGKASAN" title={`Selamat datang, ${user.nama?.split(" ")[0]}.`} subtitle="Pantau booking, okupansi, dan aktivitas properti dari satu tempat."/>
      {pending.length > 0 && <section className="owner-highlight"><div><span className="eyebrow">{pending.length} BOOKING MENUNGGU TINJAUAN</span><h2>Tinjau pengajuan masuk</h2><p>{pending[0].namaPenghuni} · Kamar {pending[0].nomorKamar} · Masuk {dateLabel(pending[0].tanggalMasuk)}</p></div><button className="btn-primary" onClick={() => setActive("bookings")}>Tinjau booking <Icon name="arrow" size={15}/></button></section>}
      <div className="metric-grid three"><Metric icon="bed" label="Kamar terisi" value={`${occupied} / ${propertyRooms.length}`} note={`${propertyRooms.length ? Math.round(occupied / propertyRooms.length * 100) : 0}% okupansi`}/><Metric icon="wallet" label="Pendapatan periode" value={money(report?.totalPemasukan)} note={period}/><Metric icon="wrench" label="Perawatan aktif" value={`${activeComplaints.length} laporan`} note="Menunggu tindak lanjut"/></div>
      <div className="content-grid two"><section className="panel"><PanelTitle title="Tren pendapatan" action="Lihat laporan" onAction={() => setActive("reports")}/><div className="mini-chart">{(report?.trenPendapatan || []).map((item) => { const max = Math.max(1, ...(report?.trenPendapatan || []).map((x) => x.total)); return <div className="mini-chart-col" key={item.periode}><div className="mini-chart-value">{(item.total / 1000000).toFixed(1)}</div><div className="mini-chart-track"><i style={{ height: `${Math.max(5, item.total / max * 100)}%` }}/></div><small>{item.bulan}</small></div>; })}</div></section><section className="panel"><PanelTitle title="Booking terbaru" action="Lihat semua" onAction={() => setActive("bookings")}/>{propertyBookings.slice(0, 4).map((item) => <div className="list-row" key={item.idBooking}><div><strong>{item.namaPenghuni}</strong><small>Kamar {item.nomorKamar} · Masuk {dateLabel(item.tanggalMasuk)}</small></div><Status status={item.status}/></div>)}{propertyBookings.length === 0 && <Empty text="Belum ada pengajuan booking untuk properti ini."/>}</section></div>
      <section className="panel"><PanelTitle title="Aktivitas terbaru"/><div className="dashboard-activity-grid"><div><span className="activity-number">{propertyBills.filter((item) => !item.statusLunas).length}</span><strong>Tagihan belum lunas</strong><small>Periksa dan validasi pembayaran penghuni.</small></div><div><span className="activity-number">{activeComplaints.length}</span><strong>Laporan perawatan</strong><small>Keluhan yang masih perlu ditangani.</small></div><div><span className="activity-number">{propertyInvoices.length}</span><strong>Transaksi tersimpan</strong><small>Invoice pembayaran yang dapat diunduh ulang.</small></div></div></section>
    </>;

    if (active === "bookings") return <>
      <PageHeading eyebrow="PEMILIK / BOOKING" title="Pengajuan booking" subtitle="Tinjau permintaan masuk dan pantau status setiap calon penghuni."/>
      <div className="metric-grid three"><Metric icon="calendar" label="Menunggu" value={pending.length} note="Perlu ditinjau"/><Metric icon="check" label="Disetujui" value={propertyBookings.filter((x) => x.status === "DISETUJUI").length} note="Siap untuk check-in"/><Metric icon="users" label="Total pengajuan" value={propertyBookings.length} note="Semua periode"/></div>
      <section className="panel"><PanelTitle title="Daftar pengajuan" description="Persetujuan booking akan membuat kontrak aktif dan tagihan awal."/><div className="table-wrap"><table className="data-table"><thead><tr><th>Calon penghuni</th><th>Kamar</th><th>Tanggal masuk</th><th>Durasi</th><th>Status</th><th>Aksi</th></tr></thead><tbody>{propertyBookings.map((item) => <tr key={item.idBooking}><td><strong>{item.namaPenghuni}</strong><small>{item.noHpPenghuni}</small></td><td>{item.nomorKamar} · {item.tipeKamar}</td><td>{dateLabel(item.tanggalMasuk)}</td><td>{item.durasiBulan} bulan</td><td><Status status={item.status}/></td><td><button className="text-action" onClick={() => setSelectedBooking(item)}>Tinjau <Icon name="arrow" size={14}/></button></td></tr>)}</tbody></table></div>{propertyBookings.length === 0 && <Empty text="Belum ada pengajuan untuk properti ini."/>}</section>
      {selectedBooking && <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setSelectedBooking(null)}><div className="modal-card"><button className="modal-close" onClick={() => setSelectedBooking(null)}>×</button><span className="eyebrow">TINJAU BOOKING {selectedBooking.idBooking}</span><h2>{selectedBooking.namaPenghuni}</h2><p className="muted">{selectedBooking.noHpPenghuni} · {selectedBooking.nikPenghuni}</p><div className="detail-summary-list"><span>Kamar <strong>{selectedBooking.nomorKamar} · {selectedBooking.tipeKamar}</strong></span><span>Tanggal masuk <strong>{dateLabel(selectedBooking.tanggalMasuk)}</strong></span><span>Durasi <strong>{selectedBooking.durasiBulan} bulan</strong></span><span>Estimasi sewa per bulan <strong>{money(selectedBooking.hargaBulanan)}</strong></span><span>Catatan <strong>{selectedBooking.catatan || "Tidak ada catatan"}</strong></span></div>{selectedBooking.status === "MENUNGGU" ? <div className="modal-actions"><button className="btn-outline" onClick={() => handleBookingDecision(selectedBooking, false)}>Tolak</button><button className="btn-primary" onClick={() => handleBookingDecision(selectedBooking, true)}>Setujui booking <Icon name="check" size={15}/></button></div> : <button className="btn-primary btn-block" onClick={() => setSelectedBooking(null)}>Tutup</button>}</div></div>}
    </>;

    if (active === "properties") return <>
      <PageHeading eyebrow="PEMILIK / PROPERTI" title="Properti dan kamar" subtitle="Kelola profil properti, inventaris kamar, tarif, dan ketersediaannya."/>
      <section className="panel"><div className="panel-title"><div><h2>Daftar properti</h2><p>Properti berstatus draf tidak ditampilkan kepada pengunjung.</p></div><button className="btn-primary" onClick={() => setActive("add-property")}><Icon name="plus" size={15}/> Tambah properti</button></div><div className="property-switch-list">{properties.map((property) => <button key={property.idProperti} className={selectedProperty === property.idProperti ? "selected" : ""} onClick={() => setSelectedProperty(property.idProperti)}><img src={property.imageUrl || "/images/kos-melati-indah.webp"} alt=""/><span><strong>{property.namaProperti}</strong><small>{property.alamatLengkap} · {property.jumlahKamar} kamar</small></span><Status status={property.status}/></button>)}</div></section>
      {currentProperty && <section className="panel"><div className="property-detail-banner"><div><span className="eyebrow">INVENTARIS PROPERTI</span><h2>{currentProperty.namaProperti}</h2><p>{currentProperty.alamatLengkap} · {currentProperty.jumlahKamar} kamar · {currentProperty.jumlahTersedia} tersedia</p></div><button className="btn-outline" onClick={() => handlePublish(currentProperty.idProperti)} disabled={currentProperty.status === "AKTIF"}>Terbitkan properti</button></div><div className="table-wrap"><table className="data-table"><thead><tr><th>Kamar</th><th>Tipe</th><th>Tarif bulanan</th><th>Fasilitas</th><th>Status</th></tr></thead><tbody>{propertyRooms.map((room) => <tr key={room.nomorKamar}><td><strong>{room.nomorKamar}</strong></td><td>{room.tipeKamar}</td><td>{money(room.totalHargaSewa)}</td><td>{(room.daftarFasilitas || []).slice(0, 2).map((f) => f.namaBarang).join(", ") || "Belum dicatat"}</td><td><Status status={room.statusTerisi ? "Terisi" : "Tersedia"}/></td></tr>)}</tbody></table></div><form className="inline-add-form" onSubmit={submitRoom}><h3>Tambah kamar ke properti</h3><div className="form-grid-three"><label>Tipe kamar<select value={roomForm.tipe} onChange={(e) => setRoomForm({ ...roomForm, tipe: e.target.value, kapasitas: e.target.value === "REGULER" ? 1 : roomForm.kapasitas })}><option value="REGULER">Reguler</option><option value="VIP">VIP</option></select></label><label>Nomor kamar<input value={roomForm.nomorKamar} onChange={(e) => setRoomForm({ ...roomForm, nomorKamar: e.target.value })} placeholder="Contoh: C-01" required/></label><label>Kapasitas<input type="number" min="1" value={roomForm.kapasitas} disabled={roomForm.tipe === "REGULER"} onChange={(e) => setRoomForm({ ...roomForm, kapasitas: e.target.value })}/></label></div><button className="btn-primary" type="submit">Simpan kamar <Icon name="plus" size={15}/></button></form><form className="inline-add-form" onSubmit={submitFacility}><h3>Tambah fasilitas inventaris</h3><div className="form-grid-three"><label>Kamar<select value={facilityForm.nomorKamar} onChange={(e) => setFacilityForm({ ...facilityForm, nomorKamar: e.target.value })} required><option value="">Pilih kamar</option>{propertyRooms.map((room) => <option key={room.nomorKamar} value={room.nomorKamar}>{room.nomorKamar}</option>)}</select></label><label>Nama fasilitas<input value={facilityForm.namaBarang} onChange={(e) => setFacilityForm({ ...facilityForm, namaBarang: e.target.value })} placeholder="Contoh: AC 1/2 PK" required/></label><label>Kondisi<select value={facilityForm.kondisi} onChange={(e) => setFacilityForm({ ...facilityForm, kondisi: e.target.value })}><option>Baik</option><option>Perlu perbaikan</option><option>Rusak</option></select></label></div><button className="btn-outline" type="submit">Tambah fasilitas <Icon name="plus" size={15}/></button></form></section>}
    </>;

    if (active === "add-property") return <>
      <PageHeading eyebrow="PEMILIK / PROPERTI" title="Tambah properti" subtitle="Simpan properti sebagai draf, lalu lengkapi inventaris kamar sebelum dipublikasikan."/>
      <div className="content-grid two"><section className="panel"><PanelTitle title="Informasi properti"/><form className="stack-form" onSubmit={submitProperty}><label>Nama properti<input value={propertyForm.namaProperti} onChange={(e) => setPropertyForm({ ...propertyForm, namaProperti: e.target.value })} placeholder="Nama kos" required/></label><label>Alamat lengkap<input value={propertyForm.alamatLengkap} onChange={(e) => setPropertyForm({ ...propertyForm, alamatLengkap: e.target.value })} placeholder="Jalan, nomor, kelurahan" required/></label><div className="form-grid-two"><label>Kabupaten / kota<input value={propertyForm.kabupaten} onChange={(e) => setPropertyForm({ ...propertyForm, kabupaten: e.target.value })} required/></label><label>Rencana jumlah kamar<input type="number" min="1" value={propertyForm.jumlahKamarRencana} onChange={(e) => setPropertyForm({ ...propertyForm, jumlahKamarRencana: e.target.value })}/></label></div><label>Deskripsi singkat<textarea rows="4" value={propertyForm.deskripsi} onChange={(e) => setPropertyForm({ ...propertyForm, deskripsi: e.target.value })} placeholder="Ceritakan fasilitas dan keunggulan properti"/></label><button className="btn-primary" type="submit">Simpan sebagai draf <Icon name="arrow" size={15}/></button></form></section><section className="panel setup-steps"><h2>Langkah berikutnya</h2><Step number="1" title="Profil properti" detail="Nama, lokasi, kapasitas awal" state="Sedang diisi"/><Step number="2" title="Inventaris kamar" detail="Foto, fasilitas, harga, dan ketersediaan" state="Berikutnya"/><Step number="3" title="Tinjau publikasi" detail="Pastikan informasi siap dilihat penghuni" state="Belum dimulai"/></section></div>
    </>;

    if (active === "tenants") return <><PageHeading eyebrow="PEMILIK / PENGHUNI" title="Daftar penghuni" subtitle="Kelola kontak penghuni, kamar yang ditempati, dan jadwal masuk."/><div className="metric-grid three"><Metric icon="users" label="Akun penghuni" value={propertyTenants.length} note="Terdaftar pada properti ini"/><Metric icon="bed" label="Kamar terisi" value={occupied} note="Inventaris properti terpilih"/><Metric icon="calendar" label="Booking dijadwalkan" value={propertyBookings.filter((x) => x.status === "DISETUJUI").length} note="Sudah disetujui"/></div><section className="panel"><PanelTitle title="Penghuni dan jadwal masuk" description="Kamar dan tanggal mulai tinggal diambil dari kontrak aktif atau booking yang disetujui."/><div className="table-wrap"><table className="data-table"><thead><tr><th>Penghuni</th><th>Kamar</th><th>Mulai tinggal</th><th>Kontak</th><th>Status</th></tr></thead><tbody>{propertyTenants.map((tenant) => { const contract = propertyContracts.find((item) => item.aktif && item.penghuni?.nik === tenant.nik); const scheduled = propertyBookings.find((item) => item.status === "DISETUJUI" && item.nikPenghuni === tenant.nik); const room = contract?.kamar?.nomorKamar || scheduled?.nomorKamar || "Belum ditempatkan"; const startDate = contract?.tanggalMulai || scheduled?.tanggalMasuk || "-"; const status = contract ? "Aktif" : scheduled ? "Dijadwalkan" : "Belum ditempatkan"; return <tr key={tenant.idUser}><td><strong>{tenant.nama}</strong><small>{tenant.username}</small></td><td>{room}</td><td>{dateLabel(startDate)}</td><td>{tenant.noHp}</td><td><Status status={status}/></td></tr>; })}</tbody></table></div>{propertyTenants.length === 0 && <Empty text="Belum ada penghuni pada properti ini."/>}</section></>;

    if (active === "care") return <><PageHeading eyebrow="PEMILIK / PERAWATAN" title="Perawatan properti" subtitle="Pantau masalah yang dilaporkan dan atur tindak lanjut pengelola."/><div className="content-grid two"><section className="panel"><PanelTitle title="Laporan aktif"/><div className="booking-list">{propertyComplaints.map((item) => <button key={item.idKeluhan} className="booking-row booking-row-button" onClick={() => setMaintenanceForm((old) => ({ ...old, selected: item.idKeluhan }))}><div className="booking-room-mark"><Icon name="wrench"/></div><div className="booking-row-main"><strong>{item.judul || item.deskripsi}</strong><small>{item.idKeluhan} · {item.namaPelapor} · Kamar {item.nomorKamar}</small><p>{item.deskripsi}</p></div><Status status={item.statusPerbaikan}/></button>)}{propertyComplaints.length === 0 && <Empty text="Belum ada laporan perawatan untuk properti ini."/>}</div></section><section className="panel"><PanelTitle title="Tindak lanjut laporan" description="Pilih laporan dari daftar untuk memperbarui penanganannya."/>{(() => { const item = propertyComplaints.find((x) => x.idKeluhan === maintenanceForm.selected) || propertyComplaints[0]; if (!item) return <Empty text="Belum ada laporan yang perlu ditangani."/>; const values = maintenanceForm[item.idKeluhan] || { penanggungJawab: item.penanggungJawab || "", jadwalKunjungan: item.jadwalKunjungan || "" }; return <div className="stack-form"><div><span className="eyebrow">{item.idKeluhan} · KAMAR {item.nomorKamar}</span><h3>{item.judul || "Laporan kerusakan"}</h3><p>{item.deskripsi}</p><small className="muted">Pelapor: {item.namaPelapor} · {item.waktuAkses || "Waktu akses belum diberikan"}</small>{item.fotoUrl && <img className="complaint-photo-preview" src={item.fotoUrl} alt="Lampiran keluhan penghuni"/>}</div><label>Penanggung jawab<input value={values.penanggungJawab} onChange={(e) => setMaintenanceForm((old) => ({ ...old, [item.idKeluhan]: { ...values, penanggungJawab: e.target.value } }))} placeholder="Nama teknisi / pengelola"/></label><label>Rencana kunjungan<input value={values.jadwalKunjungan} onChange={(e) => setMaintenanceForm((old) => ({ ...old, [item.idKeluhan]: { ...values, jadwalKunjungan: e.target.value } }))} placeholder="Contoh: 19 Desember 2026, 10.00 WIB"/></label><div className="modal-actions"><button className="btn-outline" onClick={() => handleMaintenanceUpdate(item, "Ditangani")}>Tandai ditangani</button><button className="btn-primary" onClick={() => handleMaintenanceUpdate(item, "Selesai")}>Tandai selesai <Icon name="check" size={14}/></button></div></div>; })()}</section></div></>;

    if (active === "bills") return <><PageHeading eyebrow="PEMILIK / TAGIHAN" title="Tagihan dan validasi" subtitle="Buat tagihan, tinjau status pembayaran, dan validasi pembayaran penghuni."/><div className="metric-grid three"><Metric icon="receipt" label="Total tagihan" value={propertyBills.length} note="Seluruh periode"/><Metric icon="wallet" label="Belum lunas" value={propertyBills.filter((x) => !x.statusLunas).length} note="Menunggu pembayaran"/><Metric icon="check" label="Lunas" value={propertyBills.filter((x) => x.statusLunas).length} note="Sudah tercatat"/></div><section className="panel"><PanelTitle title="Daftar tagihan"/><div className="table-wrap"><table className="data-table"><thead><tr><th>ID tagihan</th><th>Penghuni</th><th>Periode</th><th>Nominal</th><th>Status</th><th>Aksi</th></tr></thead><tbody>{propertyBills.map((bill) => <tr key={bill.idTagihan}><td><strong>{bill.idTagihan}</strong></td><td>{bill.namaPenghuni || bill.nikPenghuni}</td><td>{bill.bulanTagihan}</td><td>{money(bill.totalTagihan)}</td><td><Status status={bill.statusLunas ? "LUNAS" : "BELUM LUNAS"}/></td><td>{!bill.statusLunas ? <button className="text-action" onClick={() => handleValidateBill(bill)}>Validasi lunas <Icon name="arrow" size={14}/></button> : <span className="muted">Tercatat</span>}</td></tr>)}</tbody></table></div></section></>;

    if (active === "invoices") return <><PageHeading eyebrow="PEMILIK / TRANSAKSI" title="Transaksi dan invoice" subtitle="Seluruh bukti transaksi tersimpan dan dapat dibuka kembali."/><section className="panel"><PanelTitle title="Riwayat transaksi"/><div className="table-wrap"><table className="data-table"><thead><tr><th>ID transaksi</th><th>Penghuni</th><th>Tanggal</th><th>Metode</th><th>Nominal</th><th>Aksi</th></tr></thead><tbody>{propertyInvoices.map((item) => <tr key={item.idTransaksi}><td><strong>{item.idTransaksi}</strong></td><td>{item.namaPenghuni}</td><td>{dateLabel(item.tanggalBayar)}</td><td>{item.metodeBayar}</td><td>{money(item.jumlahDibayar)}</td><td><button className="text-action" onClick={() => onOpenInvoice(item.idTransaksi)}>Buka invoice <Icon name="arrow" size={14}/></button></td></tr>)}</tbody></table></div>{propertyInvoices.length === 0 && <Empty text="Belum ada transaksi pada properti ini."/>}</section></>;

    if (active === "reports") return <><PageHeading eyebrow="PEMILIK / LAPORAN KEUANGAN" title="Laporan keuangan" subtitle="Pantau pendapatan sewa, pengeluaran operasional, dan arus kas properti."/><div className="report-toolbar"><label>Periode laporan<select value={period} onChange={(e) => setPeriod(e.target.value)}>{["Desember 2026", "November 2026", "Oktober 2026", "September 2026", "Agustus 2026"].map((x) => <option key={x}>{x}</option>)}</select></label></div><div className="metric-grid three"><Metric icon="wallet" label={`Pendapatan ${period}`} value={money(report?.totalPemasukan)} note="Transaksi lunas tercatat"/><Metric icon="receipt" label={`Pengeluaran ${period}`} value={money(report?.totalPengeluaran)} note="Operasional properti"/><Metric icon="chart" label="Kas bersih" value={money(report?.kasBersih)} note="Pendapatan dikurangi pengeluaran"/></div><div className="content-grid two"><section className="panel"><PanelTitle title="Tren pendapatan sewa" description="Nilai aktual dari transaksi tersimpan di database."/><div className="mini-chart large">{(report?.trenPendapatan || []).map((item) => { const max = Math.max(1, ...(report?.trenPendapatan || []).map((x) => x.total)); return <div className="mini-chart-col" key={item.periode}><div className="mini-chart-value">{(item.total / 1000000).toFixed(1)}</div><div className="mini-chart-track"><i style={{ height: `${Math.max(4, item.total / max * 100)}%` }}/></div><small>{item.bulan}</small></div>; })}</div></section><section className="panel"><PanelTitle title="Catat pengeluaran" description="Simpan biaya operasional agar kas bersih lebih akurat."/><form className="stack-form" onSubmit={submitExpense}><label>Properti<select value={selectedProperty} onChange={(e) => setSelectedProperty(e.target.value)}>{properties.map((p) => <option key={p.idProperti} value={p.idProperti}>{p.namaProperti}</option>)}</select></label><div className="form-grid-two"><label>Kategori<select value={expenseForm.kategori} onChange={(e) => setExpenseForm({ ...expenseForm, kategori: e.target.value })}><option>Perawatan</option><option>Utilitas</option><option>Kebersihan</option><option>Operasional</option><option>Lainnya</option></select></label><label>Tanggal<input type="date" value={expenseForm.tanggal} onChange={(e) => setExpenseForm({ ...expenseForm, tanggal: e.target.value })}/></label></div><label>Keterangan<input value={expenseForm.keterangan} onChange={(e) => setExpenseForm({ ...expenseForm, keterangan: e.target.value })} placeholder="Contoh: Perbaikan keran" required/></label><label>Nominal (Rp)<input type="number" min="1" value={expenseForm.nominal} onChange={(e) => setExpenseForm({ ...expenseForm, nominal: e.target.value })} required/></label><button className="btn-primary" type="submit">Simpan pengeluaran <Icon name="plus" size={14}/></button></form></section></div><section className="panel"><PanelTitle title="Rincian pengeluaran"/><div className="table-wrap"><table className="data-table"><thead><tr><th>Tanggal</th><th>Kategori</th><th>Keterangan</th><th>Nominal</th></tr></thead><tbody>{(report?.pengeluaran || expenses).map((item) => <tr key={item.idPengeluaran}><td>{dateLabel(item.tanggal)}</td><td>{item.kategori}</td><td>{item.keterangan}</td><td>{money(item.nominal)}</td></tr>)}</tbody></table></div>{(report?.pengeluaran || expenses).length === 0 && <Empty text="Belum ada pengeluaran pada periode ini."/>}</section><section className="panel"><PanelTitle title="Aktivitas keuangan terbaru" description="Gabungan pembayaran sewa dan pengeluaran operasional pada periode terpilih."/><div className="table-wrap"><table className="data-table"><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Jenis</th><th>Nominal</th></tr></thead><tbody>{(report?.transaksiTerbaru || []).map((item) => <tr key={`${item.jenis}-${item.idTransaksi || item.idPengeluaran}`}><td>{dateLabel(item.tanggal)}</td><td>{item.keterangan}</td><td><Status status={item.jenis}/></td><td className={item.jenis === "Pengeluaran" ? "amount-negative" : "amount-positive"}>{item.jenis === "Pengeluaran" ? "− " : "+ "}{money(item.nominal)}</td></tr>)}</tbody></table></div>{(report?.transaksiTerbaru || []).length === 0 && <Empty text="Belum ada aktivitas pada periode ini."/>}</section></>;

    return null;
  };

  return <DashboardShell role="PEMILIK" user={user} items={nav} active={active} onNavigate={setActive} onLogout={onLogout}>
    {loading && <div className="loading-strip">Memuat data properti dan operasional...</div>}
    {active === "overview" || active === "bookings" || active === "properties" || active === "add-property" || active === "tenants" || active === "care" || active === "bills" || active === "invoices" || active === "reports" ? content() : null}
  </DashboardShell>;
}

function PageHeading({ eyebrow, title, subtitle }) { return <div className="page-heading"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{subtitle}</p></div></div>; }
function PanelTitle({ title, description, action, onAction }) { return <div className="panel-title"><div><h2>{title}</h2>{description && <p>{description}</p>}</div>{action && <button className="text-action" onClick={onAction}>{action} <Icon name="arrow" size={14}/></button>}</div>; }
function Metric({ icon, label, value, note }) { return <article className="metric-card"><span className="metric-icon"><Icon name={icon}/></span><span className="metric-label">{label}</span><strong>{value}</strong><small>{note}</small></article>; }
function Status({ status }) { const text = String(status || "Belum diketahui"); const lower = text.toLowerCase(); const type = /lunas|aktif|tersedia|selesai|disetujui/.test(lower) ? "good" : /ditolak|terlambat|terisi/.test(lower) ? "bad" : "pending"; return <span className={`status-pill status-${type}`}>{text.replaceAll("_", " ")}</span>; }
function Empty({ text }) { return <div className="empty-state"><span className="empty-mark">—</span>{text}</div>; }
function Step({ number, title, detail, state }) { return <div className="setup-step"><span>{number}</span><div><strong>{title}</strong><small>{detail}</small></div><Status status={state}/></div>; }
