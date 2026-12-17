package com.smartkos.controller;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.smartkos.entity.Pengeluaran;
import com.smartkos.entity.PropertiKos;
import com.smartkos.repository.PengeluaranRepository;
import com.smartkos.repository.PropertiKosRepository;

@RestController
@RequestMapping("/api/pengeluaran")
public class PengeluaranController {
    private final PengeluaranRepository pengeluaranRepository;
    private final PropertiKosRepository propertiRepository;

    public PengeluaranController(PengeluaranRepository pengeluaranRepository, PropertiKosRepository propertiRepository) {
        this.pengeluaranRepository = pengeluaranRepository;
        this.propertiRepository = propertiRepository;
    }

    public record PengeluaranRequest(String idProperti, String tanggal, String kategori, String keterangan, Double nominal) {}

    @GetMapping
    public List<Pengeluaran> getAll(@RequestParam(required = false) String idProperti) {
        return idProperti == null || idProperti.isBlank()
                ? pengeluaranRepository.findAllByOrderByTanggalDesc()
                : pengeluaranRepository.findByProperti_IdPropertiOrderByTanggalDesc(idProperti);
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody PengeluaranRequest request) {
        if (request.idProperti() == null || request.kategori() == null || request.keterangan() == null
                || request.nominal() == null || request.nominal() <= 0) {
            return ResponseEntity.badRequest().body(Map.of("error", "Properti, kategori, keterangan, dan nominal wajib diisi."));
        }
        PropertiKos property = propertiRepository.findById(request.idProperti()).orElse(null);
        if (property == null) return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Properti tidak ditemukan."));
        LocalDate date = request.tanggal() == null || request.tanggal().isBlank() ? LocalDate.now() : LocalDate.parse(request.tanggal());
        Pengeluaran expense = new Pengeluaran("OUT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(),
                property, date, request.kategori(), request.keterangan(), request.nominal());
        return ResponseEntity.status(HttpStatus.CREATED).body(pengeluaranRepository.save(expense));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable String id) {
        if (!pengeluaranRepository.existsById(id)) return ResponseEntity.notFound().build();
        pengeluaranRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Pengeluaran dihapus."));
    }
}
