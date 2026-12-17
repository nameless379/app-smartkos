package com.smartkos.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.smartkos.entity.Fasilitas;
import com.smartkos.entity.Kamar;
import com.smartkos.repository.FasilitasRepository;
import com.smartkos.repository.KamarRepository;

@RestController
@RequestMapping("/api/fasilitas")
public class FasilitasController {
    private final FasilitasRepository fasilitasRepository;
    private final KamarRepository kamarRepository;

    public FasilitasController(FasilitasRepository fasilitasRepository, KamarRepository kamarRepository) {
        this.fasilitasRepository = fasilitasRepository;
        this.kamarRepository = kamarRepository;
    }

    public record FasilitasRequest(String namaBarang, String kondisi, Integer jumlah, String nomorKamar) {}

    @GetMapping
    public List<Fasilitas> getAll() {
        return fasilitasRepository.findAll();
    }

    @GetMapping("/{kode}")
    public ResponseEntity<?> getById(@PathVariable String kode) {
        return fasilitasRepository.findById(kode)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Fasilitas tidak ditemukan.")));
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody FasilitasRequest request) {
        if (request.namaBarang() == null || request.namaBarang().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Nama fasilitas wajib diisi."));
        }
        String code = "FAS-" + java.util.UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        Fasilitas fasilitas = new Fasilitas(code, request.namaBarang().trim(),
                request.kondisi() == null || request.kondisi().isBlank() ? "Baik" : request.kondisi(),
                request.jumlah() == null ? 1 : Math.max(1, request.jumlah()));
        if (request.nomorKamar() != null && !request.nomorKamar().isBlank()) {
            Kamar kamar = kamarRepository.findById(request.nomorKamar()).orElse(null);
            if (kamar == null) return ResponseEntity.badRequest().body(Map.of("error", "Kamar tidak ditemukan."));
            fasilitas.setKamar(kamar);
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(fasilitasRepository.save(fasilitas));
    }

    @PutMapping("/{kode}")
    public ResponseEntity<?> update(@PathVariable String kode, @RequestBody FasilitasRequest request) {
        Fasilitas fasilitas = fasilitasRepository.findById(kode).orElse(null);
        if (fasilitas == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Fasilitas tidak ditemukan."));
        }
        if (request.namaBarang() != null && !request.namaBarang().isBlank()) fasilitas.setNamaBarang(request.namaBarang());
        if (request.kondisi() != null && !request.kondisi().isBlank()) fasilitas.setKondisi(request.kondisi());
        if (request.jumlah() != null && request.jumlah() > 0) fasilitas.setJumlah(request.jumlah());
        if (request.nomorKamar() != null) {
            Kamar kamar = request.nomorKamar().isBlank()
                    ? null : kamarRepository.findById(request.nomorKamar()).orElse(null);
            if (!request.nomorKamar().isBlank() && kamar == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "Kamar tidak ditemukan."));
            }
            fasilitas.setKamar(kamar);
        }
        return ResponseEntity.ok(fasilitasRepository.save(fasilitas));
    }

    @DeleteMapping("/{kode}")
    public ResponseEntity<?> delete(@PathVariable String kode) {
        if (!fasilitasRepository.existsById(kode)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Fasilitas tidak ditemukan."));
        }
        fasilitasRepository.deleteById(kode);
        return ResponseEntity.ok(Map.of("message", "Fasilitas berhasil dihapus."));
    }
}
