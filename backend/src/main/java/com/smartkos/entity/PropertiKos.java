package com.smartkos.entity;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "properti_kos")
public class PropertiKos {
    @Id
    @Column(name = "id_properti", length = 40)
    private String idProperti;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "id_pemilik", nullable = false)
    @JsonIgnore
    private PemilikKos pemilik;

    @Column(name = "nama_properti", nullable = false, length = 140)
    private String namaProperti;

    @Column(name = "alamat_lengkap", nullable = false, length = 255)
    private String alamatLengkap;

    @Column(nullable = false, length = 120)
    private String kabupaten;

    @Column(name = "jumlah_kamar_rencana", nullable = false)
    private int jumlahKamarRencana;

    @Column(columnDefinition = "TEXT")
    private String deskripsi;

    @Column(nullable = false, length = 20)
    private String status = "DRAFT";

    @Column(name = "image_url", length = 255)
    private String imageUrl;

    @Column(name = "dibuat_pada", nullable = false)
    private LocalDateTime dibuatPada = LocalDateTime.now();

    @OneToMany(mappedBy = "properti", fetch = FetchType.LAZY)
    @JsonIgnore
    private List<Kamar> daftarKamar = new ArrayList<>();

    protected PropertiKos() {}

    public PropertiKos(String idProperti, PemilikKos pemilik, String namaProperti,
            String alamatLengkap, String kabupaten, int jumlahKamarRencana,
            String deskripsi, String status, String imageUrl) {
        this.idProperti = idProperti;
        this.pemilik = pemilik;
        this.namaProperti = namaProperti;
        this.alamatLengkap = alamatLengkap;
        this.kabupaten = kabupaten;
        this.jumlahKamarRencana = jumlahKamarRencana;
        this.deskripsi = deskripsi;
        this.status = status == null || status.isBlank() ? "DRAFT" : status.toUpperCase();
        this.imageUrl = imageUrl;
        this.dibuatPada = LocalDateTime.now();
    }

    public String getIdProperti() { return idProperti; }
    public void setIdProperti(String value) { idProperti = value; }
    public PemilikKos getPemilik() { return pemilik; }
    public void setPemilik(PemilikKos value) { pemilik = value; }
    public String getNamaProperti() { return namaProperti; }
    public void setNamaProperti(String value) { namaProperti = value; }
    public String getAlamatLengkap() { return alamatLengkap; }
    public void setAlamatLengkap(String value) { alamatLengkap = value; }
    public String getKabupaten() { return kabupaten; }
    public void setKabupaten(String value) { kabupaten = value; }
    public int getJumlahKamarRencana() { return jumlahKamarRencana; }
    public void setJumlahKamarRencana(int value) { jumlahKamarRencana = value; }
    public String getDeskripsi() { return deskripsi; }
    public void setDeskripsi(String value) { deskripsi = value; }
    public String getStatus() { return status; }
    public void setStatus(String value) { status = value; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String value) { imageUrl = value; }
    public LocalDateTime getDibuatPada() { return dibuatPada; }
    public void setDibuatPada(LocalDateTime value) { dibuatPada = value; }
    @JsonIgnore public List<Kamar> getDaftarKamar() { return daftarKamar; }
}
