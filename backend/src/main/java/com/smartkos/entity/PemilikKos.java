package com.smartkos.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "pemilik_kos")
@DiscriminatorValue("PEMILIK")
@PrimaryKeyJoinColumn(name = "id_user")
public class PemilikKos extends User {
    @Column(name = "nama_kos", nullable = false, length = 120)
    private String namaKos;

    @Column(name = "alamat_kos", nullable = false, length = 255)
    private String alamatKos;

    @Column(name = "rekening_tujuan", nullable = false, length = 80)
    private String rekeningTujuan;

    protected PemilikKos() {
    }

    public PemilikKos(String idUser, String nama, String noHp, String username, String password,
            String namaKos, String alamatKos, String rekeningTujuan) {
        super(idUser, nama, noHp, username, password);
        this.namaKos = namaKos;
        this.alamatKos = alamatKos;
        this.rekeningTujuan = rekeningTujuan;
    }

    public String getNamaKos() { return namaKos; }
    public String getAlamatKos() { return alamatKos; }
    public String getRekeningTujuan() { return rekeningTujuan; }

    public void setNamaKos(String namaKos) { this.namaKos = namaKos; }
    public void setAlamatKos(String alamatKos) { this.alamatKos = alamatKos; }
    public void setRekeningTujuan(String rekeningTujuan) { this.rekeningTujuan = rekeningTujuan; }

    @Override
    public String getInfoProfil() {
        return super.getInfoProfil() + "\nNama Kos: " + namaKos
                + "\nAlamat Kos: " + alamatKos
                + "\nRekening Tujuan: " + rekeningTujuan;
    }

    @Override
    public void tampilkanMenu() {
        System.out.println("Dashboard Pemilik Kos - " + namaKos);
    }

    public void validasiPembayaran() {
        System.out.println("Pemilik memeriksa pembayaran ke rekening " + rekeningTujuan);
    }

    public void validasiPembayaran(Tagihan tagihan) {
        if (tagihan == null) throw new IllegalArgumentException("Tagihan tidak ditemukan.");
        tagihan.setStatusLunas(true);
    }
}
