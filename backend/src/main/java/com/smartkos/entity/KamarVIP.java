package com.smartkos.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "kamar_vip")
@DiscriminatorValue("VIP")
@PrimaryKeyJoinColumn(name = "nomor_kamar")
public class KamarVIP extends Kamar {
    @Column(name = "biaya_listrik_ac", nullable = false)
    private double biayaListrikAC;

    @Column(name = "biaya_wifi_prioritas", nullable = false)
    private double biayaWiFiPrioritas;

    @Column(name = "biaya_air", nullable = false)
    private double biayaAir;

    @Column(name = "biaya_laundry", nullable = false)
    private double biayaLaundry;

    protected KamarVIP() {
    }

    public KamarVIP(String nomorKamar, int kapasitas, double hargaDasar, boolean statusTerisi,
            double biayaListrikAC, double biayaWiFiPrioritas, double biayaAir, double biayaLaundry) {
        super(nomorKamar, kapasitas, hargaDasar, statusTerisi);
        this.biayaListrikAC = biayaListrikAC;
        this.biayaWiFiPrioritas = biayaWiFiPrioritas;
        this.biayaAir = biayaAir;
        this.biayaLaundry = biayaLaundry;
    }

    public KamarVIP(String nomorKamar, int kapasitas, double biayaListrikAC,
            double biayaWiFiPrioritas, double biayaAir, double biayaLaundry) {
        this(nomorKamar, kapasitas, 1_100_000.0, false,
                biayaListrikAC, biayaWiFiPrioritas, biayaAir, biayaLaundry);
    }

    public KamarVIP(String nomorKamar, int kapasitas, boolean statusTerisi) {
        this(nomorKamar, kapasitas, 1_100_000.0, statusTerisi,
                150_000.0, 50_000.0, 30_000.0, 20_000.0);
    }

    public KamarVIP(String nomorKamar, int kapasitas) {
        this(nomorKamar, kapasitas, false);
    }

    @Override
    public double hitungTotalHargaSewa() {
        if (getKapasitas() < 1) throw new IllegalStateException("Kapasitas kamar harus minimal 1.");
        double ekstra = biayaListrikAC + biayaWiFiPrioritas + biayaAir + biayaLaundry;
        double dasar = getHargaDasar() * getKapasitas();
        return (getKapasitas() == 1 ? dasar : dasar * 0.75) + ekstra;
    }

    public double getBiayaListrikAC() { return biayaListrikAC; }
    public void setBiayaListrikAC(double value) { biayaListrikAC = value; }
    public double getBiayaWiFiPrioritas() { return biayaWiFiPrioritas; }
    public void setBiayaWiFiPrioritas(double value) { biayaWiFiPrioritas = value; }
    public double getBiayaAir() { return biayaAir; }
    public void setBiayaAir(double value) { biayaAir = value; }
    public double getBiayaLaundry() { return biayaLaundry; }
    public void setBiayaLaundry(double value) { biayaLaundry = value; }
}
