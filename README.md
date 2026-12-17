# SmartKos — Aplikasi Manajemen Kos

SmartKos adalah aplikasi web untuk mengelola hunian kos. Proyek ini menggunakan React + Vite untuk frontend, Java Spring Boot untuk backend REST API, dan MySQL sebagai database (dijalankan secara lokal melalui Laragon).

## Penyesuaian terhadap desain UI

Tampilan mengikuti arah visual dari `Smartkos-Design.pdf`: warna navy/muted blue, latar off-white dan sky, kartu dengan border tipis, navbar publik, dashboard dengan sidebar per peran, kartu kamar, formulir booking, perawatan, laporan keuangan, dan halaman invoice khusus.

Data contoh pada PDF (Sleman, Nara Living, Studio/Deluxe/Standard) tidak dipakai sebagai data aplikasi karena berbeda dari isi proyek SmartKos. UI menggunakan data proyek/seed yang sesuai:

- Properti: **Kos Melati Indah**
- Lokasi: **Jl. Veteran No. 45, Gresik, Jawa Timur**
- Tipe kamar: **Reguler** dan **VIP**
- Nomor kamar: A-01, A-02, B-01, B-02, B-03, dan B-04

Foto dari desain PDF disimpan ulang menggunakan nama file yang sesuai dengan konteks SmartKos di `frontend/public/images/`. Foto tersebut adalah **aset placeholder dari dokumen desain**, bukan dokumentasi foto aktual Kos Melati Indah. Beberapa detail visual di dalam foto masih dapat mengandung tulisan atau suasana lokasi asal desain. Gambar boleh dipakai untuk pengujian UI, tetapi ganti dengan foto asli properti sebelum aplikasi dipublikasikan.

## Struktur proyek

```text
SmartKos/
├── backend/                 # Spring Boot, JPA, REST API
├── frontend/                # React + Vite
│   ├── public/images/       # Foto kos dan kamar
│   └── src/
│       ├── api/             # Pemanggilan REST API
│       ├── components/      # Public, auth, tenant, owner, invoice
│       ├── config/          # Kontak publik yang dapat diisi
│       └── utils/
├── database/
│   └── smartkos_seed.sql   # Data awal MySQL
└── docs/
```

## Prasyarat

- JDK 21 atau lebih baru (proyek dikompilasi dengan target Java 21)
- Node.js 22.12 atau lebih baru; FNM dapat dipakai untuk mengelola versi Node
- Laragon dengan MySQL 8.x
- VS Code
- Maven Wrapper (`mvnw.cmd` beserta `.mvn/wrapper`) atau Maven terpasang secara global

> Catatan Maven Wrapper: ZIP sumber ini tidak menyertakan `mvnw.cmd` dan `.mvn/wrapper`. Jika kamu memiliki wrapper dari proyek Spring Initializr sebelumnya, salin `mvnw.cmd` dan folder `.mvn` ke `backend/`. Alternatifnya, instal Maven lalu jalankan dengan perintah `mvn`.

## 1. Siapkan MySQL melalui Laragon

1. Buka Laragon dan klik **Start All** (MySQL harus Running; Apache tidak diperlukan untuk stack ini).
2. Jika XAMPP masih berjalan, hentikan MySQL XAMPP agar tidak berebut port 3306.
3. Buka phpMyAdmin atau HeidiSQL.
4. Buat database:

   ```sql
   CREATE DATABASE smartkos
   CHARACTER SET utf8mb4
   COLLATE utf8mb4_unicode_ci;
   ```

5. Periksa `backend/src/main/resources/application.properties`. Default koneksi:
   - URL: `jdbc:mysql://localhost:3306/smartkos`
   - Username: `root`
   - Password: kosong

   Jika Laragon kamu memakai password atau port berbeda, sesuaikan `spring.datasource.*` atau environment variables `DB_URL`, `DB_USERNAME`, dan `DB_PASSWORD`.

## 2. Jalankan backend

Buka terminal pertama:

```powershell
cd D:\SmartKos\backend
```

Dengan Maven Wrapper:

```powershell
.\mvnw.cmd spring-boot:run
```

Atau Maven global:

```powershell
mvn spring-boot:run
```

Biarkan terminal tetap berjalan. Backend menggunakan `http://localhost:8080`.

Tes endpoint:

- `http://localhost:8080/api/health`
- `http://localhost:8080/api/database/test`

Endpoint database harus menampilkan `status: Connected` dan `database: smartkos`.

**Penting untuk instalasi pertama:** jalankan backend satu kali sebelum mengimpor SQL seed. Hibernate menggunakan `spring.jpa.hibernate.ddl-auto=update` pada konfigurasi development untuk membuat tabel berdasarkan JPA Entity.

## 3. Import data awal

1. Setelah backend pertama kali berhasil startup, buka phpMyAdmin/HeidiSQL.
2. Pilih database `smartkos`.
3. Import `database/smartkos_seed.sql`.
4. Restart backend.

Data awal sekarang disimpan di SQL, bukan di `DataSeeder.java`. File seeder Java yang memasukkan data ke memori sudah tidak dipakai/dihapus.

Seed memakai `INSERT IGNORE` untuk menghindari duplikasi primary key saat diimpor ulang. Jika ingin mengulang database benar-benar dari awal, hapus database `smartkos`, buat ulang, jalankan backend, lalu import seed lagi.

## 4. Jalankan frontend

Buka terminal kedua:

```powershell
cd D:\SmartKos\frontend
fnm use 22
npm.cmd install
npm.cmd run dev
```

Frontend berjalan di `http://localhost:5173`. Vite meneruskan request `/api` ke Spring Boot pada port 8080 melalui `vite.config.js`.

Script Vite menggunakan `--configLoader native` untuk menghindari masalah bundling file konfigurasi pada sebagian lingkungan Windows. Jika native binding Rolldown diblokir oleh Windows Application Control, gunakan fallback WASI berikut di PowerShell yang sama:

```powershell
$wasmVersion = node -p "require('./node_modules/rolldown/package.json').optionalDependencies['@rolldown/binding-wasm32-wasi']"
npm.cmd install --no-save --force "@rolldown/binding-wasm32-wasi@$wasmVersion"
$env:NAPI_RS_FORCE_WASI = "error"
npm.cmd run dev
```

Jangan menonaktifkan Windows Security untuk mengatasi native binding.

## 5. Akun demo

| Role | Username | Password |
|---|---|---|
| Pemilik kos | `admin` | `admin123` |
| Penghuni | `rizky` | `rizky123` |
| Penghuni | `nadia` | `nadia123` |
| Penghuni | `dimas` | `dimas123` |

Password akun seed disimpan dalam BCrypt hash. Pendaftaran publik hanya membuat akun penghuni; akun pemilik dibuat oleh administrator/pengelola.

## 6. Halaman dan fitur

### Pengunjung publik
- Beranda, Tentang, Cari Kos, Kontak
- Pencarian kamar berdasarkan nama/lokasi, tipe Reguler/VIP, dan rentang harga
- Detail kamar dan fasilitas
- Booking hanya dapat diajukan setelah login sebagai penghuni

### Penghuni
- Ringkasan hunian, tagihan, laporan perawatan
- Pengajuan booking dengan tanggal masuk, durasi, dan catatan untuk pemilik
- Pelacakan status booking: menunggu, disetujui, atau ditolak
- Panduan persiapan masuk setelah booking disetujui
- Pembayaran simulasi dan riwayat transaksi
- Keluhan perawatan dengan kategori, waktu akses, dan lampiran foto (maksimal 1,5 MB)
- Profil

### Pemilik kos
- Ringkasan okupansi, pendapatan, booking, dan perawatan untuk properti yang dipilih
- Persetujuan/penolakan booking; persetujuan membuat kontrak dan tagihan awal
- Pengelolaan properti berstatus draf/aktif; properti draf tidak tampil pada katalog publik sebelum diterbitkan
- Penambahan kamar Reguler/VIP dan inventaris fasilitas
- Daftar penghuni, kamar, dan tanggal mulai tinggal dari kontrak atau booking yang disetujui
- Pembaruan status perawatan, lampiran foto, penanggung jawab, dan jadwal kunjungan
- Validasi tagihan dan riwayat invoice
- Pencatatan pengeluaran operasional, tren pendapatan, aktivitas kas, dan kas bersih

### Invoice
- Invoice ditampilkan pada halaman mandiri setelah pembayaran tercatat
- Penghuni dan pemilik dapat membuka invoice dari riwayat transaksi
- **Unduh PNG** membuat gambar invoice di browser
- **Cetak / Simpan PDF** membuka dialog print browser; pilih `Save as PDF`

### Kontak publik
Isi detail WhatsApp dan Instagram di `frontend/src/config/contact.js` sebelum aplikasi dipublikasikan. Nilainya sengaja dibiarkan kosong agar tidak mengarang akun atau nomor kontak.

## 7. Catatan teknis dan keamanan

- Beberapa operasi pembayaran masih berupa simulasi untuk tugas kuliah; tidak ada dana nyata yang diproses.
- Autentikasi demo belum memakai JWT/session dan endpoint belum dilindungi otorisasi server-side per role. Jangan gunakan untuk data penghuni sungguhan/produksi sebelum menambahkan autentikasi token, validasi kepemilikan data, dan authorization.
- `double` masih digunakan pada beberapa nominal model untuk menyesuaikan UML awal. Untuk sistem transaksi produksi, migrasikan nominal ke `BigDecimal` dan kolom SQL `DECIMAL`.
- Perubahan source diperiksa secara statis: sintaks 15 file JavaScript/JSX, resolusi import lokal, susunan SQL seed, dan pemetaan fitur. Build penuh Vite/Maven dan uji end-to-end belum dapat diverifikasi di lingkungan penyusunan ini karena dependency Maven/npm tidak tersedia lengkap; jalankan build dan uji transaksi di komputer pengembang dengan MySQL Laragon aktif.
