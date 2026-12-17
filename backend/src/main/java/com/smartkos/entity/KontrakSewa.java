package com.smartkos.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "kontrak_sewa")
public class KontrakSewa {
    @Id
    @Column(name = "id_kontrak", length = 40)
    private String idKontrak;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "id_penghuni", nullable = false)
    private PenghuniKos penghuni;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "nomor_kamar", nullable = false)
    private Kamar kamar;

    @Column(name = "tanggal_mulai", nullable = false, length = 20)
    private String tanggalMulai;

    @Column(name = "durasi_bulan", nullable = false)
    private int durasiBulan;

    @Column(nullable = false)
    private boolean aktif;

    protected KontrakSewa() {
    }

    public KontrakSewa(String idKontrak, PenghuniKos penghuni, Kamar kamar,
            String tanggalMulai, int durasiBulan, boolean aktif) {
        this.idKontrak = idKontrak;
        this.penghuni = penghuni;
        this.kamar = kamar;
        this.tanggalMulai = tanggalMulai;
        this.durasiBulan = durasiBulan;
        this.aktif = aktif;
    }

    public double hitungEstimasiTotalKontrak() {
        return kamar == null ? 0 : kamar.hitungTotalHargaSewa() * durasiBulan;
    }

    public double getEstimasiTotalKontrak() {
        return hitungEstimasiTotalKontrak();
    }

    public void akhiriKontrak() { this.aktif = false; }

    public String getIdKontrak() { return idKontrak; }
    public void setIdKontrak(String value) { idKontrak = value; }
    public PenghuniKos getPenghuni() { return penghuni; }
    public void setPenghuni(PenghuniKos value) { penghuni = value; }
    public Kamar getKamar() { return kamar; }
    public void setKamar(Kamar value) { kamar = value; }
    public String getTanggalMulai() { return tanggalMulai; }
    public void setTanggalMulai(String value) { tanggalMulai = value; }
    public int getDurasiBulan() { return durasiBulan; }
    public void setDurasiBulan(int value) { durasiBulan = value; }
    public boolean isAktif() { return aktif; }
    public void setAktif(boolean value) { aktif = value; }
}
