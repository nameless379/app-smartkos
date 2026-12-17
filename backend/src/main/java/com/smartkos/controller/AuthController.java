package com.smartkos.controller;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.smartkos.entity.PemilikKos;
import com.smartkos.entity.PenghuniKos;
import com.smartkos.entity.User;
import com.smartkos.service.KosService;
import com.smartkos.repository.UserRepository;
import com.smartkos.repository.PenghuniKosRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final KosService kosService;
    private final UserRepository userRepository;
    private final PenghuniKosRepository penghuniRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthController(KosService kosService, UserRepository userRepository,
            PenghuniKosRepository penghuniRepository, PasswordEncoder passwordEncoder) {
        this.kosService = kosService;
        this.userRepository = userRepository;
        this.penghuniRepository = penghuniRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public record LoginRequest(String username, String password) {}
    public record RegisterRequest(String nama, String username, String password, String noHp,
            String nik, String pekerjaan, String kontakDarurat) {}

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        User user = kosService.autentikasi(request.username(), request.password());
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Username atau password salah."));
        }
        return ResponseEntity.ok(toUserResponse(user));
    }


    @PostMapping("/register")
    public ResponseEntity<?> registerTenant(@RequestBody RegisterRequest request) {
        if (request.nama() == null || request.nama().isBlank() || request.username() == null
                || request.username().isBlank() || request.password() == null || request.password().length() < 8
                || request.noHp() == null || request.noHp().isBlank() || request.nik() == null
                || !request.nik().matches("\\d{16}")) {
            return ResponseEntity.badRequest().body(Map.of("error", "Lengkapi nama, username, nomor HP, NIK 16 digit, dan password minimal 8 karakter."));
        }
        if (userRepository.findByUsername(request.username().trim()).isPresent())
            return ResponseEntity.badRequest().body(Map.of("error", "Username sudah digunakan."));
        if (penghuniRepository.findByNik(request.nik()).isPresent())
            return ResponseEntity.badRequest().body(Map.of("error", "NIK sudah terdaftar."));
        PenghuniKos tenant = new PenghuniKos(
                "USR-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(),
                request.nama().trim(), request.noHp().trim(), request.username().trim(),
                passwordEncoder.encode(request.password()), request.nik(),
                request.pekerjaan() == null || request.pekerjaan().isBlank() ? "Umum" : request.pekerjaan().trim(),
                request.kontakDarurat() == null || request.kontakDarurat().isBlank() ? request.noHp().trim() : request.kontakDarurat().trim());
        return ResponseEntity.status(HttpStatus.CREATED).body(toUserResponse(userRepository.save(tenant)));
    }

    @GetMapping("/users")
    public List<Map<String, Object>> getAllUsers() {
        return kosService.getListUser().stream().map(this::toUserResponse).toList();
    }

    private Map<String, Object> toUserResponse(User user) {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("idUser", user.getIDUser());
        data.put("nama", user.getNama());
        data.put("noHp", user.getNoHp());
        data.put("username", user.getUsername());
        data.put("role", user.getRole());
        data.put("infoProfil", user.getInfoProfil());

        if (user instanceof PenghuniKos penghuni) {
            data.put("nik", penghuni.getNik());
            data.put("pekerjaan", penghuni.getPekerjaan());
            data.put("kontakDarurat", penghuni.getKontakDarurat());
        } else if (user instanceof PemilikKos pemilik) {
            data.put("namaKos", pemilik.getNamaKos());
            data.put("alamatKos", pemilik.getAlamatKos());
            data.put("rekeningTujuan", pemilik.getRekeningTujuan());
        }
        return data;
    }
}
