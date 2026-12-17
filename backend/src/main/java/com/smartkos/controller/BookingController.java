package com.smartkos.controller;

import java.time.LocalDate;
import java.time.format.TextStyle;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import com.smartkos.entity.Booking;
import com.smartkos.entity.Kamar;
import com.smartkos.entity.KontrakSewa;
import com.smartkos.entity.PenghuniKos;
import com.smartkos.entity.Tagihan;
import com.smartkos.repository.BookingRepository;
import com.smartkos.repository.KamarRepository;
import com.smartkos.repository.KontrakSewaRepository;
import com.smartkos.repository.PenghuniKosRepository;
import com.smartkos.repository.TagihanRepository;

@RestController
@RequestMapping("/api/booking")
public class BookingController {
    private final BookingRepository bookingRepository;
    private final PenghuniKosRepository penghuniRepository;
    private final KamarRepository kamarRepository;
    private final KontrakSewaRepository kontrakRepository;
    private final TagihanRepository tagihanRepository;

    public BookingController(BookingRepository bookingRepository, PenghuniKosRepository penghuniRepository,
            KamarRepository kamarRepository, KontrakSewaRepository kontrakRepository,
            TagihanRepository tagihanRepository) {
        this.bookingRepository = bookingRepository;
        this.penghuniRepository = penghuniRepository;
        this.kamarRepository = kamarRepository;
        this.kontrakRepository = kontrakRepository;
        this.tagihanRepository = tagihanRepository;
    }

    public record BookingRequest(String nikPenghuni, String nomorKamar, String tanggalMasuk,
            Integer durasiBulan, String catatan) {}

    @GetMapping
    public List<Booking> getAll() { return bookingRepository.findAllByOrderByTanggalPengajuanDesc(); }

    @GetMapping("/penghuni/{nik}")
    public List<Booking> getTenantBookings(@PathVariable String nik) {
        return bookingRepository.findByPenghuni_NikOrderByTanggalPengajuanDesc(nik);
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody BookingRequest request) {
        if (request.nikPenghuni() == null || request.nomorKamar() == null || request.tanggalMasuk() == null
                || request.durasiBulan() == null || request.durasiBulan() < 1) {
            return ResponseEntity.badRequest().body(Map.of("error", "Penghuni, kamar, tanggal masuk, dan durasi wajib diisi."));
        }
        PenghuniKos tenant = penghuniRepository.findByNik(request.nikPenghuni()).orElse(null);
        Kamar room = kamarRepository.findById(request.nomorKamar()).orElse(null);
        if (tenant == null || room == null) return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("error", "Data penghuni atau kamar tidak ditemukan."));
        if (room.isStatusTerisi()) return ResponseEntity.badRequest().body(Map.of("error", "Kamar sudah terisi atau dipesan."));
        if (room.getProperti() == null || !"AKTIF".equalsIgnoreCase(room.getProperti().getStatus()))
            return ResponseEntity.badRequest().body(Map.of("error", "Properti belum dipublikasikan dan belum menerima booking."));
        if (!bookingRepository.findByKamar_NomorKamarAndStatusIgnoreCase(room.getNomorKamar(), "MENUNGGU").isEmpty())
            return ResponseEntity.badRequest().body(Map.of("error", "Kamar sudah memiliki pengajuan booking yang menunggu."));
        LocalDate entry;
        try { entry = LocalDate.parse(request.tanggalMasuk()); }
        catch (Exception e) { return ResponseEntity.badRequest().body(Map.of("error", "Format tanggal masuk tidak valid.")); }
        Booking booking = new Booking("BKG-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(),
                tenant, room, entry, request.durasiBulan(), request.catatan());
        return ResponseEntity.status(HttpStatus.CREATED).body(bookingRepository.save(booking));
    }

    @PatchMapping("/{idBooking}/approve")
    @Transactional
    public ResponseEntity<?> approve(@PathVariable String idBooking) {
        Booking booking = bookingRepository.findById(idBooking).orElse(null);
        if (booking == null) return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Booking tidak ditemukan."));
        if (!"MENUNGGU".equalsIgnoreCase(booking.getStatus())) return ResponseEntity.badRequest().body(Map.of("error", "Booking sudah diproses."));
        Kamar room = kamarRepository.findById(booking.getNomorKamar()).orElse(null);
        if (room == null || room.isStatusTerisi()) return ResponseEntity.badRequest().body(Map.of("error", "Kamar tidak lagi tersedia."));
        room.setStatusTerisi(true);
        kamarRepository.save(room);
        String contractId = "KTR-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        KontrakSewa contract = kontrakRepository.save(new KontrakSewa(contractId, booking.getPenghuni(), room,
                booking.getTanggalMasuk().toString(), booking.getDurasiBulan(), true));
        String month = booking.getTanggalMasuk().getMonth().getDisplayName(TextStyle.FULL, Locale.forLanguageTag("id-ID"))
                + " " + booking.getTanggalMasuk().getYear();
        Tagihan bill = tagihanRepository.save(new Tagihan("TGH-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(),
                booking.getPenghuni(), month, room.hitungTotalHargaSewa(), 0, false));
        booking.setStatus("DISETUJUI");
        bookingRepository.save(booking);
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("booking", booking);
        result.put("kontrak", contract);
        result.put("tagihan", bill);
        return ResponseEntity.ok(result);
    }

    @PatchMapping("/{idBooking}/reject")
    public ResponseEntity<?> reject(@PathVariable String idBooking) {
        Booking booking = bookingRepository.findById(idBooking).orElse(null);
        if (booking == null) return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Booking tidak ditemukan."));
        if (!"MENUNGGU".equalsIgnoreCase(booking.getStatus())) return ResponseEntity.badRequest().body(Map.of("error", "Booking sudah diproses."));
        booking.setStatus("DITOLAK");
        return ResponseEntity.ok(bookingRepository.save(booking));
    }
}
