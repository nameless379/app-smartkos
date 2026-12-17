package com.smartkos.service;

import java.util.ArrayList;
import java.util.List;

import com.smartkos.entity.*;

public class LaporanKeuangan {
    private String periodeBulan;
    private double totalPemasukan;
    private double totalTunggakan;
    private int jumlahKamarTerisi;
    private List<Tagihan> riwayatTagihan;

    public LaporanKeuangan(String periodeBulan) {
        this.periodeBulan = periodeBulan;
        this.totalPemasukan = 0.0;
        this.totalTunggakan = 0.0;
        this.jumlahKamarTerisi = 0;
        this.riwayatTagihan = new ArrayList<>();
    }

    public void hitungRekapBulanan(List<Tagihan> listTagihan, List<Kamar> listKamar) {
        this.totalPemasukan = 0.0;
        this.totalTunggakan = 0.0;
        this.jumlahKamarTerisi = 0;
        this.riwayatTagihan = new ArrayList<>(listTagihan);

        for (Tagihan t : listTagihan) {
            if (t.isStatusLunas()) {
                this.totalPemasukan += t.hitungTotal();
            } else {
                this.totalTunggakan += t.hitungTotal();
            }
        }

        for (Kamar k : listKamar) {
            if (k.isStatusTerisi()) {
                this.jumlahKamarTerisi++;
            }
        }
    }

    public String cetakLaporanRingkas() {
        StringBuilder sb = new StringBuilder();
        sb.append("========================================\n");
        sb.append("LAPORAN KEUANGAN KOS - PERIODE: ").append(periodeBulan).append("\n");
        sb.append("========================================\n");
        sb.append("Jumlah Kamar Terisi : ").append(jumlahKamarTerisi).append(" Kamar\n");
        sb.append("Total Pemasukan     : Rp ").append(String.format("%,.2f", totalPemasukan)).append("\n");
        sb.append("Total Tunggakan     : Rp ").append(String.format("%,.2f", totalTunggakan)).append("\n");
        sb.append("Total Transaksi     : ").append(riwayatTagihan.size()).append(" Tagihan\n");
        sb.append("========================================");
        return sb.toString();
    }

    public String cetakLaporanRingkas(String filterStatus) {
        boolean cariLunas = filterStatus.equalsIgnoreCase("LUNAS");
        StringBuilder sb = new StringBuilder();
        sb.append("========================================\n");
        sb.append("LAPORAN TAGIHAN (").append(filterStatus.toUpperCase()).append(") - ").append(periodeBulan)
                .append("\n");
        sb.append("========================================\n");

        int count = 0;
        double subtotal = 0.0;
        for (Tagihan t : riwayatTagihan) {
            if (t.isStatusLunas() == cariLunas) {
                count++;
                subtotal += t.hitungTotal();
                sb.append(count).append(". ID: ").append(t.getIdTagihan())
                        .append(" | Nama Penghuni: ").append(t.getNamaPenghuni())
                        .append(" | Bulan: ").append(t.getBulanTagihan())
                        .append(" | Nominal: Rp ").append(String.format("%,.2f", t.hitungTotal()))
                        .append("\n");
            }
        }

        if (count == 0) {
            sb.append("Tidak ada data tagihan dengan status ").append(filterStatus).append(".\n");
        } else {
            sb.append("----------------------------------------\n");
            sb.append("Total (").append(count).append(" Tagihan): Rp ").append(String.format("%,.2f", subtotal))
                    .append("\n");
        }
        sb.append("========================================");
        return sb.toString();
    }

    public String cetakLaporanDetail() {
        StringBuilder sb = new StringBuilder();
        sb.append("========================================\n");
        sb.append("DETAIL LAPORAN KEUANGAN KOS - PERIODE: ").append(periodeBulan).append("\n");
        sb.append("========================================\n");
        sb.append("Jumlah Kamar Terisi : ").append(jumlahKamarTerisi).append(" Kamar\n");
        sb.append("Total Pemasukan     : Rp ").append(String.format("%,.2f", totalPemasukan)).append("\n");
        sb.append("Total Tunggakan     : Rp ").append(String.format("%,.2f", totalTunggakan)).append("\n");
        sb.append("========================================\n");
        sb.append("RIWAYAT TAGIHAN:\n");

        if (riwayatTagihan.isEmpty()) {
            sb.append("Tidak ada data tagihan untuk periode ini.\n");
        } else {
            int count = 0;
            for (Tagihan t : riwayatTagihan) {
                count++;
                sb.append(count).append(". ID: ").append(t.getIdTagihan())
                        .append(" | Nama Penghuni: ").append(t.getNamaPenghuni())
                        .append(" | Bulan: ").append(t.getBulanTagihan())
                        .append(" | Nominal: Rp ").append(String.format("%,.2f", t.hitungTotal()))
                        .append(" | Status: ").append(t.isStatusLunas() ? "LUNAS" : "BELUM LUNAS")
                        .append("\n");
            }
        }
        sb.append("========================================");
        return sb.toString();
    }

    public String getPeriodeBulan() {
        return periodeBulan;
    }

    public void setPeriodeBulan(String periodeBulan) {
        this.periodeBulan = periodeBulan;
    }

    public double getTotalPemasukan() {
        return totalPemasukan;
    }

    public void setTotalPemasukan(double totalPemasukan) {
        this.totalPemasukan = totalPemasukan;
    }

    public double getTotalTunggakan() {
        return totalTunggakan;
    }

    public void setTotalTunggakan(double totalTunggakan) {
        this.totalTunggakan = totalTunggakan;
    }

    public int getJumlahKamarTerisi() {
        return jumlahKamarTerisi;
    }

    public void setJumlahKamarTerisi(int jumlahKamarTerisi) {
        this.jumlahKamarTerisi = jumlahKamarTerisi;
    }
}
