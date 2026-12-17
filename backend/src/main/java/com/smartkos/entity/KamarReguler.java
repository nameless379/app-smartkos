package com.smartkos.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "kamar_reguler")
@DiscriminatorValue("REGULER")
@PrimaryKeyJoinColumn(name = "nomor_kamar")
public class KamarReguler extends Kamar {
    @Column(name = "biaya_kebersihan", nullable = false)
    private double biayaKebersihan;

    @Column(name = "biaya_air", nullable = false)
    private double biayaAir;

    @Column(name = "biaya_wifi_reguler", nullable = false)
    private double biayaWifiReguler;

    protected KamarReguler() {
    }

    public KamarReguler(String nomorKamar, int kapasitas, double hargaDasar, boolean statusTerisi,
            double biayaKebersihan, double biayaAir, double biayaWifiReguler) {
        super(nomorKamar, kapasitas, hargaDasar, statusTerisi);
        this.biayaKebersihan = biayaKebersihan;
        this.biayaAir = biayaAir;
        this.biayaWifiReguler = biayaWifiReguler;
    }

    public KamarReguler(String nomorKamar, double biayaKebersihan, double biayaAir, double biayaWifiReguler) {
        this(nomorKamar, 1, 1_100_000.0, false, biayaKebersihan, biayaAir, biayaWifiReguler);
    }

    public KamarReguler(String nomorKamar, boolean statusTerisi) {
        this(nomorKamar, 1, 1_100_000.0, statusTerisi, 50_000.0, 30_000.0, 20_000.0);
    }

    public KamarReguler(String nomorKamar) {
        this(nomorKamar, false);
    }

    @Override
    public double hitungTotalHargaSewa() {
        if (getKapasitas() < 1) throw new IllegalStateException("Kapasitas kamar harus minimal 1.");
        double ekstra = biayaKebersihan + biayaAir + biayaWifiReguler;
        double dasar = getHargaDasar() * getKapasitas();
        return (getKapasitas() == 1 ? dasar : dasar * 0.75) + ekstra;
    }

    public double getBiayaKebersihan() { return biayaKebersihan; }
    public void setBiayaKebersihan(double value) { biayaKebersihan = value; }
    public double getBiayaAir() { return biayaAir; }
    public void setBiayaAir(double value) { biayaAir = value; }
    public double getBiayaWifiReguler() { return biayaWifiReguler; }
    public void setBiayaWifiReguler(double value) { biayaWifiReguler = value; }
}
