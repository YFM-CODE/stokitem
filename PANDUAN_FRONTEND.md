# PANDUAN LENGKAP ARSITEKTUR FRONTEND NATIVE
*(Disusun Khusus untuk Developer yang Sudah Menguasai Arsitektur Backend)*

---

## 1. Jembatan Konsep: Dari Backend ke Frontend
Karena Anda sudah menguasai struktur Backend kita, cara tercepat memahami Frontend adalah melihat **pasangan 1-ke-1** antara mesin Backend dan mesin Frontend:

| Konsep di Backend (`core/` & `app/`) | Pasangannya di Frontend (`resources/js/`) | Fungsi Utamanya |
| :--- | :--- | :--- |
| `index.php` | `resources/js/main.js` | **Pintu Masuk Utama**: Mengimpor semua halaman dan menjalankan Router. |
| `routes/web.php` + `core/Router.php` | `resources/js/core/router.js` | **Mesin Rute SPA**: Memetakan URL (`/login`, `/admin/barang`) ke komponen halaman tanpa *reload* browser. |
| `core/Controller.php` / `core/Model.php` | `resources/js/core/component.js` (`BaseComponent`) | **Class Induk (Parent Class)**: Semua komponen & halaman wajib `extends BaseComponent`. |
| `core/Api.php` (`Api::response()`) | `resources/js/services/ApiService.js` | **Jembatan Data JSON**: `ApiService.get()` dan `ApiService.post()` mengambil/mengirim JSON ke Backend. |
| `$_SESSION['user']` | `resources/js/state/authStore.js` | **Penyimpan Sesi Login**: Menyimpan siapa user yang sedang login beserta `role`-nya di browser. |
| `Request::validated()` | `this.getFormData('#form')` & `this.fillForm()` | **Otomatisasi Form**: Membaca dan mengisi seluruh input form otomatis tanpa tulis satu-satu. |

---

## 2. Peta Folder Frontend (`resources/`)

```text
resources/
├── views/
│   └── welcome.php                # Cangkang HTML tunggal (<div id="main-content"></div>)
│
├── css/                           # TEMPAT SELURUH DESAIN & ANIMASI (Jangan taruh CSS panjang di file .js)
│   ├── variables.css              # Warna utama, jenis font, ukuran border-radius, dan bayangan (shadow)
│   ├── main.css                   # Desain Dashboard, Tabel, Form, Tombol, & Global Auto-Responsive (HP/Pad/Laptop)
│   └── motion.css                 # Desain Halaman Welcome & Mesin Animasi 60 FPS (fade-up, spotlight, sweep button)
│
└── js/
    ├── main.js                    # Pendaftaran seluruh URL rute Frontend (Router.register)
    ├── config/
    │   └── app.js                 # Pengaturan nama aplikasi, basePath, dan apiUrl
    │
    ├── core/                      # MESIN INTI FRONTEND (100% Reusable, tidak perlu diubah saat bikin halaman baru)
    │   ├── component.js           # BaseComponent (render, mounted, unmounted, getFormData, fillForm, escapeHtml)
    │   ├── router.js              # SPA Router (navigate, resolve, Role Guard)
    │   ├── reactivity.js          # Mesin State Reaktif (createStore)
    │   ├── motion.js              # Mesin Animasi Otomatis (IntersectionObserver, Spotlight, Number Counter)
    │   └── notify.js              # Notifikasi Toast Melayang (Notify.success, Notify.error, Notify.info)
    │
    ├── services/
    │   └── ApiService.js          # Client HTTP Fetch (ApiService.get, ApiService.post, ApiService.buildUrl)
    │
    ├── state/
    │   └── authStore.js           # State user login & helper getDashboardPath(role)
    │
    ├── layouts/                   # KERANGKA HALAMAN
    │   ├── GuestLayout.js         # Kerangka halaman tamu (seperti halaman Login)
    │   └── AuthenticatedLayout.js # Kerangka halaman setelah login (Navbar + Menu Hamburger HP otomatis)
    │
    ├── components/                # POTONGAN UI SIAP PAKAI (Ala Laravel Breeze)
    │   ├── PrimaryButton.js       # <primary-button label="Simpan"></primary-button>
    │   ├── SecondaryButton.js     # <secondary-button label="Batal"></secondary-button>
    │   ├── DangerButton.js        # <danger-button label="Hapus"></danger-button>
    │   ├── TextInput.js           # <text-input id="..." name="..." placeholder="..."></text-input>
    │   ├── InputLabel.js          # <input-label value="Nama Barang"></input-label>
    │   ├── Modal.js               # <app-modal id="..."></app-modal> (punya method .open() dan .close())
    │   └── ...                    # Dropdown, NavLink, ResponsiveNavLink, Checkbox, ApplicationLogo
    │
    └── pages/                     # HALAMAN APLIKASI (Tempat Anda paling sering mengedit)
        ├── WelcomePage.js         # Halaman depan publik (Landing Page sinematik)
        ├── Auth/LoginPage.js      # Halaman form login
        └── Admin/                 # Halaman Dashboard, BarangPage, MutasiPage, KategoriSatuanPage, UsersPage
```

---

## 3. Anatomi Dasar Sebuah File Halaman (`Page.js`)
Sama seperti Controller di Backend yang punya struktur baku, setiap file halaman di `resources/js/pages/` **hanya terdiri dari 3 bagian utama**:

```javascript
import { BaseComponent } from '../core/component.js';
import { ApiService } from '../services/ApiService.js';
import { Notify } from '../core/notify.js';
import '../layouts/AuthenticatedLayout.js';

export class ContohPage extends BaseComponent {
    // 1. METHOD PRIVATE (Logika ambil data dari API Backend, mirip memanggil Repository)
    async #loadData() {
        const data = await ApiService.get('/barang');
        // Tampilkan data ke HTML...
    }

    // 2. MOUNTED (Dijalankan otomatis SETELAH HTML tampil di layar)
    // Gunakan untuk memasang event klik tombol, submit form, atau memanggil #loadData()
    mounted() {
        this.#loadData();
    }

    // 3. RENDER (Tempat menulis struktur HTML halaman)
    render() {
        this.innerHTML = `
            <authenticated-layout header-title="Judul Halaman">
                <div class="breeze-card">
                    <h3>Isi Halaman di Sini</h3>
                </div>
            </authenticated-layout>
        `;
    }
}

// 4. Daftarkan nama tag HTML kustomnya (wajib ada tanda strip '-')
if (!customElements.get('page-contoh')) {
    customElements.define('page-contoh', ContohPage);
}
```

> **Siklus Hidup (*Lifecycle*) Otomatis di `BaseComponent`:**
> Saat halaman dibuka, `BaseComponent` otomatis menjalankan:
> 1. `this.render()` $\rightarrow$ Menggambar HTML ke layar.
> 2. `this.mounted()` $\rightarrow$ Menjalankan event tombol/API Anda.
> 3. `MotionEngine.attach(this)` $\rightarrow$ Mengaktifkan semua animasi `data-animate`, `data-spotlight`, dan `data-counter` secara otomatis!
> 4. Saat pindah ke halaman lain, `disconnectedCallback()` otomatis memutus semua observer/listener agar **tidak pernah boros RAM (*Zero Memory Leak*)**.

---

## 4. Cara Mengedit Halaman & Animasi Secara Manual

### A. Menambahkan Animasi Tanpa Menulis JavaScript (`MotionEngine`)
Anda tidak perlu menulis kode JavaScript rumit untuk membuat animasi. Cukup tambahkan atribut berikut pada tag HTML mana pun di dalam `render()`:

1. **Animasi Muncul Saat Di-Scroll (`data-animate`):**
   - `data-animate="fade-up"` $\rightarrow$ Muncul meluncur halus dari bawah ke atas.
   - `data-animate="fade-down"` $\rightarrow$ Muncul dari atas ke bawah.
   - `data-animate="scale-in"` $\rightarrow$ Muncul membesar halus (*zoom-in*).
   - `data-animate="reveal-left"` $\rightarrow$ Muncul meluncur dari kiri.
   - **Mengatur Jeda Waktu (*Stagger Delay*):** Tambahkan `style="--delay: 0.2s;"` agar elemen muncul bergantian secara berurutan.
   ```html
   <div class="feature-card" data-animate="fade-up" style="--delay: 0.15s;">
       Konten kartu...
   </div>
   ```

2. **Efek Kilau Cahaya Mengikuti Kursor Mouse (`data-spotlight`):**
   Cukup tambahkan atribut `data-spotlight` pada kartu atau panel:
   ```html
   <article class="feature-card" data-spotlight>
       Kartu ini akan mengeluarkan kilau cahaya mengikuti gerakan mouse!
   </article>
   ```

3. **Animasi Angka Berjalan (`data-counter`):**
   Cukup tambahkan `data-counter="ANGKA_TUJUAN"` dan `data-suffix="TEKS_BELAKANG"`:
   ```html
   <div class="metric-number" data-counter="100" data-suffix="%">0%</div>
   ```

4. **Tombol dengan Efek Sapuan (*Liquid Sweep Button*):**
   Gunakan class `btn-sweep` atau `btn-sweep-gold`:
   ```html
   <a href="/login" class="btn-sweep btn-sweep-gold">
       <span>Masuk ke Sistem</span>
   </a>
   ```

---

### B. Cara Mengedit Halaman `WelcomePage.js`
Buka file `resources/js/pages/WelcomePage.js`:
1. **Mengubah Teks Judul & Subjudul Hero:**
   Cari bagian `<!-- 2. Seksi Hero Utama (Full Viewport) -->` di dalam `render()`, lalu ubah teks di dalam `<h1 class="hero-title">` dan `<p class="hero-subtitle">`.
2. **Mengubah Angka Metrik:**
   Cari bagian `<!-- 3. Strip Metrik Animasi Counter -->`, lalu ubah nilai `data-counter="3"`, `data-counter="100"`, dll.
3. **Mengubah Isi Tab Showcase (01 / 02 / 03):**
   Cari bagian `<!-- 4. Seksi Showcase Interaktif -->`. Tombol tab memiliki atribut `data-tab-target="0"` yang terhubung otomatis dengan panel ber-atribut `data-tab-panel="0"`. Jika Anda ingin menambah Tab ke-4, cukup tambah 1 `<button data-tab-target="3">` dan 1 `<div class="showcase-panel" data-tab-panel="3">`!
4. **Mengubah Warna / Ukuran Font Halaman Welcome:**
   Buka file `resources/css/motion.css`. Di bagian paling atas (`:root`) Anda bisa mengganti:
   - `--surface-dark: #090a0f;` (warna latar belakang gelap utama)
   - `--accent-metallic: #c8ad7f;` (warna aksen emas metalik)

---

## 5. Senjata Rahasia di `BaseComponent` (Agar Kode Ringkas Seperti Backend)

### 1. Membaca & Mengisi Form Otomatis (`getFormData` & `fillForm`)
Anda tidak perlu lagi mengambil nilai input satu per satu dengan `querySelector`:
```javascript
// Saat form disubmit: otomatis membaca semua input/select di dalam #form-barang menjadi objek
const payload = this.getFormData('#form-barang');
await ApiService.post('/barang', payload);

// Saat tombol Edit diklik: otomatis mengisi semua input di dalam #form-barang dari objek data barang
this.fillForm('#form-barang', brg);
```

### 2. Menampilkan Notifikasi Toast (`Notify`)
Gunakan `Notify` dari `core/notify.js` untuk menampilkan pesan sukses atau gagal yang elegan:
```javascript
import { Notify } from '../../core/notify.js';

Notify.success('Data barang berhasil disimpan!');
Notify.error('Stok barang tidak mencukupi!');
Notify.info('Filter telah direset.');
```

### 3. Mencegah XSS pada Data dari Database (`this.escapeHtml`)
Setiap kali menampilkan variabel dari database ke dalam template HTML `` `${...}` ``, bungkus dengan `this.escapeHtml(...)`:
```javascript
`<td>${this.escapeHtml(b.nama_barang)}</td>`
```

---

## 6. Resep 3 Langkah Membuat Halaman Baru dari Nol

Misalnya di proyek tugas sekolah baru Anda ingin membuat halaman **`SupplierPage.js`**:

1. **Langkah 1 — Buat File Halaman (`resources/js/pages/Admin/SupplierPage.js`):**
   Buat class `SupplierPage extends BaseComponent` dan daftarkan tag-nya:
   ```javascript
   customElements.define('page-admin-supplier', SupplierPage);
   ```
2. **Langkah 2 — Daftarkan Rute di `resources/js/main.js` & `routes/web.php`:**
   - Di `resources/js/main.js`:
     ```javascript
     import './pages/Admin/SupplierPage.js';
     Router.register('/admin/supplier', () => renderPage('page-admin-supplier'), ['Admin']);
     ```
   - Di `routes/web.php` (agar aman saat di-refresh F5):
     ```php
     Router::get('/admin/supplier', 'WelcomeController@index');
     ```
3. **Langkah 3 — Tambahkan Tombol Menu di `resources/js/layouts/AuthenticatedLayout.js`:**
   Tambahkan `{ href: '/admin/supplier', label: 'Data Supplier' }` pada daftar `#getNavItems(role)` di `AuthenticatedLayout.js` (otomatis muncul di Navbar Laptop sekaligus di Menu Hamburger HP/Tablet!).

---

## 7. Cara Memakai Frontend Ini Secara Terpisah (*Decoupled* 2 Server)
Jika suatu saat Anda ingin memisahkan folder Frontend dan Backend ke port/server yang berbeda:
1. Mesin Backend kita di `core/Security.php` **sudah dilengkapi CORS otomatis**, dan `ApiService.js` **sudah dilengkapi `credentials: 'include'`**.
2. Anda cukup mengubah 1 baris `apiUrl` di `resources/js/config/app.js` menjadi URL server Backend Anda (misal `apiUrl: 'http://localhost:8000/index.php?url=api'`). Seluruh halaman dan komponen akan langsung berfungsi tanpa perlu mengubah kode halaman satu baris pun.
