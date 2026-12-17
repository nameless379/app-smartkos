import { formatRupiah } from "../utils/format";
import Icon from "./Icon";

export function roomImage(kamar = {}) {
  const vip = String(kamar.tipeKamar || "").toUpperCase() === "VIP";
  return vip ? "/images/kamar-vip.webp" : "/images/kamar-reguler.webp";
}

export default function RoomCard({ kamar, actionSlot, onSelect, publicMode = false }) {
  const vip = String(kamar.tipeKamar || "").toUpperCase() === "VIP";
  const occupied = Boolean(kamar.statusTerisi);
  const facilities = (kamar.daftarFasilitas || []).slice(0, 3);
  const price = kamar.totalHargaSewa ?? kamar.hargaBulanan ?? kamar.hargaDasar;
  return (
    <article className="room-card">
      <button className="room-photo-button" onClick={() => onSelect?.(kamar)} aria-label={`Lihat kamar ${kamar.nomorKamar}`}>
        <img src={roomImage(kamar)} alt={`Interior kamar ${vip ? "VIP" : "Reguler"} ${kamar.nomorKamar}`} loading="lazy"/>
        <span className={`room-type-tag ${vip ? "vip" : "regular"}`}>{vip ? "VIP" : "Reguler"}</span>
      </button>
      <div className="room-card-body">
        <div className="room-card-title-row">
          <div><p className="eyebrow">{kamar.namaProperti || "Kos Melati Indah"}</p><h3>Kamar {kamar.nomorKamar}</h3></div>
          <span className={`status-pill ${occupied ? "status-pending" : "status-good"}`}>{occupied ? "Terisi" : "Tersedia"}</span>
        </div>
        <div className="room-location"><Icon name="pin" size={14}/>{kamar.alamatProperti || "Gresik, Jawa Timur"}</div>
        <div className="room-meta"><span><Icon name="users" size={14}/>{kamar.kapasitas || 1} orang</span><strong>{formatRupiah(price)} <small>/ bln</small></strong></div>
        {facilities.length > 0 && <div className="facility-tags">{facilities.map((item) => <span key={item.kodeFasilitas}>{item.namaBarang}</span>)}</div>}
        {actionSlot ? <div className="room-action">{actionSlot}</div> : publicMode && <button className="text-action" onClick={() => onSelect?.(kamar)}>Lihat detail <Icon name="arrow" size={15}/></button>}
      </div>
    </article>
  );
}
