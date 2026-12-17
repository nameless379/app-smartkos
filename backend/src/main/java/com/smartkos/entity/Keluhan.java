package com.smartkos.entity;

import java.time.LocalDateTime;
import jakarta.persistence.*;

@Entity
@Table(name = "keluhan")
public class Keluhan {
    @Id
    @Column(name = "id_keluhan", length = 40)
    private String idKeluhan;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "id_pelapor", nullable = false)
    private PenghuniKos pelapor;

    @Column(name = "nomor_kamar", nullable = false, length = 20)
    private String nomorKamar;

    @Column(length = 140)
    private String judul;

    @Column(length = 80)
    private String kategori;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String deskripsi;

    @Column(name = "foto_url", columnDefinition = "LONGTEXT")
    private String fotoUrl;

    @Column(name = "waktu_akses", length = 100)
    private String waktuAkses;

    @Column(name = "penanggung_jawab", length = 120)
    private String penanggungJawab;

    @Column(name = "jadwal_kunjungan", length = 120)
    private String jadwalKunjungan;

    @Column(name = "status_perbaikan", nullable = false, length = 60)
    private String statusPerbaikan;

    @Column(name = "dibuat_pada")
    private LocalDateTime dibuatPada = LocalDateTime.now();

    protected Keluhan() {}

    public Keluhan(String idKeluhan, PenghuniKos pelapor, String nomorKamar,
            String deskripsi, String statusPerbaikan) {
        this(idKeluhan, pelapor, nomorKamar, "Laporan kerusakan", "Lainnya", deskripsi,
                null, null, statusPerbaikan);
    }

    public Keluhan(String idKeluhan, PenghuniKos pelapor, String nomorKamar,
            String judul, String kategori, String deskripsi, String fotoUrl,
            String waktuAkses, String statusPerbaikan) {
        this.idKeluhan = idKeluhan;
        this.pelapor = pelapor;
        this.nomorKamar = nomorKamar;
        this.judul = judul;
        this.kategori = kategori;
        this.deskripsi = deskripsi;
        this.fotoUrl = fotoUrl;
        this.waktuAkses = waktuAkses;
        this.statusPerbaikan = statusPerbaikan == null ? "Diajukan" : statusPerbaikan;
        this.dibuatPada = LocalDateTime.now();
    }

    public void updateStatus(String statusBaru) {
        if (statusBaru == null || statusBaru.isBlank()) throw new IllegalArgumentException("Status keluhan wajib diisi.");
        this.statusPerbaikan = statusBaru;
    }

    public String getRingkasanKeluhan() {
        return "ID Keluhan: " + idKeluhan + "\nPelapor: " + (pelapor == null ? "-" : pelapor.getNik())
                + "\nNomor Kamar: " + nomorKamar + "\nDeskripsi: " + deskripsi + "\nStatus: " + statusPerbaikan;
    }

    public String getNamaPelapor() { return pelapor == null ? "-" : pelapor.getNama(); }
    public String getNikPelapor() { return pelapor == null ? "-" : pelapor.getNik(); }
    public String getIdPenghuni() { return pelapor == null ? null : pelapor.getIDUser(); }
    public String getIdKeluhan() { return idKeluhan; }
    public void setIdKeluhan(String value) { idKeluhan = value; }
    public PenghuniKos getPelapor() { return pelapor; }
    public void setPelapor(PenghuniKos value) { pelapor = value; }
    public String getNomorKamar() { return nomorKamar; }
    public void setNomorKamar(String value) { nomorKamar = value; }
    public String getJudul() { return judul == null ? "Laporan kerusakan" : judul; }
    public void setJudul(String value) { judul = value; }
    public String getKategori() { return kategori == null ? "Lainnya" : kategori; }
    public void setKategori(String value) { kategori = value; }
    public String getDeskripsi() { return deskripsi; }
    public void setDeskripsi(String value) { deskripsi = value; }
    public String getFotoUrl() { return fotoUrl; }
    public void setFotoUrl(String value) { fotoUrl = value; }
    public String getWaktuAkses() { return waktuAkses; }
    public void setWaktuAkses(String value) { waktuAkses = value; }
    public String getPenanggungJawab() { return penanggungJawab; }
    public void setPenanggungJawab(String value) { penanggungJawab = value; }
    public String getJadwalKunjungan() { return jadwalKunjungan; }
    public void setJadwalKunjungan(String value) { jadwalKunjungan = value; }
    public String getStatusPerbaikan() { return statusPerbaikan; }
    public void setStatusPerbaikan(String value) { statusPerbaikan = value; }
    public LocalDateTime getDibuatPada() { return dibuatPada; }
}
