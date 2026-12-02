<?php
/**
 * Front Controller (Single Entry Point + Security Hardening)
 * index.php
 */

// 1. Jalankan Autoloader Core
require_once __DIR__ . '/core/Autoloader.php';

// 2. Aktifkan Security Engine (HttpOnly Cookie, Anti-Session Hijacking, & HTTP Security Headers)
Security::boot();

// 3. Muat Variabel Lingkungan (.env)
try {
    $dotEnv = new DotEnv(__DIR__ . '/.env');
    $dotEnv->load();
} catch (Exception $e) {
    die("Gagal memuat konfigurasi sistem: " . $e->getMessage());
}

// 4. Daftarkan Binding Interface -> Repository pada AppServiceProvider
AppServiceProvider::register();

// 5. Muat Definisi Rute Aplikasi
require_once __DIR__ . '/routes/web.php';

// 6. Jalankan Mesin Routing Utama
Router::run();
