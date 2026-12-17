package com.smartkos.controller;

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeFormatterBuilder;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.smartkos.entity.Pengeluaran;
import com.smartkos.entity.Tagihan;
import com.smartkos.entity.KontrakSewa;
import com.smartkos.entity.TransaksiPembayaran;
import com.smartkos.repository.KamarRepository;
import com.smartkos.repository.KontrakSewaRepository;
import com.smartkos.repository.PengeluaranRepository;
import com.smartkos.repository.TagihanRepository;
import com.smartkos.repository.TransaksiPembayaranRepository;

@RestController
@RequestMapping("/api/laporan")
public class LaporanController {
    private static final Locale ID = Locale.forLanguageTag("id-ID");
    private static final DateTimeFormatter PERIOD_FORMAT = new DateTimeFormatterBuilder()
            .parseCaseInsensitive().appendPattern("MMMM yyyy").toFormatter(ID);

    private final KamarRepository kamarRepository;
    private final KontrakSewaRepository kontrakRepository;
    private final TagihanRepository tagihanRepository;
    private final TransaksiPembayaranRepository transaksiRepository;
    private final PengeluaranRepository pengeluaranRepository;

    public LaporanController(KamarRepository kamarRepository, KontrakSewaRepository kontrakRepository,
            TagihanRepository tagihanRepository, TransaksiPembayaranRepository transaksiRepository,
            PengeluaranRepository pengeluaranRepository) {
        this.kamarRepository = kamarRepository;
        this.kontrakRepository = kontrakRepository;
        this.tagihanRepository = tagihanRepository;
        this.transaksiRepository = transaksiRepository;
        this.pengeluaranRepository = pengeluaranRepository;
    }

    @GetMapping
    public Map<String, Object> getLaporan(
            @RequestParam(defaultValue = "Desember 2026") String periode,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String idProperti) {
        YearMonth selected = parsePeriod(periode);
        List<KontrakSewa> contracts = kontrakRepository.findAll();
        List<TransaksiPembayaran> transactions = transaksiRepository.findAll();
        List<Tagihan> bills = tagihanRepository.findAll();
        List<com.smartkos.entity.Kamar> rooms = kamarRepository.findAll();
        List<Pengeluaran> expenses = idProperti == null || idProperti.isBlank()
                ? pengeluaranRepository.findAllByOrderByTanggalDesc()
                : pengeluaranRepository.findByProperti_IdPropertiOrderByTanggalDesc(idProperti);

        if (idProperti != null && !idProperti.isBlank()) {
            Set<String> tenantNiks = contracts.stream()
                    .filter(contract -> contract.getKamar() != null
                            && idProperti.equals(contract.getKamar().getIdProperti())
                            && contract.getPenghuni() != null)
                    .map(contract -> contract.getPenghuni().getNik())
                    .collect(Collectors.toSet());
            transactions = transactions.stream()
                    .filter(transaction -> transaction.getTagihan() != null
                            && transaction.getTagihan().getPenghuni() != null
                            && tenantNiks.contains(transaction.getTagihan().getPenghuni().getNik()))
                    .toList();
            bills = bills.stream()
                    .filter(bill -> bill.getPenghuni() != null && tenantNiks.contains(bill.getPenghuni().getNik()))
                    .toList();
            rooms = rooms.stream().filter(room -> idProperti.equals(room.getIdProperti())).toList();
        }

        double income = transactions.stream().filter(t -> inMonth(t.getTanggalBayar(), selected))
                .mapToDouble(TransaksiPembayaran::getJumlahBayar).sum();
        double expenseTotal = expenses.stream().filter(e -> YearMonth.from(e.getTanggal()).equals(selected))
                .mapToDouble(Pengeluaran::getNominal).sum();
        double outstanding = bills.stream().filter(b -> !b.isStatusLunas())
                .mapToDouble(Tagihan::getTotalTagihan).sum();
        long occupied = rooms.stream().filter(k -> k.isStatusTerisi()).count();
        long totalRooms = rooms.size();

        List<Map<String, Object>> trend = new ArrayList<>();
        for (int i = 5; i >= 0; i--) {
            YearMonth month = selected.minusMonths(i);
            double total = transactions.stream().filter(t -> inMonth(t.getTanggalBayar(), month))
                    .mapToDouble(TransaksiPembayaran::getJumlahBayar).sum();
            trend.add(Map.of("bulan", month.getMonth().getDisplayName(java.time.format.TextStyle.SHORT, ID),
                    "periode", month.format(DateTimeFormatter.ofPattern("yyyy-MM")), "total", total));
        }

        List<Map<String, Object>> expenseRows = expenses.stream()
                .filter(e -> YearMonth.from(e.getTanggal()).equals(selected))
                .map(e -> Map.<String, Object>of("idPengeluaran", e.getIdPengeluaran(),
                        "tanggal", e.getTanggal().toString(), "kategori", e.getKategori(),
                        "keterangan", e.getKeterangan(), "nominal", e.getNominal()))
                .toList();
        List<Map<String, Object>> transactionRows = new ArrayList<>();
        transactions.stream()
                .filter(t -> inMonth(t.getTanggalBayar(), selected))
                .forEach(t -> transactionRows.add(Map.of(
                        "idTransaksi", t.getIdTransaksi(),
                        "tanggal", t.getTanggalBayar(),
                        "keterangan", "Pembayaran " + (t.getTagihan() == null ? "tagihan" : t.getTagihan().getBulanTagihan()),
                        "jenis", "Pemasukan",
                        "nominal", t.getJumlahBayar())));
        expenses.stream()
                .filter(e -> e.getTanggal() != null && YearMonth.from(e.getTanggal()).equals(selected))
                .forEach(e -> transactionRows.add(Map.of(
                        "idPengeluaran", e.getIdPengeluaran(),
                        "tanggal", e.getTanggal().toString(),
                        "keterangan", e.getKeterangan(),
                        "jenis", "Pengeluaran",
                        "nominal", e.getNominal())));
        transactionRows.sort((a, b) -> String.valueOf(b.get("tanggal")).compareTo(String.valueOf(a.get("tanggal"))));
        if (transactionRows.size() > 10) {
                        transactionRows.subList(10, transactionRows.size()).clear();
        }

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("periodeBulan", periode);
        response.put("jumlahKamarTerisi", occupied);
        response.put("totalKamar", totalRooms);
        response.put("okupansiPersen", totalRooms == 0 ? 0 : Math.round((occupied * 100.0) / totalRooms));
        response.put("totalPemasukan", income);
        response.put("totalPengeluaran", expenseTotal);
        response.put("kasBersih", income - expenseTotal);
        response.put("totalTunggakan", outstanding);
        response.put("jumlahTagihanBelumLunas", bills.stream().filter(b -> !b.isStatusLunas()).count());
        response.put("trenPendapatan", trend);
        response.put("pengeluaran", expenseRows);
        response.put("transaksiTerbaru", transactionRows);
        response.put("ringkasan", "Pemasukan " + periode + ": Rp" + Math.round(income)
                + ". Pengeluaran: Rp" + Math.round(expenseTotal) + ". Tunggakan: Rp" + Math.round(outstanding) + ".");
        response.put("detail", "Data laporan dihitung dari transaksi dan pengeluaran yang tersimpan di database.");
        response.put("filterStatus", status == null ? "" : status);
        return response;
    }

    private YearMonth parsePeriod(String value) {
        try { return YearMonth.parse(value, PERIOD_FORMAT); }
        catch (Exception ignored) { return YearMonth.now(); }
    }

    private boolean inMonth(String value, YearMonth month) {
        try { return value != null && YearMonth.from(LocalDate.parse(value)).equals(month); }
        catch (Exception ignored) { return false; }
    }
}
