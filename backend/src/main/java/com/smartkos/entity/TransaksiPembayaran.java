package com.smartkos.entity;

import java.time.LocalDate;

import jakarta.persistence.*;

@Entity
@Table(name = "transaksi_pembayaran")
public class TransaksiPembayaran implements IPembayaran {
    @Id
    @Column(name = "id_transaksi", length = 50)
    private String idTransaksi;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "id_tagihan", nullable = false)
    private Tagihan tagihan;

    @Column(name = "tanggal_bayar", nullable = false, length = 20)
    private String tanggalBayar;

    @Column(name = "metode_bayar", nullable = false, length = 40)
    private String metodeBayar;

    @Column(name = "diskon_diterapkan", nullable = false)
    private double diskonDiterapkan;

    @Column(name = "jumlah_bayar", nullable = false)
    private double jumlahBayar;

    protected TransaksiPembayaran() {
    }

    public TransaksiPembayaran(String idTransaksi, Tagihan tagihan, String tanggalBayar,
            String metodeBayar, double diskonDiterapkan, double jumlahBayar) {
        this.idTransaksi = idTransaksi;
        this.tagihan = tagihan;
        this.tanggalBayar = tanggalBayar == null || tanggalBayar.isBlank()
                ? LocalDate.now().toString() : tanggalBayar;
        this.metodeBayar = metodeBayar;
        this.diskonDiterapkan = diskonDiterapkan;
        this.jumlahBayar = jumlahBayar;
    }

    @Override
    public boolean prosesBayar(double jumlah) {
        if (tagihan == null || tagihan.isStatusLunas()) return false;
        double wajibBayar = tagihan.hitungTotal(diskonDiterapkan);
        if (jumlah < wajibBayar) return false;
        tagihan.setStatusLunas(true);
        this.jumlahBayar = jumlah;
        return true;
    }

    public boolean prosesBayar(double jumlah, double diskon) {
        if (diskon < 0 || tagihan == null) return false;
        this.diskonDiterapkan = diskon;
        return prosesBayar(jumlah);
    }

    @Override
    public String cetakStruk() {
        return "Invoice " + idTransaksi
                + "\nTagihan: " + (tagihan == null ? "-" : tagihan.getIdTagihan())
                + "\nTanggal: " + tanggalBayar
                + "\nMetode: " + metodeBayar
                + "\nTotal: " + getTotalDibayar();
    }

    public double getTotalDibayar() {
        return tagihan == null ? 0 : tagihan.hitungTotal(diskonDiterapkan);
    }

    public String getIdTransaksi() { return idTransaksi; }
    public void setIdTransaksi(String value) { idTransaksi = value; }
    public Tagihan getTagihan() { return tagihan; }
    public void setTagihan(Tagihan value) { tagihan = value; }
    public String getTanggalBayar() { return tanggalBayar; }
    public void setTanggalBayar(String value) { tanggalBayar = value; }
    public String getMetodeBayar() { return metodeBayar; }
    public void setMetodeBayar(String value) { metodeBayar = value; }
    public double getDiskonDiterapkan() { return diskonDiterapkan; }
    public void setDiskonDiterapkan(double value) { diskonDiterapkan = value; }
    public double getJumlahBayar() { return jumlahBayar; }
    public void setJumlahBayar(double value) { jumlahBayar = value; }
}
