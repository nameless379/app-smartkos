package com.smartkos.entity;

import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "pengeluaran")
public class Pengeluaran {
    @Id
    @Column(name = "id_pengeluaran", length = 40)
    private String idPengeluaran;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "id_properti", nullable = false)
    @JsonIgnore
    private PropertiKos properti;

    @Column(nullable = false)
    private LocalDate tanggal;

    @Column(nullable = false, length = 60)
    private String kategori;

    @Column(nullable = false, length = 180)
    private String keterangan;

    @Column(nullable = false)
    private double nominal;

    protected Pengeluaran() {}

    public Pengeluaran(String idPengeluaran, PropertiKos properti, LocalDate tanggal,
            String kategori, String keterangan, double nominal) {
        this.idPengeluaran = idPengeluaran;
        this.properti = properti;
        this.tanggal = tanggal;
        this.kategori = kategori;
        this.keterangan = keterangan;
        this.nominal = nominal;
    }

    public String getIdPengeluaran() { return idPengeluaran; }
    public void setIdPengeluaran(String value) { idPengeluaran = value; }
    @JsonIgnore public PropertiKos getProperti() { return properti; }
    public void setProperti(PropertiKos value) { properti = value; }
    public String getIdProperti() { return properti == null ? null : properti.getIdProperti(); }
    public String getNamaProperti() { return properti == null ? null : properti.getNamaProperti(); }
    public LocalDate getTanggal() { return tanggal; }
    public void setTanggal(LocalDate value) { tanggal = value; }
    public String getKategori() { return kategori; }
    public void setKategori(String value) { kategori = value; }
    public String getKeterangan() { return keterangan; }
    public void setKeterangan(String value) { keterangan = value; }
    public double getNominal() { return nominal; }
    public void setNominal(double value) { nominal = value; }
}
