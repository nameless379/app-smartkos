package com.smartkos.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.smartkos.dto.InvoiceResponse;
import com.smartkos.entity.PemilikKos;
import com.smartkos.entity.Tagihan;
import com.smartkos.entity.TransaksiPembayaran;
import com.smartkos.entity.PenghuniKos;
import com.smartkos.service.KosService;

@RestController
@RequestMapping("/api/pembayaran")
public class PembayaranController {
    private final KosService kosService;

    public PembayaranController(KosService kosService) {
        this.kosService = kosService;
    }

    @GetMapping
    public List<InvoiceResponse> getAllTransaksi() {
        return kosService.getListTransaksi().stream().map(this::toInvoice).toList();
    }

    @GetMapping("/penghuni/{nik}")
    public List<InvoiceResponse> getTransaksiPenghuni(@PathVariable String nik) {
        return kosService.getTransaksiPenghuni(nik).stream().map(this::toInvoice).toList();
    }

    @GetMapping("/{idTransaksi}")
    public ResponseEntity<?> getInvoice(@PathVariable String idTransaksi) {
        TransaksiPembayaran transaksi = kosService.cariTransaksiById(idTransaksi);
        if (transaksi == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Invoice tidak ditemukan."));
        }
        return ResponseEntity.ok(toInvoice(transaksi));
    }

    private InvoiceResponse toInvoice(TransaksiPembayaran transaction) {
        Tagihan bill = transaction.getTagihan();
        PenghuniKos tenant = bill.getPenghuni();
        PemilikKos owner = kosService.getPemilikKos();

        return new InvoiceResponse(
                transaction.getIdTransaksi(),
                bill.getIdTagihan(),
                transaction.getTanggalBayar(),
                transaction.getMetodeBayar(),
                bill.getNominal(),
                bill.getDenda(),
                transaction.getDiskonDiterapkan(),
                bill.hitungTotal(transaction.getDiskonDiterapkan()),
                transaction.getJumlahBayar(),
                bill.getBulanTagihan(),
                tenant.getNamaPenghuni(),
                tenant.getNik(),
                owner == null ? "SmartKos" : owner.getNamaKos(),
                owner == null ? "" : owner.getAlamatKos(),
                owner == null ? "" : owner.getNama(),
                bill.isStatusLunas() ? "LUNAS" : "BELUM LUNAS");
    }
}
