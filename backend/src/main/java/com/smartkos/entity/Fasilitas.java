package com.smartkos.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "fasilitas")
public class Fasilitas {
    @Id
    @Column(name = "kode_fasilitas", length = 30)
    private String kodeFasilitas;

    @Column(name = "nama_barang", nullable = false, length = 120)
    private String namaBarang;

    @Column(nullable = false, length = 50)
    private String kondisi = "Baik";

    @Column(nullable = false)
    private int jumlah = 1;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "nomor_kamar")
    @JsonIgnore
    private Kamar kamar;

    protected Fasilitas() {
    }

    public Fasilitas(String kodeFasilitas, String namaBarang, String kondisi, int jumlah) {
        this.kodeFasilitas = kodeFasilitas;
        this.namaBarang = namaBarang;
        this.kondisi = kondisi;
        this.jumlah = jumlah;
    }

    public Fasilitas(String kodeFasilitas, String namaBarang) {
        this(kodeFasilitas, namaBarang, "Baik", 1);
    }

    public String getDetailFasilitas() {
        return "Kode Fasilitas: " + kodeFasilitas + "\nNama Barang: " + namaBarang
                + "\nKondisi: " + kondisi + "\nJumlah: " + jumlah;
    }

    public String getKodeFasilitas() { return kodeFasilitas; }
    public void setKodeFasilitas(String value) { kodeFasilitas = value; }
    public String getNamaBarang() { return namaBarang; }
    public void setNamaBarang(String value) { namaBarang = value; }
    public String getKondisi() { return kondisi; }
    public void setKondisi(String value) { kondisi = value; }
    public int getJumlah() { return jumlah; }
    public void setJumlah(int value) { jumlah = value; }

    @JsonIgnore
    public Kamar getKamar() { return kamar; }
    public void setKamar(Kamar kamar) { this.kamar = kamar; }
}
