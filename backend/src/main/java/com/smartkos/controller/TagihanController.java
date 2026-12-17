package com.smartkos.controller;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import com.smartkos.dto.InvoiceResponse;
import com.smartkos.entity.PemilikKos;
import com.smartkos.entity.PenghuniKos;
import com.smartkos.entity.Tagihan;
import com.smartkos.entity.TransaksiPembayaran;
import com.smartkos.service.KosService;

@RestController
@RequestMapping("/api/tagihan")
public class TagihanController {
    private final KosService kosService;

    public TagihanController(KosService kosService) {
        this.kosService = kosService;
    }

    public record CreateTagihanRequest(String nikPenghuni, String bulanTagihan, double nominal, double denda) {}
    public record BayarRequest(double jumlahBayar, Double diskon, String metodeBayar, String tanggalBayar) {}

    @GetMapping("/penghuni/{nik}")
    public List<Tagihan> getTagihanByPenghuni(@PathVariable String nik) {
        return kosService.cariTagihanByNik(nik);
    }

    @GetMapping
    public List<Tagihan> getAllTagihan() {
        return kosService.getListTagihan();
    }

    @GetMapping("/belum-lunas/{nik}")
    public List<Tagihan> getTagihanBelumLunas(@PathVariable String nik) {
        return kosService.cariTagihanBelumLunasByNik(nik);
    }

    @PostMapping
    public ResponseEntity<?> tambahTagihan(@RequestBody CreateTagihanRequest request) {
        PenghuniKos penghuni = kosService.cariPenghuniByNik(request.nikPenghuni());
        if (penghuni == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Penghuni tidak ditemukan."));
        }
        if (request.nominal() < 0 || request.denda() < 0) {
            return ResponseEntity.badRequest().body(Map.of("error", "Nominal dan denda tidak boleh negatif."));
        }

        Tagihan tagihan = new Tagihan(
                "TGH-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(),
                penghuni, request.bulanTagihan(), request.nominal(), request.denda(), false);
        return ResponseEntity.status(HttpStatus.CREATED).body(kosService.tambahTagihan(tagihan));
    }

    @PostMapping("/{idTagihan}/bayar")
    @Transactional
    public ResponseEntity<?> bayarTagihan(
            @PathVariable String idTagihan,
            @RequestBody BayarRequest request) {
        Tagihan tagihan = kosService.cariTagihanById(idTagihan);
        if (tagihan == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Tagihan tidak ditemukan."));
        }
        if (tagihan.isStatusLunas()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Tagihan sudah lunas."));
        }

        double discount = request.diskon() == null ? 0.0 : request.diskon();
        if (discount < 0 || discount > tagihan.hitungTotal()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Diskon tidak valid."));
        }
        if (request.jumlahBayar() <= 0) {
            return ResponseEntity.badRequest().body(Map.of("error", "Jumlah pembayaran harus lebih dari nol."));
        }

        String method = request.metodeBayar() == null || request.metodeBayar().isBlank()
                ? "Transfer" : request.metodeBayar();
        String date = request.tanggalBayar() == null || request.tanggalBayar().isBlank()
                ? LocalDate.now().toString() : request.tanggalBayar();

        TransaksiPembayaran transaksi = new TransaksiPembayaran(
                "TRX-" + UUID.randomUUID().toString().substring(0, 10).toUpperCase(),
                tagihan, date, method, discount, request.jumlahBayar());

        if (!transaksi.prosesBayar(request.jumlahBayar(), discount)) {
            return ResponseEntity.badRequest().body(Map.of(
                    "error", "Nominal pembayaran kurang dari total yang harus dibayar.",
                    "totalWajibBayar", tagihan.hitungTotal(discount)));
        }

        kosService.simpanTagihan(tagihan);
        TransaksiPembayaran saved = kosService.tambahTransaksi(transaksi);
        return ResponseEntity.status(HttpStatus.CREATED).body(toInvoice(saved));
    }

    @PatchMapping("/{idTagihan}/validasi")
    @Transactional
    public ResponseEntity<?> validasiPembayaran(@PathVariable String idTagihan) {
        Tagihan tagihan = kosService.cariTagihanById(idTagihan);
        if (tagihan == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Tagihan tidak ditemukan."));
        }
        if (tagihan.isStatusLunas()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Tagihan sudah berstatus lunas."));
        }

        PemilikKos pemilik = kosService.getPemilikKos();
        if (pemilik == null) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("error", "Data pemilik belum tersedia."));
        }

        // Validasi oleh pemilik juga dicatat sebagai transaksi agar invoice dapat dibuat.
        pemilik.validasiPembayaran(tagihan);
        kosService.simpanTagihan(tagihan);

        TransaksiPembayaran transaksi = new TransaksiPembayaran(
                "TRX-" + UUID.randomUUID().toString().substring(0, 10).toUpperCase(),
                tagihan,
                LocalDate.now().toString(),
                "Validasi Pemilik",
                0.0,
                tagihan.hitungTotal());

        TransaksiPembayaran saved = kosService.tambahTransaksi(transaksi);
        return ResponseEntity.status(HttpStatus.CREATED).body(toInvoice(saved));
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
                "LUNAS");
    }
}
