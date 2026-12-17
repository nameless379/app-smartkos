package com.smartkos.entity;

import java.time.LocalDate;
import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "booking")
public class Booking {
    @Id
    @Column(name = "id_booking", length = 40)
    private String idBooking;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "id_penghuni", nullable = false)
    @JsonIgnore
    private PenghuniKos penghuni;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "nomor_kamar", nullable = false)
    @JsonIgnore
    private Kamar kamar;

    @Column(name = "tanggal_masuk", nullable = false)
    private LocalDate tanggalMasuk;

    @Column(name = "durasi_bulan", nullable = false)
    private int durasiBulan;

    @Column(columnDefinition = "TEXT")
    private String catatan;

    @Column(nullable = false, length = 24)
    private String status = "MENUNGGU";

    @Column(name = "tanggal_pengajuan", nullable = false)
    private LocalDateTime tanggalPengajuan = LocalDateTime.now();

    protected Booking() {}

    public Booking(String idBooking, PenghuniKos penghuni, Kamar kamar,
            LocalDate tanggalMasuk, int durasiBulan, String catatan) {
        this.idBooking = idBooking;
        this.penghuni = penghuni;
        this.kamar = kamar;
        this.tanggalMasuk = tanggalMasuk;
        this.durasiBulan = durasiBulan;
        this.catatan = catatan;
        this.status = "MENUNGGU";
        this.tanggalPengajuan = LocalDateTime.now();
    }

    public String getIdBooking() { return idBooking; }
    public void setIdBooking(String value) { idBooking = value; }
    @JsonIgnore public PenghuniKos getPenghuni() { return penghuni; }
    public void setPenghuni(PenghuniKos value) { penghuni = value; }
    @JsonIgnore public Kamar getKamar() { return kamar; }
    public void setKamar(Kamar value) { kamar = value; }
    public LocalDate getTanggalMasuk() { return tanggalMasuk; }
    public void setTanggalMasuk(LocalDate value) { tanggalMasuk = value; }
    public int getDurasiBulan() { return durasiBulan; }
    public void setDurasiBulan(int value) { durasiBulan = value; }
    public String getCatatan() { return catatan; }
    public void setCatatan(String value) { catatan = value; }
    public String getStatus() { return status; }
    public void setStatus(String value) { status = value; }
    public LocalDateTime getTanggalPengajuan() { return tanggalPengajuan; }
    public void setTanggalPengajuan(LocalDateTime value) { tanggalPengajuan = value; }

    public String getNamaPenghuni() { return penghuni == null ? "-" : penghuni.getNama(); }
    public String getNikPenghuni() { return penghuni == null ? "-" : penghuni.getNik(); }
    public String getNoHpPenghuni() { return penghuni == null ? "-" : penghuni.getNoHp(); }
    public String getNomorKamar() { return kamar == null ? "-" : kamar.getNomorKamar(); }
    public String getTipeKamar() { return kamar == null ? "-" : kamar.getTipeKamar(); }
    public double getHargaBulanan() { return kamar == null ? 0 : kamar.hitungTotalHargaSewa(); }
    public String getNamaProperti() { return kamar == null ? "-" : kamar.getNamaProperti(); }
    public String getAlamatProperti() { return kamar == null ? "-" : kamar.getAlamatProperti(); }
    public String getIdProperti() { return kamar == null ? null : kamar.getIdProperti(); }
}
