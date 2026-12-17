export const VIP_CAPACITY_OPTIONS = [
  { value: "1", label: "1 Orang" },
  { value: "2", label: "2 Orang" },
  { value: "3+", label: "3+ Orang" },
];

export const formatRupiah = (amount) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

export const getTagihanStatusMeta = (tagihan) => {
  if (tagihan.statusLunas) {
    return { label: "LUNAS", className: "sk-badge-success" };
  }
  if ((Number(tagihan.denda) || 0) > 0) {
    return { label: "TERLAMBAT (+Denda)", className: "sk-badge-danger" };
  }
  return { label: "BELUM LUNAS", className: "sk-badge-warn" };
};
