<div align="center">

# StokITEM

**Sistem Manajemen Inventaris & Audit Gudang Real-Time**

[![PHP](https://img.shields.io/badge/PHP-8.1%2B%20Native-777BB4?style=flat-square&logo=php&logoColor=white)](https://www.php.net/)
[![MySQL](https://img.shields.io/badge/MySQL-MySQLi%20Native-4479A1?style=flat-square&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![JavaScript](https://img.shields.io/badge/Frontend-ES6%20Web%20Components-F7DF1E?style=flat-square&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/API/Web_components)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero%20External%20Libraries-10B981?style=flat-square)](#arsitektur--keunggulan-teknis)

<p>
  🌐 <a href="./README.md">English</a> &nbsp;|&nbsp; <strong>Bahasa Indonesia</strong>
</p>

</div>

---

## Gambaran Umum

**StokITEM** adalah aplikasi web inventaris yang dirancang untuk kendali persediaan secara *real-time*, pencatatan mutasi stok atomik, penyesuaian *stock opname*, serta audit operasional gudang berbasis peran (*multi-role*).

Dibangun dengan **100% PHP 8.x Native** di sisi backend dan **Vanilla ES6 Web Components SPA** di sisi frontend — **tanpa library eksternal, bundler, maupun framework berat** — StokITEM menghadirkan standar *Clean Architecture*, keamanan berlapis sejak awal, dan pengalaman navigasi yang sangat cepat.

---

## Fitur Utama

* **Dashboard Pemantauan Real-Time**
  * Kartu ringkasan statistik (total jenis SKU, total stok fisik, volume barang masuk/keluar, dan indikator peringatan stok kritis).
  * Grafik perbandingan mutasi barang masuk vs. keluar per kode SKU.
  * Tampilan berdampingan antara daftar **Peringatan Stok Kritis** dan **Jejak Audit Mutasi Terbaru**.
* **Pengelolaan Master Data**
  * CRUD penuh **Master Barang (SKU)** lengkap dengan batas `minimum_stok` untuk deteksi otomatis stok menipis.
  * CRUD penuh **Master Kategori** dan **Master Satuan Hitung** dengan integritas relasi dan penghitungan jumlah SKU terpakai.
* **Transaksi Mutasi Stok Atomik & Stock Opname**
  * Mendukung **Barang Masuk (`masuk`)**, **Barang Keluar (`keluar`)** disertai validasi saldo (mencegah stok minus), serta **Stock Opname Fisik (`opname`)**.
  * Setiap transaksi dilindungi transaksi database (`DB::beginTransaction` / `commit` / `rollBack`) serta otomatis merekam `stok_sebelum`, `stok_sesudah`, dan identitas petugas pelaksana.
* **Penyaringan Dinamis & Ekspor Laporan Instan**
  * Pencarian cepat, filter kategori, filter status (Stok Kritis / Aman), jenis mutasi, dan rentang tanggal.
  * Ekspor instan ke **Excel (`.xls`)** dan **PDF** yang tersinkronisasi langsung dengan filter aktif.
* **Manajemen Pengguna Internal Tertutup**
  * Tidak membuka registrasi publik demi keamanan gudang; seluruh pembuatan akun, pembagian peran, dan pembaruan password dikelola terpusat oleh **Admin Sistem**.

---

## Pembagian Hak Akses (RBAC)

| Peran (Role) | Wewenang & Ruang Lingkup |
| :--- | :--- |
| **Admin Sistem** (`Admin`) | Kontrol penuh: kelola akun pengguna & peran, CRUD master barang/kategori/satuan, input mutasi stok, tinjau jejak audit, serta ekspor laporan Excel & PDF. |
| **Petugas Gudang** (`Petugas`) | Operasional harian: memantau dashboard & daftar barang, mencatat transaksi Barang Masuk, Barang Keluar, dan Stock Opname fisik. |
| **Pimpinan** (`Pimpinan`) | Pengawasan eksekutif: memantau analitik dashboard, daftar stok kritis, meninjau jejak audit petugas, serta mencetak laporan Excel & PDF. |

---

## Arsitektur & Keunggulan Teknis

### Backend (Clean Architecture — PHP OOP Murni)
```text
HTTP Request ──▶ Security::boot() ──▶ Router (Throttle + Auth + Role Middleware)
                                           │
                                    Auto-Wiring DI Container
                                           │
                                      Controller ──▶ Handler (Logika Bisnis / Export)
                                           │
                                      Interface ◀── Repository ──▶ Model (Relasi ORM) ──▶ MySQLi
```

* **Auto-Wiring Dependency Injection:** Service Container rekursif berbasis `ReflectionClass` (`core/Container.php`) dengan pemetaan kontrak terpusat di `app/Providers/AppServiceProvider.php`.
* **Native ORM & Filter Modular:** Mendukung relasi `belongsTo`, `hasMany`, `with`, dan `withCount` (`core/Model.php`), dipisahkan rapi bersama class `app/Filters/` dan `app/Exports/`.
* **Otomatisasi Core:** Konversi tipe data numerik otomatis di level driver (`MYSQLI_OPT_INT_AND_FLOAT_NATIVE`) dan `Request::normalizeValue()`.

### Frontend (Web Components SPA Tanpa Dependency)
* **Native DOM Tree Builder (`resources/js/core/dom.js`):** Menyusun elemen UI langsung menggunakan `document.createElement` & `appendChild` (bebas *template string* `innerHTML` sehingga aman secara bawaan dari XSS).
* **Perpindahan Tab Instan & Auto-Responsive:** Cache memori pada `ApiService.js` agar perpindahan menu berlangsung tanpa kedipan, dipadukan dengan **Sidebar Interaktif Full-Desktop** yang otomatis berubah menjadi *Slide-Out Drawer* di Tablet dan HP.
* **UX Login Modern:** Fitur *Lihat/Sembunyikan Password*, deteksi tombol `Caps Lock` aktif secara *real-time*, umpan balik *RateLimiter*, dan modal prosedur lupa password di bawah wewenang Admin.

---

## Keamanan Bawaan (Security by Default)

* **Anti Brute-Force & Flooding:** `RateLimiter` khusus Login (terkunci 300 detik setelah 5x gagal) + `ThrottleMiddleware` global API (`429 Too Many Requests`).
* **Anti SQL Injection & Mass-Assignment:** 100% *Prepared Statements* (`mysqli::prepare` + `bind_param`) dan penyaringan kolom `$fillable` / `$hidden`.
* **Hardening Password & Sesi:** Hashing `PASSWORD_BCRYPT`, cookie `HttpOnly` & `SameSite=Lax`, mode sesi ketat, regenerasi Session ID saat login (`session_regenerate_id(true)`), dan verifikasi *User-Agent fingerprint* SHA-256.
* **Proteksi XSS & Formula Injection:** Sanitasi *null-byte*/script pada input, manipulasi DOM via text node, serta *escaping* karakter formula (`=`, `+`, `-`, `@`) saat ekspor Excel/CSV.

---

## Struktur Direktori

```text
stokitem/
├── app/
│   ├── Enums/              # Enum PHP 8.1+ (UserRole, JenisMutasi)
│   ├── Exports/            # Definisi kolom & pemetaan baris Excel/PDF
│   ├── Filters/            # Filter pencarian, checkbox, & rentang tanggal
│   ├── Handlers/           # Logika bisnis & orkestrasi export
│   ├── Http/
│   │   ├── Controllers/    # Controller ramping REST & SPA
│   │   ├── Middleware/     # AuthMiddleware, RoleMiddleware, ThrottleMiddleware
│   │   └── Requests/       # Validasi FormRequest
│   ├── Interfaces/         # Kontrak Repository
│   ├── Models/             # Model ORM beserta relasi tabel
│   ├── Providers/          # Binding Service Container
│   └── Repositories/       # Lapisan akses database
├── core/                   # Mesin inti native (Router, Container, Model, DB, Security, RateLimiter, Excel, Pdf)
├── database/
│   ├── migrations/         # Definisi skema tabel database
│   └── seeders/            # Seeder akun awal & data contoh
├── public/                 # Entry point web root
├── resources/
│   ├── css/                # Token desain, layout full-desktop responsif, & animasi
│   ├── js/                 # ES6 Web Components SPA (core, layouts, pages, repositories, services, state)
│   └── views/              # Cangkang tunggal SPA & template cetak PDF
├── routes/web.php          # Definisi rute SPA & API beserta proteksi Role
├── generate-key.php        # Script CLI pembuat APP_KEY
├── migrate.php             # Script CLI migrasi & seeder database
└── seed.php                # Script CLI seeder mandiri
```

---

## Panduan Instalasi Cepat

### Prasyarat
* **PHP >= 8.1** dengan ekstensi `mysqli` aktif
* **MySQL 5.7+ / MariaDB 10.4+**

### Langkah Instalasi

1. **Clone repositori**
   ```bash
   git clone <url-repositori>
   cd stokitem
   ```

2. **Siapkan konfigurasi `.env`**
   ```bash
   cp .env.example .env
   ```
   Sesuaikan kredensial database pada file `.env`:
   ```env
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=db_stokitem
   DB_USERNAME=root
   DB_PASSWORD=
   ```

3. **Generate Application Key**
   ```bash
   php generate-key.php
   ```

4. **Jalankan migrasi & isi data awal (Seeder)**
   ```bash
   php migrate.php --fresh --seed
   ```
   *(Script otomatis membuat database jika belum tersedia.)*

5. **Jalankan server pengembangan lokal**
   ```bash
   php -S localhost:8000
   ```
   Buka [http://localhost:8000](http://localhost:8000) di browser Anda.

---

## Perintah CLI Tersedia

| Perintah | Kegunaan |
| :--- | :--- |
| `php generate-key.php` | Membuat `APP_KEY` acak 256-bit ke dalam `.env` |
| `php migrate.php` | Menjalankan migrasi tabel yang belum dibuat |
| `php migrate.php --seed` | Menjalankan migrasi sekaligus seeder |
| `php migrate.php --fresh --seed` | Menghapus seluruh tabel, membuat ulang skema, dan mengisi data awal |
| `php migrate.php --reset` | Menghapus seluruh tabel database |
| `php seed.php` | Menjalankan seeder secara mandiri |

---

## Akun Uji Coba Bawaan (Khusus Pengembangan)

| Peran | Username | Email | Password |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin` | `admin@stokitem.local` | `password` |
| **Petugas** | `petugas` | `petugas@stokitem.local` | `password` |
| **Pimpinan** | `pimpinan` | `pimpinan@stokitem.local` | `password` |

> **Catatan Keamanan:** Segera ubah seluruh password bawaan melalui menu **Kelola Pengguna** sebelum aplikasi digunakan pada lingkungan *staging* maupun *production*.

---

## Lisensi

Proyek ini bersifat privat / disediakan untuk kebutuhan demonstrasi dan evaluasi pengembangan kecuali dinyatakan lain dalam perjanjian lisensi terpisah.
