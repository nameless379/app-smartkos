import { useCallback, useEffect, useState } from "react";
import "./App.css";
import { getHealth } from "./api/api";
import GuestView, { RoomDetailPage } from "./components/GuestView";
import AuthPage from "./components/AuthPage";
import PemilikDashboard from "./components/PemilikDashboard";
import PenghuniDashboard from "./components/PenghuniDashboard";
import InvoicePage from "./components/InvoicePage";

function readSavedUser() {
  try {
    const stored = localStorage.getItem("smartkos-user");
    return stored ? JSON.parse(stored) : null;
  } catch {
    localStorage.removeItem("smartkos-user");
    return null;
  }
}

export default function App() {
  const [health, setHealth] = useState({ ok: false, message: "Memeriksa layanan" });
  const [user, setUser] = useState(readSavedUser);
  const [notice, setNotice] = useState({ type: "", text: "" });
  const [path, setPath] = useState(window.location.pathname);

  const navigate = useCallback((nextPath) => {
    window.history.pushState({}, "", nextPath);
    setPath(window.location.pathname);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    const handlePopState = () => setPath(window.location.pathname);
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const showNotice = useCallback((type, text) => setNotice({ type, text }), []);

  useEffect(() => {
    getHealth().then((data) => setHealth({ ok: true, message: data.message || "Layanan aktif" }))
      .catch(() => setHealth({ ok: false, message: "Backend belum terhubung" }));
  }, []);

  useEffect(() => {
    if (window.location.hash) {
      const id = window.location.hash.slice(1);
      window.requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }));
    }
  }, [path]);

  const handleLoginSuccess = (loggedInUser) => {
    localStorage.setItem("smartkos-user", JSON.stringify(loggedInUser));
    setUser(loggedInUser);
    const requestedRoom = new URLSearchParams(window.location.search).get("room");
    const destination = loggedInUser.role === "PENGHUNI" && requestedRoom
      ? `/app?room=${encodeURIComponent(requestedRoom)}`
      : "/app";
    navigate(destination);
  };

  const handleLogout = () => {
    localStorage.removeItem("smartkos-user");
    setUser(null);
    navigate("/");
    showNotice("success", "Kamu berhasil keluar dari SmartKos.");
  };

  const invoiceMatch = path.match(/^\/invoice\/([^/]+)$/);
  if (invoiceMatch) {
    if (!user) return <AuthPage mode="login" navigate={navigate} onLoginSuccess={handleLoginSuccess} showNotice={showNotice}/>;
    return <InvoicePage transactionId={decodeURIComponent(invoiceMatch[1])} user={user} onBack={() => navigate("/app")}/>;
  }

  const roomMatch = path.match(/^\/kos\/([^/]+)$/);
  if (roomMatch) return <RoomDetailPage roomNumber={decodeURIComponent(roomMatch[1])} navigate={navigate}/>;

  if (path === "/login" && !user) return <AuthPage mode="login" navigate={navigate} onLoginSuccess={handleLoginSuccess} showNotice={showNotice}/>;
  if (path === "/signup" && !user) return <AuthPage mode="signup" navigate={navigate} onLoginSuccess={handleLoginSuccess} showNotice={showNotice}/>;

  if (path === "/app" && !user) {
    window.history.replaceState({}, "", "/login");
    return <AuthPage mode="login" navigate={navigate} onLoginSuccess={handleLoginSuccess} showNotice={showNotice}/>;
  }

  return (
    <div className="sk-app">
      {notice.text && <div className={`global-toast ${notice.type === "error" ? "is-error" : "is-success"}`} role="status"><span>{notice.text}</span><button onClick={() => setNotice({ type: "", text: "" })}>×</button></div>}
      {!user && <GuestView navigate={navigate} showNotice={showNotice} health={health}/>}
      {user?.role === "PEMILIK" && (path === "/app" || path === "/" || path === "/login" || path === "/signup") && <PemilikDashboard user={user} onLogout={handleLogout} showNotice={showNotice} onOpenInvoice={(id) => navigate(`/invoice/${encodeURIComponent(id)}`)}/>}
      {user?.role === "PENGHUNI" && (path === "/app" || path === "/" || path === "/login" || path === "/signup") && <PenghuniDashboard user={user} initialRoomNumber={new URLSearchParams(window.location.search).get("room")} onLogout={handleLogout} showNotice={showNotice} onOpenInvoice={(id) => navigate(`/invoice/${encodeURIComponent(id)}`)}/>}
    </div>
  );
}
