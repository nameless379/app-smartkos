package com.smartkos.controller;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import com.smartkos.entity.Kamar;
import com.smartkos.entity.KontrakSewa;
import com.smartkos.entity.PenghuniKos;
import com.smartkos.entity.Tagihan;
import com.smartkos.service.KosService;

@RestController
@RequestMapping("/api/kontrak")
public class KontrakSewaController {
    private final KosService kosService;

    public KontrakSewaController(KosService kosService) {
        this.kosService = kosService;
    }

    public record CreateKontrakRequest(
            String nikPenghuni, String nomorKamar, String tanggalMulai,
            int durasiBulan, String bulanTagihan) {}

    @GetMapping
    public List<KontrakSewa> getAllKontrak() {
        return kosService.getListKontrak();
    }

    @GetMapping("/{idKontrak}")
    public ResponseEntity<?> getById(@PathVariable String idKontrak) {
        KontrakSewa kontrak = kosService.cariKontrakById(idKontrak);
        return kontrak == null
                ? ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Kontrak tidak ditemukan."))
                : ResponseEntity.ok(kontrak);
    }

    @GetMapping("/penghuni/{nik}/kamar-aktif")
    public List<Kamar> getKamarAktifPenghuni(@PathVariable String nik) {
        return kosService.getListKontrak().stream()
                .filter(k -> k.isAktif() && k.getPenghuni() != null
                        && nik.equals(k.getPenghuni().getNik()) && k.getKamar() != null)
                .map(KontrakSewa::getKamar)
                .distinct()
                .toList();
    }

    @PostMapping
    @Transactional
    public ResponseEntity<?> buatKontrak(@RequestBody CreateKontrakRequest request) {
        if (request.durasiBulan() <= 0) {
            return ResponseEntity.badRequest().body(Map.of("error", "Durasi sewa harus lebih dari 0 bulan."));
        }

        PenghuniKos penghuni = kosService.cariPenghuniByNik(request.nikPenghuni());
        if (penghuni == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Penghuni tidak ditemukan."));
        }

        Kamar kamar = kosService.cariKamarByNomor(request.nomorKamar());
        if (kamar == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Kamar tidak ditemukan."));
        }

        String date = request.tanggalMulai() == null || request.tanggalMulai().isBlank()
                ? LocalDate.now().toString() : request.tanggalMulai();
        String contractId = "KTR-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        KontrakSewa kontrak = kosService.buatKontrakBaru(
                contractId, penghuni, kamar, date, request.durasiBulan());

        if (kontrak == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Kamar sudah terisi."));
        }

        String month = request.bulanTagihan() == null || request.bulanTagihan().isBlank()
                ? LocalDate.now().getMonth().name() + " " + LocalDate.now().getYear()
                : request.bulanTagihan();

        Tagihan tagihan = new Tagihan(
                "TGH-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(),
                penghuni, month, kamar.hitungTotalHargaSewa(), 0.0, false);
        kosService.tambahTagihan(tagihan);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("kontrak", kontrak);
        response.put("tagihan", tagihan);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PatchMapping("/{idKontrak}/akhiri")
    @Transactional
    public ResponseEntity<?> akhiriKontrak(@PathVariable String idKontrak) {
        KontrakSewa kontrak = kosService.cariKontrakById(idKontrak);
        if (kontrak == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Kontrak tidak ditemukan."));
        }
        kontrak.akhiriKontrak();
        if (kontrak.getKamar() != null) {
            kontrak.getKamar().setStatusTerisi(false);
            kosService.tambahKamar(kontrak.getKamar());
        }
        kosService.simpanKontrak(kontrak);
        return ResponseEntity.ok(kontrak);
    }

    @DeleteMapping("/{idKontrak}")
    @Transactional
    public ResponseEntity<?> hapusKontrak(@PathVariable String idKontrak) {
        KontrakSewa kontrak = kosService.cariKontrakById(idKontrak);
        if (kontrak == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Kontrak tidak ditemukan."));
        }
        if (kontrak.isAktif() && kontrak.getKamar() != null) {
            kontrak.getKamar().setStatusTerisi(false);
            kosService.tambahKamar(kontrak.getKamar());
        }
        // Deletion is exposed only for administrative cleanup; keep normal contract history by ending it.
        kontrak.akhiriKontrak();
        kosService.simpanKontrak(kontrak);
        return ResponseEntity.ok(Map.of("message", "Kontrak diakhiri; riwayat tetap disimpan."));
    }
}
