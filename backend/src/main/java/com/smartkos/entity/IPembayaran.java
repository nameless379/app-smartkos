package com.smartkos.entity;

public interface IPembayaran {
    boolean prosesBayar(double jumlah);

    String cetakStruk();
}