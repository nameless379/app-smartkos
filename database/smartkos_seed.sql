-- SmartKos seed data
-- Jalankan SETELAH backend Spring Boot pertama kali dijalankan
-- dengan spring.jpa.hibernate.ddl-auto=update agar tabel JPA terbentuk.
-- Aman dijalankan ulang: INSERT IGNORE tidak menggandakan primary key.

USE smartkos;
SET FOREIGN_KEY_CHECKS = 0;

INSERT IGNORE INTO users
(id_user, nama, no_hp, username, password, role)
VALUES
('USR-S-001', 'Bapak Hendra', '081234567890', 'admin', '$2a$10$cCnhrCuSS94z52HxCikBGegQ3RK8c//lQGdGu9SLpu17b3jDUJCT6', 'PEMILIK'),
('USR-001', 'Rizky Pratama', '085711223344', 'rizky', '$2a$10$Gwtk8x9YLb6Ft62AQ5dJgOqtpAn1cxqmJbioyy88eIdPq5r9qGS2O', 'PENGHUNI'),
('USR-002', 'Nadia Putri', '082144556677', 'nadia', '$2a$10$tyZ8POko/aHvlmVgFsNzc.jdlqyDkpARj8xTlnc2ErXPDHg1uZWoW', 'PENGHUNI'),
('USR-003', 'Dimas Prasetyo', '081234567890', 'dimas', '$2a$10$Zf1MlT5elFhOhM9YbsGSyOwkqVGATzQVkSlyi6HpPks/4RtlDzJVC', 'PENGHUNI');

INSERT IGNORE INTO pemilik_kos
(id_user, nama_kos, alamat_kos, rekening_tujuan)
VALUES
('USR-S-001', 'Kos Melati Indah', 'Jl. Veteran No. 45, Gresik', 'BRI - 002101009876501');

INSERT IGNORE INTO properti_kos
(id_properti, id_pemilik, nama_properti, alamat_lengkap, kabupaten, jumlah_kamar_rencana, deskripsi, status, image_url, dibuat_pada)
VALUES
('PRP-MELATI-001', 'USR-S-001', 'Kos Melati Indah', 'Jl. Veteran No. 45, Gresik', 'Gresik, Jawa Timur', 6, 'Hunian kos dengan pilihan kamar Reguler dan VIP, fasilitas dasar lengkap, dan akses mudah ke area pusat Gresik.', 'AKTIF', '/images/kos-melati-indah.webp', NOW());

INSERT IGNORE INTO penghuni_kos
(id_user, nik, pekerjaan, kontak_darurat)
VALUES
('USR-001', '3525011205040001', 'Mahasiswa', '081399887766 (Ibu Siti)'),
('USR-002', '3525025508050002', 'Mahasiswa', '081277665544 (Bapak Budi)'),
('USR-003', '3525031506060003', 'Mahasiswa', '081355667788 (Ibu Rina)');

INSERT IGNORE INTO kamar
(nomor_kamar, kapasitas, harga_dasar, status_terisi, tipe_kamar, id_properti)
VALUES
('A-01', 1, 1100000, 1, 'REGULER', 'PRP-MELATI-001'),
('A-02', 1, 1100000, 1, 'REGULER', 'PRP-MELATI-001'),
('B-01', 2, 1100000, 0, 'VIP', 'PRP-MELATI-001'),
('B-02', 2, 1100000, 1, 'VIP', 'PRP-MELATI-001'),
('B-03', 1, 1100000, 0, 'VIP', 'PRP-MELATI-001'),
('B-04', 3, 1100000, 0, 'VIP', 'PRP-MELATI-001');

-- Backfill properti untuk kamar yang mungkin sudah pernah di-seed sebelum relasi properti ditambahkan.
UPDATE kamar SET id_properti = 'PRP-MELATI-001'
WHERE nomor_kamar IN ('A-01', 'A-02', 'B-01', 'B-02', 'B-03', 'B-04')
  AND (id_properti IS NULL OR id_properti = '');

INSERT IGNORE INTO kamar_reguler
(nomor_kamar, biaya_kebersihan, biaya_air, biaya_wifi_reguler)
VALUES
('A-01', 50000, 30000, 20000),
('A-02', 50000, 30000, 20000);

INSERT IGNORE INTO kamar_vip
(nomor_kamar, biaya_listrik_ac, biaya_wifi_prioritas, biaya_air, biaya_laundry)
VALUES
('B-01', 150000, 50000, 30000, 20000),
('B-02', 150000, 50000, 30000, 20000),
('B-03', 150000, 50000, 30000, 20000),
('B-04', 150000, 50000, 30000, 20000);

INSERT IGNORE INTO fasilitas
(kode_fasilitas, nama_barang, kondisi, jumlah, nomor_kamar)
VALUES
('FAS-01', 'Kasur Single Bed', 'Baik', 1, 'A-01'),
('FAS-02', 'Lemari Pakaian 2 Pintu', 'Baik', 1, 'A-01'),
('FAS-03', 'Kipas Angin Dinding', 'Baik', 1, 'A-01'),
('FAS-04', 'Kasur Single Bed', 'Baik', 1, 'A-02'),
('FAS-05', 'Meja Belajar & Kursi', 'Baik', 1, 'A-02'),
('FAS-06', 'Kipas Angin Dinding', 'Baik', 1, 'A-02'),
('FAS-07', 'Springbed Queen Size', 'Baik', 1, 'B-01'),
('FAS-08', 'AC 1/2 PK', 'Baik', 1, 'B-01'),
('FAS-09', 'Water Heater Kamar Mandi Dalam', 'Baik', 1, 'B-01'),
('FAS-10', 'Springbed King Size', 'Baik', 1, 'B-02'),
('FAS-11', 'AC 1 PK', 'Baik', 1, 'B-02'),
('FAS-12', 'Water Heater Kamar Mandi Dalam', 'Baik', 1, 'B-02'),
('FAS-13', 'Springbed Single Premium', 'Baik', 1, 'B-03'),
('FAS-14', 'AC 1/2 PK', 'Baik', 1, 'B-03'),
('FAS-15', 'Water Heater', 'Baik', 1, 'B-03'),
('FAS-16', 'Bunk Bed + Single Bed', 'Baik', 1, 'B-04'),
('FAS-17', 'AC 1.5 PK', 'Baik', 1, 'B-04'),
('FAS-18', 'Kulkas Mini', 'Baik', 1, 'B-04');

INSERT IGNORE INTO kontrak_sewa
(id_kontrak, id_penghuni, nomor_kamar, tanggal_mulai, durasi_bulan, aktif)
VALUES
('KTR-001', 'USR-001', 'A-01', '2026-11-01', 6, 1),
('KTR-002', 'USR-002', 'A-02', '2026-11-15', 12, 1),
('KTR-003', 'USR-003', 'B-02', '2026-12-01', 6, 1);

INSERT IGNORE INTO tagihan
(id_tagihan, id_penghuni, bulan_tagihan, nominal, denda, status_lunas)
VALUES
('TGH-001', 'USR-001', 'November 2026', 1200000, 0, 1),
('TGH-002', 'USR-001', 'Desember 2026', 1200000, 25000, 0),
('TGH-003', 'USR-002', 'November 2026', 1200000, 0, 1),
('TGH-004', 'USR-002', 'Desember 2026', 1200000, 0, 0),
('TGH-005', 'USR-003', 'November 2026', 1900000, 0, 0),
('TGH-006', 'USR-003', 'Desember 2026', 1900000, 0, 0);

INSERT IGNORE INTO keluhan
(id_keluhan, id_pelapor, nomor_kamar, deskripsi, status_perbaikan)
VALUES
('KLH-001', 'USR-001', 'A-01', 'Keran air di kamar mandi luar agak menetes.', 'Menunggu Penanganan');

INSERT IGNORE INTO transaksi_pembayaran
(id_transaksi, id_tagihan, tanggal_bayar, metode_bayar, diskon_diterapkan, jumlah_bayar)
VALUES
('TRX-SEED-001', 'TGH-001', '2026-11-01', 'Transfer', 0, 1200000),
('TRX-SEED-002', 'TGH-003', '2026-11-15', 'Transfer', 0, 1200000);

-- Data contoh pengeluaran untuk demo laporan keuangan.
INSERT IGNORE INTO pengeluaran
(id_pengeluaran, id_properti, tanggal, kategori, keterangan, nominal)
VALUES
('OUT-SEED-001', 'PRP-MELATI-001', '2026-12-03', 'Perawatan', 'Perbaikan keran kamar mandi', 300000),
('OUT-SEED-002', 'PRP-MELATI-001', '2026-12-05', 'Utilitas', 'Tagihan listrik dan air', 850000),
('OUT-SEED-003', 'PRP-MELATI-001', '2026-12-08', 'Kebersihan', 'Perlengkapan dan jasa kebersihan', 400000);

SET FOREIGN_KEY_CHECKS = 1;
