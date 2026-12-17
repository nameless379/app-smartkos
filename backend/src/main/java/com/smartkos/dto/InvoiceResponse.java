package com.smartkos.dto;

public record InvoiceResponse(
        String idTransaksi,
        String idTagihan,
        String tanggalBayar,
        String metodeBayar,
        double nominal,
        double denda,
        double diskonDiterapkan,
        double totalBayar,
        double jumlahDibayar,
        String bulanTagihan,
        String namaPenghuni,
        String nikPenghuni,
        String namaKos,
        String alamatKos,
        String namaPemilik,
        String status) {
}
