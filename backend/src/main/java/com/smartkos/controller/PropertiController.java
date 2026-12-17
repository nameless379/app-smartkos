package com.smartkos.controller;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;

import com.smartkos.entity.Kamar;
import com.smartkos.entity.PemilikKos;
import com.smartkos.entity.PropertiKos;
import com.smartkos.repository.KamarRepository;
import com.smartkos.repository.PemilikKosRepository;
import com.smartkos.repository.PropertiKosRepository;

@RestController
@RequestMapping("/api/properti")
public class PropertiController {
    private final PropertiKosRepository propertiRepository;
    private final PemilikKosRepository pemilikRepository;
    private final KamarRepository kamarRepository;

    public PropertiController(PropertiKosRepository propertiRepository,
            PemilikKosRepository pemilikRepository, KamarRepository kamarRepository) {
        this.propertiRepository = propertiRepository;
        this.pemilikRepository = pemilikRepository;
        this.kamarRepository = kamarRepository;
    }

    @GetMapping("/public")
    public List<Map<String, Object>> getPublicProperties() {
        return propertiRepository.findByStatusIgnoreCaseOrderByDibuatPadaDesc("AKTIF")
                .stream().map(this::toPropertySummary).toList();
    }

    @GetMapping("/pemilik/{idUser}")
    public List<Map<String, Object>> getOwnerProperties(@PathVariable String idUser) {
        return propertiRepository.findByPemilik_IdUserOrderByDibuatPadaDesc(idUser)
                .stream().map(this::toPropertySummary).toList();
    }

    @GetMapping("/{idProperti}")
    public ResponseEntity<?> getById(@PathVariable String idProperti) {
        return propertiRepository.findById(idProperti)
                .<ResponseEntity<?>>map(p -> ResponseEntity.ok(toPropertySummary(p)))
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Properti tidak ditemukan.")));
    }

    public record PropertiRequest(String idPemilik, String namaProperti, String alamatLengkap,
            String kabupaten, Integer jumlahKamarRencana, String deskripsi, String imageUrl) {}

    @PostMapping
    public ResponseEntity<?> createDraft(@RequestBody PropertiRequest request) {
        if (request.idPemilik() == null || request.namaProperti() == null || request.namaProperti().isBlank()
                || request.alamatLengkap() == null || request.alamatLengkap().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Pemilik, nama, dan alamat properti wajib diisi."));
        }
        PemilikKos owner = pemilikRepository.findById(request.idPemilik()).orElse(null);
        if (owner == null) return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("error", "Akun pemilik tidak ditemukan."));
        String id = "PRP-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        PropertiKos property = new PropertiKos(id, owner, request.namaProperti().trim(),
                request.alamatLengkap().trim(), request.kabupaten() == null ? "Gresik" : request.kabupaten().trim(),
                request.jumlahKamarRencana() == null ? 0 : Math.max(0, request.jumlahKamarRencana()),
                request.deskripsi(), "DRAFT", request.imageUrl());
        return ResponseEntity.status(HttpStatus.CREATED).body(toPropertySummary(propertiRepository.save(property)));
    }

    @PatchMapping("/{idProperti}/publish")
    @Transactional
    public ResponseEntity<?> publish(@PathVariable String idProperti) {
        PropertiKos property = propertiRepository.findById(idProperti).orElse(null);
        if (property == null) return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("error", "Properti tidak ditemukan."));
        List<Kamar> rooms = kamarRepository.findAll().stream()
                .filter(room -> idProperti.equals(room.getIdProperti())).toList();
        if (rooms.isEmpty()) return ResponseEntity.badRequest()
                .body(Map.of("error", "Tambahkan minimal satu kamar sebelum menerbitkan properti."));
        property.setStatus("AKTIF");
        return ResponseEntity.ok(toPropertySummary(propertiRepository.save(property)));
    }

    @PutMapping("/{idProperti}")
    public ResponseEntity<?> update(@PathVariable String idProperti, @RequestBody PropertiRequest request) {
        PropertiKos property = propertiRepository.findById(idProperti).orElse(null);
        if (property == null) return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("error", "Properti tidak ditemukan."));
        if (request.namaProperti() != null && !request.namaProperti().isBlank()) property.setNamaProperti(request.namaProperti().trim());
        if (request.alamatLengkap() != null && !request.alamatLengkap().isBlank()) property.setAlamatLengkap(request.alamatLengkap().trim());
        if (request.kabupaten() != null) property.setKabupaten(request.kabupaten().trim());
        if (request.jumlahKamarRencana() != null) property.setJumlahKamarRencana(Math.max(0, request.jumlahKamarRencana()));
        if (request.deskripsi() != null) property.setDeskripsi(request.deskripsi());
        if (request.imageUrl() != null) property.setImageUrl(request.imageUrl());
        return ResponseEntity.ok(toPropertySummary(propertiRepository.save(property)));
    }

    private Map<String, Object> toPropertySummary(PropertiKos property) {
        List<Kamar> rooms = kamarRepository.findAll().stream()
                .filter(room -> property.getIdProperti().equals(room.getIdProperti())).toList();
        List<Map<String, Object>> roomData = rooms.stream().map(room -> {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("nomorKamar", room.getNomorKamar());
            item.put("tipeKamar", room.getTipeKamar());
            item.put("kapasitas", room.getKapasitas());
            item.put("hargaDasar", room.getHargaDasar());
            item.put("hargaBulanan", room.hitungTotalHargaSewa());
            item.put("statusTerisi", room.isStatusTerisi());
            item.put("daftarFasilitas", room.getDaftarFasilitas());
            return item;
        }).toList();
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("idProperti", property.getIdProperti());
        data.put("namaProperti", property.getNamaProperti());
        data.put("alamatLengkap", property.getAlamatLengkap());
        data.put("kabupaten", property.getKabupaten());
        data.put("jumlahKamarRencana", property.getJumlahKamarRencana());
        data.put("deskripsi", property.getDeskripsi());
        data.put("status", property.getStatus());
        data.put("imageUrl", property.getImageUrl());
        data.put("jumlahKamar", rooms.size());
        data.put("jumlahTerisi", rooms.stream().filter(Kamar::isStatusTerisi).count());
        data.put("jumlahTersedia", rooms.stream().filter(room -> !room.isStatusTerisi()).count());
        data.put("daftarKamar", roomData);
        return data;
    }
}
