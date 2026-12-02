<?php
/**
 * Rute Aplikasi Backend PHP (Dilengkapi Proteksi RoleMiddleware & Enum UserRole)
 * routes/web.php
 */

// 1. Rute Halaman SPA Frontend
Router::get('/', 'WelcomeController@index');
Router::get('/login', 'WelcomeController@index');
Router::get('/admin/dashboard', 'WelcomeController@index');
Router::get('/admin/users', 'WelcomeController@index');
Router::get('/admin/klasifikasi', 'WelcomeController@index');
Router::get('/admin/barang', 'WelcomeController@index');
Router::get('/admin/mutasi', 'WelcomeController@index');
Router::get('/petugas/dashboard', 'WelcomeController@index');
Router::get('/pimpinan/dashboard', 'WelcomeController@index');

// 2. Rute Autentikasi
Router::post('/api/login', 'AuthController@login');
Router::post('/api/logout', 'AuthController@logout');
Router::get('/api/me', 'AuthController@me');

// 3. Rute Manajemen Pengguna & Hak Akses (HANYA ADMIN SISTEM)
Router::get('/api/users', 'UserController@index', [UserRole::ADMIN]);
Router::post('/api/users', 'UserController@store', [UserRole::ADMIN]);
Router::post('/api/users/update', 'UserController@update', [UserRole::ADMIN]);
Router::post('/api/users/delete', 'UserController@destroy', [UserRole::ADMIN]);

// 4. Rute Master Klasifikasi: Kategori & Satuan (Lihat: Semua Role, Ubah/Hapus: HANYA ADMIN)
Router::get('/api/kategori', 'KategoriController@index', [UserRole::ADMIN, UserRole::PETUGAS, UserRole::PIMPINAN]);
Router::post('/api/kategori', 'KategoriController@store', [UserRole::ADMIN]);
Router::post('/api/kategori/update', 'KategoriController@update', [UserRole::ADMIN]);
Router::post('/api/kategori/delete', 'KategoriController@destroy', [UserRole::ADMIN]);

Router::get('/api/satuan', 'SatuanController@index', [UserRole::ADMIN, UserRole::PETUGAS, UserRole::PIMPINAN]);
Router::post('/api/satuan', 'SatuanController@store', [UserRole::ADMIN]);
Router::post('/api/satuan/update', 'SatuanController@update', [UserRole::ADMIN]);
Router::post('/api/satuan/delete', 'SatuanController@destroy', [UserRole::ADMIN]);

// 5. Rute Master Barang Inventaris & Export (Lihat: Semua Role, Tambah/Ubah/Hapus: HANYA ADMIN, Export: ADMIN & PIMPINAN)
Router::get('/api/barang', 'BarangController@index', [UserRole::ADMIN, UserRole::PETUGAS, UserRole::PIMPINAN]);
Router::post('/api/barang', 'BarangController@store', [UserRole::ADMIN]);
Router::post('/api/barang/update', 'BarangController@update', [UserRole::ADMIN]);
Router::post('/api/barang/delete', 'BarangController@destroy', [UserRole::ADMIN]);
Router::get('/api/barang/export-excel', 'BarangController@exportExcel', [UserRole::ADMIN, UserRole::PIMPINAN]);
Router::get('/api/barang/export-pdf', 'BarangController@exportPDF', [UserRole::ADMIN, UserRole::PIMPINAN]);

// 6. Rute Operasional Mutasi Stok & Export (Lihat: Semua Role, Catat Masuk/Keluar/Opname: ADMIN & PETUGAS, Export: ADMIN & PIMPINAN)
Router::get('/api/mutasi', 'MutasiController@index', [UserRole::ADMIN, UserRole::PETUGAS, UserRole::PIMPINAN]);
Router::post('/api/mutasi', 'MutasiController@store', [UserRole::ADMIN, UserRole::PETUGAS]);
Router::get('/api/mutasi/export-excel', 'MutasiController@exportExcel', [UserRole::ADMIN, UserRole::PIMPINAN]);
Router::get('/api/mutasi/export-pdf', 'MutasiController@exportPDF', [UserRole::ADMIN, UserRole::PIMPINAN]);

// 7. Rute Pemantauan Dashboard (Statistik, Grafik Mutasi, & Peringatan Stok Kritis)
Router::get('/api/dashboard', 'DashboardController@index', [UserRole::ADMIN, UserRole::PETUGAS, UserRole::PIMPINAN]);
