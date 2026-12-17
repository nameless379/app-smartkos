import { useState } from "react";
import { loginUser, registerTenant } from "../api/api";
import Icon from "./Icon";

export default function AuthPage({ mode = "login", navigate, onLoginSuccess, showNotice }) {
  const isSignup = mode === "signup";
  const initialRole = new URLSearchParams(window.location.search).get("role") || "PENGHUNI";
  const [role, setRole] = useState(initialRole.toUpperCase() === "PEMILIK" ? "PEMILIK" : "PENGHUNI");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    nama: "", username: "", password: "", noHp: "", nik: "", pekerjaan: "Mahasiswa", kontakDarurat: "",
  });
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      if (isSignup) {
        const user = await registerTenant(form);
        onLoginSuccess(user);
        showNotice("success", `Akun penghuni berhasil dibuat. Selamat datang, ${user.nama}.`);
      } else {
        const user = await loginUser(form.username, form.password);
        if (user.role !== role) throw new Error(`Akun ini terdaftar sebagai ${user.role === "PEMILIK" ? "pemilik kos" : "penghuni kos"}. Pilih ruang kerja yang sesuai.`);
        onLoginSuccess(user);
        showNotice("success", `Selamat datang, ${user.nama}.`);
      }
    } catch (error) {
      setError(error.message);
      showNotice("error", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <header className="auth-header"><button className="brand" onClick={() => navigate("/")}><span className="brand-mark"><Icon name="house"/></span>SmartKos</button><button className="btn-outline" onClick={() => navigate("/")}>Kembali ke beranda</button></header>
      <main className="auth-layout">
        <section className="auth-visual">
          <span className="eyebrow">SMARTKOS / AKUN</span>
          <h1>{isSignup ? "Mulai kelola masa tinggalmu." : "Satu akun, ruang kerja sesuai peran."}</h1>
          <p>{isSignup ? "Daftar sebagai penghuni untuk mengajukan booking dan mengelola informasi hunian." : "Penghuni dapat mengelola masa tinggal. Pemilik dapat mengelola kos dan operasionalnya."}</p>
          <img src="/images/lobi-kos-melati.webp" alt="Area masuk Kos Melati Indah"/>
          <div className="auth-visual-footer"><span className="brand-mark"><Icon name="house"/></span><span>SmartKos · Gresik</span></div>
        </section>
        <section className="auth-form-panel">
          <span className="eyebrow">{isSignup ? "REGISTRASI PENGHUNI" : "AKSES AKUN"}</span>
          <h2>{isSignup ? "Buat akun SmartKos" : "Masuk ke SmartKos"}</h2>
          <p className="muted">{isSignup ? "Isi informasi dasar untuk membuat akun penghuni." : "Pilih ruang kerja sesuai akun yang kamu gunakan."}</p>
          {!isSignup && <div className="role-switch"><button className={role === "PENGHUNI" ? "selected" : ""} onClick={() => setRole("PENGHUNI")} type="button">Penghuni</button><button className={role === "PEMILIK" ? "selected" : ""} onClick={() => setRole("PEMILIK")} type="button">Pemilik kos</button></div>}
          {error && <div className="auth-inline-error">{error}</div>}
          <form onSubmit={submit} className="auth-form">
            {isSignup && <>
              <label>Nama lengkap<input value={form.nama} onChange={(e) => update("nama", e.target.value)} placeholder="Nama sesuai identitas" required/></label>
              <div className="form-grid-two"><label>Nomor WhatsApp<input value={form.noHp} onChange={(e) => update("noHp", e.target.value)} placeholder="08xxxxxxxxxx" required/></label><label>NIK (16 digit)<input value={form.nik} onChange={(e) => update("nik", e.target.value.replace(/\D/g, "").slice(0, 16))} inputMode="numeric" placeholder="16 digit NIK" required/></label></div>
              <div className="form-grid-two"><label>Pekerjaan<select value={form.pekerjaan} onChange={(e) => update("pekerjaan", e.target.value)}><option>Mahasiswa</option><option>Karyawan</option><option>Wiraswasta</option><option>Lainnya</option></select></label><label>Kontak darurat<input value={form.kontakDarurat} onChange={(e) => update("kontakDarurat", e.target.value)} placeholder="Nomor keluarga"/></label></div>
            </>}
            <label>Username<input value={form.username} onChange={(e) => update("username", e.target.value)} autoComplete="username" placeholder="Masukkan username" required/></label>
            <label>Kata sandi<input value={form.password} onChange={(e) => update("password", e.target.value)} type="password" autoComplete={isSignup ? "new-password" : "current-password"} placeholder={isSignup ? "Minimal 8 karakter" : "Masukkan kata sandi"} minLength={isSignup ? 8 : undefined} required/></label>
            <button type="submit" className="btn-primary btn-block" disabled={loading}>{loading ? "Memproses..." : isSignup ? "Buat akun penghuni" : `Masuk sebagai ${role === "PEMILIK" ? "pemilik" : "penghuni"}`}<Icon name="arrow" size={16}/></button>
          </form>
          <div className="auth-bottom-note">{isSignup ? <>Sudah memiliki akun? <button onClick={() => navigate("/login")}>Masuk</button></> : <>Belum memiliki akun penghuni? <button onClick={() => navigate("/signup")}>Daftar sekarang</button></>}</div>
          {!isSignup && <p className="auth-security-note">Akun pemilik dibuat melalui pengelola SmartKos. Pendaftaran publik hanya tersedia untuk penghuni.</p>}
        </section>
      </main>
    </div>
  );
}
