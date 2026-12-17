package com.smartkos.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;

@Entity
@Table(name = "tagihan")
public class Tagihan {
    @Id
    @Column(name = "id_tagihan", length = 40)
    private String idTagihan;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "id_penghuni", nullable = false)
    private PenghuniKos penghuni;

    @Column(name = "bulan_tagihan", nullable = false, length = 40)
    private String bulanTagihan;

    @Column(nullable = false)
    private double nominal;

    @Column(nullable = false)
    private double denda;

    @Column(name = "status_lunas", nullable = false)
    private boolean statusLunas;

    protected Tagihan() {
    }

    public Tagihan(String idTagihan, PenghuniKos penghuni, String bulanTagihan,
            double nominal, double denda, boolean statusLunas) {
        this.idTagihan = idTagihan;
        this.penghuni = penghuni;
        this.bulanTagihan = bulanTagihan;
        this.nominal = nominal;
        this.denda = denda;
        this.statusLunas = statusLunas;
    }

    public double hitungTotal() {
        return nominal + denda;
    }

    public double hitungTotal(double diskon) {
        return Math.max(hitungTotal() - Math.max(diskon, 0), 0);
    }

    @JsonProperty("namaPenghuni")
    public String getNamaPenghuni() {
        return penghuni == null ? null : penghuni.getNamaPenghuni();
    }

    @JsonProperty("nikPenghuni")
    public String getNikPenghuni() {
        return penghuni == null ? null : penghuni.getNik();
    }

    @JsonProperty("totalTagihan")
    public double getTotalTagihan() {
        return hitungTotal();
    }

    @JsonIgnore
    public PenghuniKos getPenghuni() { return penghuni; }

    public void setPenghuni(PenghuniKos penghuni) { this.penghuni = penghuni; }
    public String getIdTagihan() { return idTagihan; }
    public void setIdTagihan(String value) { idTagihan = value; }
    public String getBulanTagihan() { return bulanTagihan; }
    public void setBulanTagihan(String value) { bulanTagihan = value; }
    public double getNominal() { return nominal; }
    public void setNominal(double value) { nominal = value; }
    public double getDenda() { return denda; }
    public void setDenda(double value) { denda = value; }
    public boolean isStatusLunas() { return statusLunas; }
    public void setStatusLunas(boolean value) { statusLunas = value; }
}
