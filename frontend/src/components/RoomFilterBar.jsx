import { VIP_CAPACITY_OPTIONS } from "../utils/format";

export default function RoomFilterBar({
  tipe,
  setTipe,
  vipCaps,
  setVipCaps,
  totalCount,
}) {
  const toggleVipCap = (capValue) => {
    setVipCaps((prev) => {
      const next = prev.includes(capValue)
        ? prev.filter((item) => item !== capValue)
        : [...prev, capValue];
      if (next.length > 0 && tipe !== "VIP") {
        setTipe("VIP");
      }
      return next;
    });
  };

  const handleTipeChange = (nextTipe) => {
    setTipe(nextTipe);
    if (nextTipe === "REGULER") {
      setVipCaps([]);
    }
  };

  return (
    <div className="sk-filter-box">
      <div className="sk-filter-group">
        <span className="sk-filter-label">Tipe Kamar:</span>
        {["ALL", "VIP", "REGULER"].map((t) => (
          <button
            key={t}
            type="button"
            className={`sk-pill ${tipe === t ? "sk-pill-active" : ""}`}
            onClick={() => handleTipeChange(t)}
          >
            {t === "ALL" ? "Semua" : t}
          </button>
        ))}
      </div>

      {tipe !== "REGULER" && (
        <div className="sk-filter-group">
          <span className="sk-filter-label">Filter Kapasitas VIP (Multi):</span>
          {VIP_CAPACITY_OPTIONS.map((opt) => {
            const active = vipCaps.includes(opt.value);
            return (
              <button
                key={opt.value}
                type="button"
                className={`sk-pill sk-pill-vip ${active ? "sk-pill-vip-active" : ""}`}
                onClick={() => toggleVipCap(opt.value)}
              >
                {active ? "✓ " : ""}
                {opt.label}
              </button>
            );
          })}
          {vipCaps.length > 0 && (
            <button
              type="button"
              className="sk-link-btn"
              onClick={() => setVipCaps([])}
            >
              Reset VIP
            </button>
          )}
        </div>
      )}

      <div className="sk-filter-count">Menampilkan {totalCount} kamar</div>
    </div>
  );
}
