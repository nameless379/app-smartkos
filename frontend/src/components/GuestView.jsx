import { useEffect, useMemo, useState } from "react";
import { getPublicKamar, getPublicProperties } from "../api/api";
import Header from "./Header";
import RoomCard from "./RoomCard";
import Icon from "./Icon";
import { formatRupiah } from "../utils/format";
import { smartKosContact } from "../config/contact";

export default function GuestView({ navigate, showNotice, health }) {
  const [rooms, setRooms] = useState([]);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("ALL");
  const [budget, setBudget] = useState("ALL");

  useEffect(() => {
    Promise.all([getPublicProperties(), getPublicKamar()])
      .then(([publicProperties, allRooms]) => {
        setProperties(publicProperties || []);
        setRooms(allRooms || []);
      })
      .catch((error) => showNotice?.("error", error.message))
      .finally(() => setLoading(false));
  }, [showNotice]);

  const filteredRooms = useMemo(() => rooms.filter((room) => {
    const q = search.trim().toLowerCase();
    const matchesText = !q || [room.nomorKamar, room.namaProperti, room.alamatProperti, room.tipeKamar]
      .some((value) => String(value || "").toLowerCase().includes(q));
    const matchesType = type === "ALL" || room.tipeKamar === type;
    const price = Number(room.totalHargaSewa || room.hargaBulanan || 0);
    const matchesBudget = budget === "ALL" || (budget === "LOW" ? price <= 1200000 : price > 1200000);
    return matchesText && matchesType && matchesBudget;
  }), [rooms, search, type, budget]);

  const primaryProperty = properties[0];
  const heroAddress = primaryProperty?.kabupaten || primaryProperty?.alamatLengkap || "Gresik, Jawa Timur";

  return (
    <div className="public-site">
      <Header health={health} navigate={navigate}/>
      <main>
        <section className="hero-section" id="home">
          <div className="hero-copy">
            <span className="eyebrow">SMARTKOS / HUNIAN BULANAN</span>
            <h1>Hunian nyaman, urusan kos jadi <em>lebih sederhana.</em></h1>
            <p>Temukan kamar sesuai kebutuhan, ajukan booking, dan kelola masa tinggal dalam satu platform yang rapi.</p>
            <div className="hero-trust"><span><Icon name="check" size={15}/> Data kamar terpusat</span><span><Icon name="check" size={15}/> Tagihan lebih tertata</span></div>
            <div className="hero-actions">
              <button className="btn-primary" onClick={() => document.getElementById("kos")?.scrollIntoView({ behavior: "smooth" })}>Jelajahi kamar <Icon name="arrow" size={16}/></button>
              <button className="btn-quiet" onClick={() => navigate("/signup")}>Buat akun</button>
            </div>
          </div>
          <div className="hero-visual">
            <img src="/images/kos-melati-indah.webp" alt="Tampak depan Kos Melati Indah"/>
            <div className="hero-image-caption"><span className="caption-icon"><Icon name="house" size={18}/></span><div><strong>{primaryProperty?.namaProperti || "Kos Melati Indah"}</strong><small>{heroAddress}</small></div></div>
          </div>
          <div className="hero-search-panel">
            <label><span>Lokasi atau nama kos</span><div className="input-with-icon"><Icon name="pin" size={17}/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari kamar atau lokasi di Gresik" /></div></label>
            <label><span>Tipe kamar</span><select value={type} onChange={(e) => setType(e.target.value)}><option value="ALL">Semua tipe</option><option value="REGULER">Reguler</option><option value="VIP">VIP</option></select></label>
            <label><span>Anggaran bulanan</span><select value={budget} onChange={(e) => setBudget(e.target.value)}><option value="ALL">Semua harga</option><option value="LOW">Hingga Rp1.200.000</option><option value="HIGH">Di atas Rp1.200.000</option></select></label>
            <button className="btn-primary search-submit" onClick={() => document.getElementById("kos")?.scrollIntoView({ behavior: "smooth" })}><Icon name="search" size={17}/> Cari kamar</button>
          </div>
        </section>

        <section className="section-block section-soft" id="kos">
          <div className="section-heading">
            <div><span className="eyebrow">JELAJAHI HUNIAN</span><h2>Kamar di {heroAddress.split(",")[0]}</h2><p>Pilih kamar yang sesuai dengan anggaran dan kebutuhanmu.</p></div>
            <div className="section-side-note"><span className="live-dot"/> Data dari katalog SmartKos</div>
          </div>
          {loading ? <div className="empty-state">Memuat data kamar...</div> : filteredRooms.length ? (
            <div className="room-grid public-room-grid">
              {filteredRooms.map((room) => <RoomCard key={room.nomorKamar} kamar={room} publicMode onSelect={(item) => navigate(`/kos/${encodeURIComponent(item.nomorKamar)}`)}/>) }
            </div>
          ) : <div className="empty-state"><strong>Belum ada kamar yang cocok.</strong><span>Coba ubah lokasi, tipe kamar, atau anggaran.</span></div>}
          {rooms.length > 0 && <p className="listing-footnote">Menampilkan {filteredRooms.length} dari {rooms.length} kamar terdaftar. Ketersediaan dapat berubah setelah booking disetujui.</p>}
        </section>

        <section className="section-block about-section" id="about">
          <div className="about-intro"><span className="eyebrow">TENTANG SMARTKOS</span><h2>Lebih mudah mengelola hunian, untuk penghuni dan pemilik.</h2><p>SmartKos menyatukan informasi kamar, booking, kontrak, tagihan, dan perawatan ke dalam satu ruang kerja digital.</p></div>
          <div className="about-feature-grid">
            <article className="feature-card"><span className="feature-icon"><Icon name="bed" size={20}/></span><h3>Informasi hunian jelas</h3><p>Periksa tipe kamar, fasilitas, tarif, dan status ketersediaan tanpa harus bertanya satu per satu.</p></article>
            <article className="feature-card"><span className="feature-icon"><Icon name="receipt" size={20}/></span><h3>Administrasi tertata</h3><p>Kontrak, tagihan, transaksi, dan invoice tercatat pada satu sistem.</p></article>
            <article className="feature-card"><span className="feature-icon"><Icon name="wrench" size={20}/></span><h3>Perawatan terpantau</h3><p>Keluhan dapat dikirim penghuni dan ditindaklanjuti pemilik dengan status yang jelas.</p></article>
          </div>
        </section>

        <section className="section-block how-section">
          <div className="section-heading centered"><div><span className="eyebrow">CARA KERJA</span><h2>Tiga langkah menuju hunian yang tepat</h2><p>Alur sederhana untuk mencari kamar dan mengelola masa tinggal.</p></div></div>
          <div className="steps-grid">
            <article><span className="step-number">01</span><span className="step-icon"><Icon name="search" size={21}/></span><h3>Temukan kamar</h3><p>Bandingkan tipe, fasilitas, lokasi, dan harga kamar yang terdaftar.</p></article>
            <article><span className="step-number">02</span><span className="step-icon"><Icon name="calendar" size={21}/></span><h3>Ajukan booking</h3><p>Kirim tanggal masuk dan durasi sewa. Pemilik akan meninjau permintaanmu.</p></article>
            <article><span className="step-number">03</span><span className="step-icon"><Icon name="house" size={21}/></span><h3>Kelola masa tinggal</h3><p>Pantau kontrak, tagihan, pembayaran, dan laporan perawatan di dashboard.</p></article>
          </div>
        </section>

        <section className="owner-cta-section">
          <div><span className="eyebrow">UNTUK PEMILIK KOS</span><h2>Operasional kos lebih tertata.</h2><p>Kelola kamar, penghuni, booking, tagihan, dan perawatan dari satu dashboard.</p></div>
          <button className="btn-primary" onClick={() => navigate("/login?role=PEMILIK")}>Masuk sebagai pemilik <Icon name="arrow" size={16}/></button>
        </section>

        <section className="section-block contact-section" id="contact">
          <div><span className="eyebrow">HUBUNGI KAMI</span><h2>Ada yang ingin ditanyakan?</h2><p>Untuk pertanyaan seputar kamar, booking, atau penggunaan SmartKos, hubungi pengelola melalui kanal komunikasi yang tersedia.</p></div>
          <div className="contact-cards">
            <article><span className="contact-icon"><Icon name="message" size={20}/></span><div><strong>WhatsApp pengelola</strong><small>{smartKosContact.whatsappNumber ? smartKosContact.whatsappNumber : "Nomor WhatsApp belum diatur."}</small>{smartKosContact.whatsappNumber && <a href={`https://wa.me/${smartKosContact.whatsappNumber}`} target="_blank" rel="noreferrer">Hubungi melalui WhatsApp</a>}</div></article>
            <article><span className="contact-icon"><Icon name="instagram" size={20}/></span><div><strong>Instagram SmartKos</strong><small>{smartKosContact.instagramHandle || "Akun Instagram belum diatur."}</small>{smartKosContact.instagramUrl && <a href={smartKosContact.instagramUrl} target="_blank" rel="noreferrer">Kunjungi Instagram</a>}</div></article>
            <article><span className="contact-icon"><Icon name="house" size={20}/></span><div><strong>Lokasi properti</strong><small>{primaryProperty?.alamatLengkap || "Kos Melati Indah · Gresik"}</small></div></article>
          </div>
        </section>
      </main>
      <footer className="public-footer"><a className="brand brand-light" href="#home"><span className="brand-mark"><Icon name="house" size={18}/></span>SmartKos</a><span>© 2026 SmartKos · Platform pengelolaan kos</span><div><button onClick={() => document.getElementById("kos")?.scrollIntoView({ behavior: "smooth" })}>Cari kamar</button><button onClick={() => navigate("/login")}>Masuk</button></div></footer>
    </div>
  );
}

export function RoomDetailPage({ roomNumber, navigate }) {
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    getPublicKamar().then((list) => setRoom((list || []).find((item) => item.nomorKamar === roomNumber) || null))
      .catch(() => setRoom(null)).finally(() => setLoading(false));
  }, [roomNumber]);
  if (loading) return <main className="page-loading">Memuat detail kamar...</main>;
  if (!room) return <main className="page-loading"><h2>Kamar tidak ditemukan</h2><button className="btn-primary" onClick={() => navigate("/")}>Kembali</button></main>;
  const vip = room.tipeKamar === "VIP";
  return <div className="public-site"><Header navigate={navigate}/><main className="room-detail-page">
    <button className="back-link" onClick={() => navigate("/")}><span>←</span> Kembali ke hasil pencarian</button>
    <div className="detail-layout"><div className="detail-gallery"><img className="detail-main-image" src={vip ? "/images/kamar-vip.webp" : "/images/kamar-reguler.webp"} alt={`Kamar ${room.nomorKamar}`}/><div className="detail-thumbs"><img src={vip ? "/images/kamar-vip-detail.webp" : "/images/kamar-reguler-detail.webp"} alt="Detail interior kamar"/><img src="/images/lobi-kos-melati.webp" alt="Area kos"/></div></div>
    <aside className="detail-booking-card"><span className={`room-type-tag ${vip ? "vip" : "regular"}`}>{vip ? "VIP" : "REGULER"} / {room.nomorKamar}</span><h1>{room.namaProperti || "Kos Melati Indah"}</h1><p className="room-location"><Icon name="pin" size={15}/>{room.alamatProperti || "Gresik, Jawa Timur"}</p><span className={`status-pill ${room.statusTerisi ? "status-pending" : "status-good"}`}>{room.statusTerisi ? "Sedang terisi" : "Tersedia untuk booking"}</span><strong className="detail-price">{formatRupiah(room.totalHargaSewa)}<small> / bulan</small></strong><p className="muted">Kapasitas {room.kapasitas} orang · Fasilitas mengikuti inventaris kamar.</p><button className="btn-primary btn-block" disabled={room.statusTerisi} onClick={() => navigate(`/login?room=${encodeURIComponent(room.nomorKamar)}`)}>{room.statusTerisi ? "Kamar belum tersedia" : "Ajukan booking"}<Icon name="arrow" size={16}/></button><small className="helper-text">Booking ditinjau pemilik terlebih dahulu. Belum ada pembayaran sebelum pengajuan disetujui.</small></aside></div>
    <section className="detail-description"><span className="eyebrow">TENTANG KAMAR</span><h2>Kamar {room.nomorKamar} · {vip ? "VIP" : "Reguler"}</h2><p>Kamar di Kos Melati Indah, Gresik. Informasi harga dan fasilitas ditampilkan berdasarkan data inventaris SmartKos.</p><div className="facility-tags">{(room.daftarFasilitas || []).map((item) => <span key={item.kodeFasilitas}>{item.namaBarang}</span>)}</div></section>
  </main><footer className="public-footer"><span>© 2026 SmartKos · Kos Melati Indah</span><button onClick={() => navigate("/login")}>Masuk</button></footer></div>;
}
