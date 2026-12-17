package com.smartkos.service;

import java.util.List;
import java.util.Optional;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.smartkos.entity.*;
import com.smartkos.repository.*;

@Service
public class KosService {
    private final UserRepository userRepository;
    private final PenghuniKosRepository penghuniRepository;
    private final PemilikKosRepository pemilikRepository;
    private final KamarRepository kamarRepository;
    private final KontrakSewaRepository kontrakRepository;
    private final TagihanRepository tagihanRepository;
    private final KeluhanRepository keluhanRepository;
    private final TransaksiPembayaranRepository transaksiRepository;
    private final PasswordEncoder passwordEncoder;

    public KosService(
            UserRepository userRepository,
            PenghuniKosRepository penghuniRepository,
            PemilikKosRepository pemilikRepository,
            KamarRepository kamarRepository,
            KontrakSewaRepository kontrakRepository,
            TagihanRepository tagihanRepository,
            KeluhanRepository keluhanRepository,
            TransaksiPembayaranRepository transaksiRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.penghuniRepository = penghuniRepository;
        this.pemilikRepository = pemilikRepository;
        this.kamarRepository = kamarRepository;
        this.kontrakRepository = kontrakRepository;
        this.tagihanRepository = tagihanRepository;
        this.keluhanRepository = keluhanRepository;
        this.transaksiRepository = transaksiRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<User> getListUser() {
        return userRepository.findAll();
    }

    public User autentikasi(String username, String password) {
        if (username == null || password == null) return null;
        return userRepository.findByUsername(username.trim())
                .filter(user -> passwordEncoder.matches(password, user.getPassword()))
                .orElse(null);
    }

    public void tambahUser(User user) {
        if (user != null) userRepository.save(user);
    }

    public List<Kamar> getListKamar() {
        return kamarRepository.findAll();
    }

    public List<Kamar> cariKamarKosong() {
        return kamarRepository.findByStatusTerisiFalse();
    }

    public Kamar cariKamarByNomor(String nomorKamar) {
        return kamarRepository.findById(nomorKamar).orElse(null);
    }

    public Kamar tambahKamar(Kamar kamar) {
        return kamarRepository.save(kamar);
    }

    public List<KontrakSewa> getListKontrak() {
        return kontrakRepository.findAll();
    }

    public KontrakSewa cariKontrakById(String id) {
        return kontrakRepository.findById(id).orElse(null);
    }

    @Transactional
    public KontrakSewa buatKontrakBaru(String idKontrak, PenghuniKos penghuni,
            Kamar kamar, String tanggalMulai, int durasiBulan) {
        if (penghuni == null || kamar == null || kamar.isStatusTerisi()) return null;

        kamar.setStatusTerisi(true);
        kamarRepository.save(kamar);

        KontrakSewa kontrak = new KontrakSewa(
                idKontrak, penghuni, kamar, tanggalMulai, durasiBulan, true);
        return kontrakRepository.save(kontrak);
    }

    public void simpanKontrak(KontrakSewa kontrak) {
        kontrakRepository.save(kontrak);
    }

    public List<Tagihan> getListTagihan() {
        return tagihanRepository.findAll();
    }

    public List<Tagihan> cariTagihanByNik(String nik) {
        return tagihanRepository.findByPenghuni_Nik(nik);
    }

    public List<Tagihan> cariTagihanBelumLunasByNik(String nik) {
        return tagihanRepository.findByStatusLunasFalseAndPenghuni_Nik(nik);
    }

    public Tagihan cariTagihanById(String id) {
        return tagihanRepository.findById(id).orElse(null);
    }

    public Tagihan tambahTagihan(Tagihan tagihan) {
        return tagihanRepository.save(tagihan);
    }

    public Tagihan simpanTagihan(Tagihan tagihan) {
        return tagihanRepository.save(tagihan);
    }

    public List<Keluhan> getListKeluhan() {
        return keluhanRepository.findAll();
    }

    public Keluhan cariKeluhanById(String id) {
        return keluhanRepository.findById(id).orElse(null);
    }

    public Keluhan tambahKeluhan(Keluhan keluhan) {
        return keluhanRepository.save(keluhan);
    }

    public Keluhan simpanKeluhan(Keluhan keluhan) {
        return keluhanRepository.save(keluhan);
    }

    public void hapusKeluhan(Keluhan keluhan) {
        keluhanRepository.delete(keluhan);
    }

    public List<TransaksiPembayaran> getListTransaksi() {
        return transaksiRepository.findAll();
    }

    public List<TransaksiPembayaran> getTransaksiPenghuni(String nik) {
        return transaksiRepository.findByTagihan_Penghuni_NikOrderByTanggalBayarDesc(nik);
    }

    public TransaksiPembayaran cariTransaksiById(String id) {
        return transaksiRepository.findById(id).orElse(null);
    }

    public TransaksiPembayaran tambahTransaksi(TransaksiPembayaran transaksi) {
        return transaksiRepository.save(transaksi);
    }

    public PenghuniKos cariPenghuniByNik(String nik) {
        return penghuniRepository.findByNik(nik).orElse(null);
    }

    public PemilikKos getPemilikKos() {
        return pemilikRepository.findAll().stream().findFirst().orElse(null);
    }

    public Optional<PenghuniKos> getPenghuni(String id) {
        return penghuniRepository.findById(id);
    }
}
