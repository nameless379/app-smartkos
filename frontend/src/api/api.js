const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

export async function apiFetch(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...options.headers,
    },
  });
  const text = await response.text();
  let data = null;
  if (text) {
    try { data = JSON.parse(text); } catch { data = text; }
  }
  if (!response.ok) {
    const message = data && typeof data === "object" && data.error
      ? data.error
      : typeof data === "string" && data ? data : `Permintaan gagal (${response.status})`;
    throw new Error(message);
  }
  return data;
}

const query = (values = {}) => {
  const params = new URLSearchParams();
  Object.entries(values).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, Array.isArray(value) ? value.join(",") : String(value));
    }
  });
  const qs = params.toString();
  return qs ? `?${qs}` : "";
};

export const getHealth = () => apiFetch("/health");
export const loginUser = (username, password) => apiFetch("/auth/login", {
  method: "POST", body: JSON.stringify({ username, password }),
});
export const registerTenant = (payload) => apiFetch("/auth/register", {
  method: "POST", body: JSON.stringify(payload),
});
export const getAllUsers = () => apiFetch("/auth/users");

export const getPublicKamar = () => apiFetch("/kamar/public");
export const getAllKamar = (filters = {}) => apiFetch(`/kamar${query({ tipe: filters.tipe && filters.tipe !== "ALL" ? filters.tipe : "", vipKapasitas: filters.vipKapasitas?.join(",") })}`);
export const getKamarKosong = (filters = {}) => apiFetch(`/kamar/kosong${query({ tipe: filters.tipe && filters.tipe !== "ALL" ? filters.tipe : "", vipKapasitas: filters.vipKapasitas?.join(",") })}`);
export const getKamarByNomor = (nomor) => apiFetch(`/kamar/${encodeURIComponent(nomor)}`);
export const tambahKamar = (payload) => apiFetch("/kamar", { method: "POST", body: JSON.stringify(payload) });
export const tambahFasilitasKamar = (nomor, payload) => apiFetch(`/kamar/${encodeURIComponent(nomor)}/fasilitas`, { method: "POST", body: JSON.stringify(payload) });

export const getAllFasilitas = () => apiFetch("/fasilitas");
export const tambahFasilitas = (payload) => apiFetch("/fasilitas", { method: "POST", body: JSON.stringify(payload) });
export const updateFasilitas = (kode, payload) => apiFetch(`/fasilitas/${encodeURIComponent(kode)}`, { method: "PUT", body: JSON.stringify(payload) });
export const hapusFasilitas = (kode) => apiFetch(`/fasilitas/${encodeURIComponent(kode)}`, { method: "DELETE" });

export const getAllKontrak = () => apiFetch("/kontrak");
export const getKamarAktifPenghuni = (nik) => apiFetch(`/kontrak/penghuni/${encodeURIComponent(nik)}/kamar-aktif`);
export const buatKontrak = (payload) => apiFetch("/kontrak", { method: "POST", body: JSON.stringify(payload) });
export const akhiriKontrak = (id) => apiFetch(`/kontrak/${encodeURIComponent(id)}/akhiri`, { method: "PATCH" });

export const getAllTagihan = () => apiFetch("/tagihan");
export const getTagihanPenghuni = (nik) => apiFetch(`/tagihan/penghuni/${encodeURIComponent(nik)}`);
export const getTagihanBelumLunas = (nik) => apiFetch(`/tagihan/belum-lunas/${encodeURIComponent(nik)}`);
export const bayarTagihan = (id, payload) => apiFetch(`/tagihan/${encodeURIComponent(id)}/bayar`, { method: "POST", body: JSON.stringify(payload) });
export const validasiTagihan = (id) => apiFetch(`/tagihan/${encodeURIComponent(id)}/validasi`, { method: "PATCH" });

export const getAllKeluhan = () => apiFetch("/keluhan");
export const getKeluhanPenghuni = (nik) => apiFetch(`/keluhan/penghuni/${encodeURIComponent(nik)}`);
export const ajukanKeluhan = (payload) => apiFetch("/keluhan", { method: "POST", body: JSON.stringify(payload) });
export const updateStatusKeluhan = (id, statusBaru, extra = {}) => apiFetch(`/keluhan/${encodeURIComponent(id)}/status`, {
  method: "PATCH", body: JSON.stringify({ statusBaru, ...extra }),
});

export const getAllTransaksi = () => apiFetch("/pembayaran");
export const getTransaksiPenghuni = (nik) => apiFetch(`/pembayaran/penghuni/${encodeURIComponent(nik)}`);
export const getTransaksiById = (id) => apiFetch(`/pembayaran/${encodeURIComponent(id)}`);

export const getPublicProperties = () => apiFetch("/properti/public");
export const getOwnerProperties = (idUser) => apiFetch(`/properti/pemilik/${encodeURIComponent(idUser)}`);
export const getPropertyById = (id) => apiFetch(`/properti/${encodeURIComponent(id)}`);
export const createPropertyDraft = (payload) => apiFetch("/properti", { method: "POST", body: JSON.stringify(payload) });
export const updateProperty = (id, payload) => apiFetch(`/properti/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(payload) });
export const publishProperty = (id) => apiFetch(`/properti/${encodeURIComponent(id)}/publish`, { method: "PATCH" });

export const getBookings = () => apiFetch("/booking");
export const getTenantBookings = (nik) => apiFetch(`/booking/penghuni/${encodeURIComponent(nik)}`);
export const createBooking = (payload) => apiFetch("/booking", { method: "POST", body: JSON.stringify(payload) });
export const approveBooking = (id) => apiFetch(`/booking/${encodeURIComponent(id)}/approve`, { method: "PATCH" });
export const rejectBooking = (id) => apiFetch(`/booking/${encodeURIComponent(id)}/reject`, { method: "PATCH" });

export const getExpenses = (idProperti = "") => apiFetch(`/pengeluaran${query({ idProperti })}`);
export const createExpense = (payload) => apiFetch("/pengeluaran", { method: "POST", body: JSON.stringify(payload) });
export const deleteExpense = (id) => apiFetch(`/pengeluaran/${encodeURIComponent(id)}`, { method: "DELETE" });
export const getLaporan = (periode = "Desember 2026", idProperti = "") => apiFetch(`/laporan${query({ periode, idProperti })}`);
