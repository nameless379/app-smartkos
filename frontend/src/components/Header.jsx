import { useState } from "react";
import Icon from "./Icon";

export default function Header({ health, navigate }) {
  const [open, setOpen] = useState(false);
  const go = (id) => {
    setOpen(false);
    const target = document.getElementById(id);
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    else navigate?.("/#" + id);
  };
  return (
    <header className="public-header">
      <a className="brand" href="/" onClick={(event) => { event.preventDefault(); navigate("/"); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
        <span className="brand-mark"><Icon name="house" size={19}/></span>
        <span>SmartKos</span>
      </a>
      <button className="mobile-menu-toggle" onClick={() => setOpen(!open)} aria-label="Buka menu"><Icon name={open ? "close" : "menu"}/></button>
      <nav className={`public-nav ${open ? "is-open" : ""}`}>
        <button onClick={() => go("home")}>Beranda</button>
        <button onClick={() => go("about")}>Tentang</button>
        <button onClick={() => go("kos")}>Cari kos</button>
        <button onClick={() => go("contact")}>Kontak</button>
        <button className="nav-login" onClick={() => { setOpen(false); navigate("/login"); }}>Masuk</button>
        <button className="nav-signup" onClick={() => { setOpen(false); navigate("/signup"); }}>Daftar</button>
      </nav>
      {health && <span className={`service-dot ${health.ok ? "online" : "offline"}`} title={health.message}/>}
    </header>
  );
}
