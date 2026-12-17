package com.smartkos.controller;

import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.smartkos.entity.Fasilitas;
import com.smartkos.entity.Kamar;
import com.smartkos.entity.KamarReguler;
import com.smartkos.entity.KamarVIP;
import com.smartkos.service.KosService;
import com.smartkos.entity.PropertiKos;
import com.smartkos.repository.PropertiKosRepository;

@RestController
@RequestMapping("/api/kamar")
public class KamarController {
    private final KosService kosService;
    private final PropertiKosRepository propertiRepository;

    public KamarController(KosService kosService, PropertiKosRepository propertiRepository) {
        this.kosService = kosService;
        this.propertiRepository = propertiRepository;
    }

    public record CreateKamarRequest(String tipe, String nomorKamar, Integer kapasitas, String idProperti) {}
    public record CreateFasilitasRequest(String kodeFasilitas, String namaBarang, String kondisi, Integer jumlah) {}

    @GetMapping
    public List<Kamar> getAllKamar(
            @RequestParam(required = false) String tipe,
            @RequestParam(required = false) String vipKapasitas) {
        return filterKamar(kosService.getListKamar(), tipe, vipKapasitas);
    }


    @GetMapping("/public")
    public List<Kamar> getKamarPublic() {
        return kosService.getListKamar().stream()
                .filter(kamar -> kamar.getProperti() != null
                        && "AKTIF".equalsIgnoreCase(kamar.getProperti().getStatus()))
                .toList();
    }

    @GetMapping("/kosong")
    public List<Kamar> getKamarKosong(
            @RequestParam(required = false) String tipe,
            @RequestParam(required = false) String vipKapasitas) {
        List<Kamar> publishedAvailableRooms = kosService.cariKamarKosong().stream()
                .filter(kamar -> kamar.getProperti() != null
                        && "AKTIF".equalsIgnoreCase(kamar.getProperti().getStatus()))
                .toList();
        return filterKamar(publishedAvailableRooms, tipe, vipKapasitas);
    }

    private List<Kamar> filterKamar(List<Kamar> source, String tipe, String vipKapasitas) {
        boolean hasCapacityFilter = vipKapasitas != null && !vipKapasitas.isBlank();
        Set<String> tokens = hasCapacityFilter
                ? Arrays.stream(vipKapasitas.split(",")).map(String::trim)
                        .filter(value -> !value.isEmpty()).collect(Collectors.toSet())
                : Set.of();

        return source.stream().filter(kamar -> {
            if ("VIP".equalsIgnoreCase(tipe) && !(kamar instanceof KamarVIP)) return false;
            if ("REGULER".equalsIgnoreCase(tipe) && !(kamar instanceof KamarReguler)) return false;
            if (!hasCapacityFilter) return true;
            if (!(kamar instanceof KamarVIP)) return false;

            return tokens.stream().anyMatch(token -> {
                try {
                    return token.endsWith("+")
                            ? kamar.getKapasitas() >= Integer.parseInt(token.substring(0, token.length() - 1))
                            : kamar.getKapasitas() == Integer.parseInt(token);
                } catch (NumberFormatException ex) {
                    return false;
                }
            });
        }).toList();
    }

    @GetMapping("/{nomorKamar}")
    public ResponseEntity<?> getKamarByNomor(@PathVariable String nomorKamar) {
        Kamar kamar = kosService.cariKamarByNomor(nomorKamar);
        return kamar == null
                ? ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Kamar tidak ditemukan."))
                : ResponseEntity.ok(kamar);
    }

    @PostMapping
    public ResponseEntity<?> tambahKamar(@RequestBody CreateKamarRequest request) {
        if (request.nomorKamar() == null || request.nomorKamar().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Nomor kamar wajib diisi."));
        }
        if (kosService.cariKamarByNomor(request.nomorKamar()) != null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Nomor kamar sudah terdaftar."));
        }

        boolean vip = "VIP".equalsIgnoreCase(request.tipe());
        int kapasitas = vip && request.kapasitas() != null ? Math.max(request.kapasitas(), 1) : 1;
        Kamar kamar = vip
                ? new KamarVIP(request.nomorKamar().trim(), kapasitas)
                : new KamarReguler(request.nomorKamar().trim(), false);
        if (request.idProperti() != null && !request.idProperti().isBlank()) {
            PropertiKos property = propertiRepository.findById(request.idProperti()).orElse(null);
            if (property == null) return ResponseEntity.badRequest().body(Map.of("error", "Properti tidak ditemukan."));
            kamar.setProperti(property);
        }

        return ResponseEntity.status(HttpStatus.CREATED).body(kosService.tambahKamar(kamar));
    }

    @PostMapping("/{nomorKamar}/fasilitas")
    public ResponseEntity<?> tambahFasilitas(
            @PathVariable String nomorKamar,
            @RequestBody CreateFasilitasRequest request) {
        Kamar kamar = kosService.cariKamarByNomor(nomorKamar);
        if (kamar == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Kamar tidak ditemukan."));
        }
        if (request.namaBarang() == null || request.namaBarang().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Nama barang wajib diisi."));
        }

        String code = request.kodeFasilitas() == null || request.kodeFasilitas().isBlank()
                ? "FAS-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase()
                : request.kodeFasilitas().trim();
        Fasilitas fasilitas = new Fasilitas(
                code,
                request.namaBarang().trim(),
                request.kondisi() == null || request.kondisi().isBlank() ? "Baik" : request.kondisi(),
                request.jumlah() == null ? 1 : Math.max(request.jumlah(), 1));
        kamar.tambahFasilitas(fasilitas);
        return ResponseEntity.ok(kosService.tambahKamar(kamar));
    }
}
