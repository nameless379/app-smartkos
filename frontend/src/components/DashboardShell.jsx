import { useState } from "react";
import Icon from "./Icon";

export default function DashboardShell({ role, user, items, active, onNavigate, onLogout, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <div className="dashboard-shell">
      <aside className={`dashboard-sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <button className="dashboard-brand" onClick={() => onNavigate("overview")}><span className="brand-mark"><Icon name="house"/></span><span>SmartKos</span></button>
        <div className="role-label"><span>{role === "PEMILIK" ? "PEMILIK KOS" : "PENGHUNI KOS"}</span></div>
        <div className="sidebar-caption">RUANG KERJA</div>
        <nav className="sidebar-nav">
          {items.map((item) => <button key={item.id} className={active === item.id ? "active" : ""} onClick={() => { onNavigate(item.id); setMobileOpen(false); }}><Icon name={item.icon} size={18}/><span>{item.label}</span>{item.count > 0 && <i>{item.count}</i>}</button>)}
        </nav>
        <div className="sidebar-user"><div className="avatar">{(user.nama || "S").slice(0, 1).toUpperCase()}</div><div><strong>{user.nama}</strong><small>{role === "PEMILIK" ? "Pemilik kos" : "Penghuni kos"}</small></div><button title="Keluar" onClick={onLogout}><Icon name="logout" size={17}/></button></div>
      </aside>
      {mobileOpen && <button className="sidebar-backdrop" onClick={() => setMobileOpen(false)} aria-label="Tutup menu"/>}
      <main className="dashboard-main">
        <header className="dashboard-topbar"><button className="mobile-menu-toggle dashboard-menu" onClick={() => setMobileOpen(!mobileOpen)}><Icon name="menu"/></button><div><span className="eyebrow">SMARTKOS / {role === "PEMILIK" ? "PEMILIK" : "PENGHUNI"}</span><strong>{role === "PEMILIK" ? "Ruang pengelola" : "Ruang penghuni"}</strong></div><div className="topbar-right"><span className="topbar-status"><i/>Terhubung</span><button className="topbar-logout" onClick={onLogout}><Icon name="logout" size={16}/> Keluar</button></div></header>
        <div className="dashboard-content">{children}</div>
      </main>
    </div>
  );
}
