package com.smartkos.controller;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.smartkos.entity.Keluhan;
import com.smartkos.entity.PenghuniKos;
import com.smartkos.service.KosService;

@RestController
@RequestMapping("/api/keluhan")
public class KeluhanController {
    private final KosService kosService;

    public KeluhanController(KosService kosService) {
        this.kosService = kosService;
    }

    public record CreateKeluhanRequest(String nikPenghuni, String nomorKamar, String judul, String kategori,
            String deskripsi, String fotoUrl, String waktuAkses) {}
    public record UpdateStatusRequest(String statusBaru, String penanggungJawab, String jadwalKunjungan) {}

    @GetMapping
    public List<Keluhan> getAllKeluhan() {
        return kosService.getListKeluhan();
    }

    @GetMapping("/{idKeluhan}")
    public ResponseEntity<?> getById(@PathVariable String idKeluhan) {
        Keluhan keluhan = kosService.cariKeluhanById(idKeluhan);
        return keluhan == null
                ? ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Keluhan tidak ditemukan."))
                : ResponseEntity.ok(keluhan);
    }

    @GetMapping("/penghuni/{nik}")
    public List<Keluhan> getKeluhanByPenghuni(@PathVariable String nik) {
        return kosService.getListKeluhan().stream()
                .filter(item -> item.getPelapor() != null && nik.equals(item.getPelapor().getNik()))
                .toList();
    }

    @PostMapping
    public ResponseEntity<?> ajukanKeluhan(@RequestBody CreateKeluhanRequest request) {
        PenghuniKos penghuni = kosService.cariPenghuniByNik(request.nikPenghuni());
        if (penghuni == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Penghuni tidak ditemukan."));
        }
        if (request.nomorKamar() == null || request.nomorKamar().isBlank()
                || request.deskripsi() == null || request.deskripsi().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Kamar dan deskripsi wajib diisi."));
        }

        Keluhan keluhan = new Keluhan(
                "KLH-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(),
                penghuni, request.nomorKamar(),
                request.judul() == null || request.judul().isBlank() ? "Laporan kerusakan" : request.judul().trim(),
                request.kategori() == null || request.kategori().isBlank() ? "Lainnya" : request.kategori().trim(),
                request.deskripsi().trim(), request.fotoUrl(), request.waktuAkses(), "Diajukan");
        return ResponseEntity.status(HttpStatus.CREATED).body(kosService.tambahKeluhan(keluhan));
    }

    @PatchMapping("/{idKeluhan}/status")
    public ResponseEntity<?> updateStatus(
            @PathVariable String idKeluhan,
            @RequestBody UpdateStatusRequest request) {
        Keluhan keluhan = kosService.cariKeluhanById(idKeluhan);
        if (keluhan == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Keluhan tidak ditemukan."));
        }
        keluhan.updateStatus(request.statusBaru());
        if (request.penanggungJawab() != null) keluhan.setPenanggungJawab(request.penanggungJawab());
        if (request.jadwalKunjungan() != null) keluhan.setJadwalKunjungan(request.jadwalKunjungan());
        return ResponseEntity.ok(kosService.simpanKeluhan(keluhan));
    }

    @DeleteMapping("/{idKeluhan}")
    public ResponseEntity<?> delete(@PathVariable String idKeluhan) {
        Keluhan keluhan = kosService.cariKeluhanById(idKeluhan);
        if (keluhan == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Keluhan tidak ditemukan."));
        }
        // Repository delete method deliberately kept in service to keep persistence out of the controller.
        kosService.hapusKeluhan(keluhan);
        return ResponseEntity.ok(Map.of("message", "Keluhan berhasil dihapus."));
    }
}
