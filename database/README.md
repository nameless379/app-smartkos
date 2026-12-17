# Database SmartKos

Data awal SmartKos tersimpan di `smartkos_seed.sql`. Aplikasi tidak lagi menggunakan `DataSeeder.java` untuk mengisi data awal ke memori.

## Urutan instalasi

1. Jalankan MySQL dari Laragon.
2. Buat database:

   ```sql
   CREATE DATABASE smartkos
   CHARACTER SET utf8mb4
   COLLATE utf8mb4_unicode_ci;
   ```

3. Pastikan konfigurasi backend mengarah ke MySQL Laragon.
4. Jalankan backend satu kali agar Hibernate membuat tabel berdasarkan entity JPA.
5. Import `smartkos_seed.sql` ke database `smartkos` melalui phpMyAdmin atau HeidiSQL.
6. Restart backend, lalu jalankan frontend.

Seed menggunakan `INSERT IGNORE`. Untuk mengulang dari nol, hapus database, buat ulang, jalankan backend, kemudian import ulang file seed.

## Isi data contoh

- Pemilik: Bapak Hendra
- Properti: Kos Melati Indah, Jl. Veteran No. 45, Gresik
- Kamar: A-01, A-02 (Reguler), B-01 sampai B-04 (VIP)
- Penghuni: Rizky Pratama, Nadia Putri, Dimas Prasetyo
- Fasilitas kamar, kontrak, tagihan, keluhan, transaksi, dan pengeluaran contoh

## Akun demo

| Role | Username | Password |
|---|---|---|
| Pemilik | `admin` | `admin123` |
| Penghuni | `rizky` | `rizky123` |
| Penghuni | `nadia` | `nadia123` |
| Penghuni | `dimas` | `dimas123` |

Password disimpan menggunakan BCrypt hash.

## Kontak publik

Nomor WhatsApp dan akun Instagram tidak ditentukan di seed. Isi nilainya pada `frontend/src/config/contact.js` setelah kontak resmi disepakati.


## Catatan data dan UI

- Data seed menggunakan properti Kos Melati Indah di Gresik dan kamar Reguler/VIP, bukan nama properti contoh dari PDF desain.
- Foto di `frontend/public/images/` diambil dari file desain sebagai placeholder visual. Ganti dengan foto asli sebelum publikasi.
- Tabel `booking` belum diisi contoh booking agar status kamar, kontrak, dan tagihan tidak tumpang tindih dengan seed kontrak aktif. Booking baru dibuat melalui form penghuni.
