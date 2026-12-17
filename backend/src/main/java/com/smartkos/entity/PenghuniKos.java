package com.smartkos.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "penghuni_kos")
@DiscriminatorValue("PENGHUNI")
@PrimaryKeyJoinColumn(name = "id_user")
public class PenghuniKos extends User {
    @Column(nullable = false, unique = true, length = 16)
    private String nik;

    @Column(nullable = false, length = 80)
    private String pekerjaan;

    @Column(name = "kontak_darurat", nullable = false, length = 120)
    private String kontakDarurat;

    protected PenghuniKos() {
    }

    public PenghuniKos(String idUser, String nama, String noHp, String username, String password,
            String nik, String pekerjaan, String kontakDarurat) {
        super(idUser, nama, noHp, username, password);
        setNik(nik);
        setPekerjaan(pekerjaan);
        setKontakDarurat(kontakDarurat);
    }

    public String getNik() { return nik; }
    public String getNamaPenghuni() { return getNama(); }
    public String getPekerjaan() { return pekerjaan; }
    public String getKontakDarurat() { return kontakDarurat; }

    public void setNik(String nik) {
        if (nik == null || !nik.matches("\\d{16}")) {
            throw new IllegalArgumentException("NIK harus terdiri dari 16 digit angka.");
        }
        this.nik = nik;
    }

    public void setPekerjaan(String pekerjaan) { this.pekerjaan = pekerjaan; }
    public void setKontakDarurat(String kontakDarurat) { this.kontakDarurat = kontakDarurat; }

    @Override
    public String getInfoProfil() {
        return super.getInfoProfil() + "\nNIK: " + nik
                + "\nPekerjaan: " + pekerjaan
                + "\nKontak Darurat: " + kontakDarurat;
    }

    @Override
    public void tampilkanMenu() {
        System.out.println("Dashboard Penghuni - " + getNama());
    }

    public void ajukanKeluhan() {
        System.out.println("Penghuni " + getNama() + " mengajukan keluhan.");
    }

    public Keluhan ajukanKeluhan(String idKeluhan, String nomorKamar, String deskripsi) {
        if (nomorKamar == null || nomorKamar.isBlank() || deskripsi == null || deskripsi.isBlank()) {
            throw new IllegalArgumentException("Nomor kamar dan deskripsi keluhan wajib diisi.");
        }
        return new Keluhan(idKeluhan, this, nomorKamar, deskripsi, "Menunggu Penanganan");
    }
}
