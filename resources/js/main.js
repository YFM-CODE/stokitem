/**
 * Application Frontend Entry Point (100% Native DOM Replacement Tanpa innerHTML)
 * resources/js/main.js
 */

import { Router } from './core/router.js';
import { config } from './config/app.js';
import './App.js';

// Import seluruh halaman (Pages)
import './pages/WelcomePage.js';
import './pages/Auth/LoginPage.js';
import './pages/Admin/DashboardPage.js';
import './pages/Admin/UsersPage.js';
import './pages/Admin/KategoriSatuanPage.js';
import './pages/Admin/BarangPage.js';
import './pages/Admin/MutasiPage.js';
import './pages/Petugas/DashboardPage.js';
import './pages/Pimpinan/DashboardPage.js';

// Konfigurasi Router SPA
Router.setBasePath(config.basePath);
Router.setContainer('main-content');

const renderPage = (tag) => {
    const container = document.getElementById('main-content');
    if (container) {
        container.replaceChildren(document.createElement(tag));
    }
};

// Registrasi Rute SPA dengan Role Guard
Router.register('/', () => renderPage('page-welcome'));
Router.register('/login', () => renderPage('page-login'));
Router.register('/admin/dashboard', () => renderPage('page-admin-dashboard'), ['Admin']);
Router.register('/admin/users', () => renderPage('page-admin-users'), ['Admin']);
Router.register('/admin/klasifikasi', () => renderPage('page-admin-klasifikasi'), ['Admin']);
Router.register('/admin/barang', () => renderPage('page-admin-barang'), ['Admin', 'Petugas', 'Pimpinan']);
Router.register('/admin/mutasi', () => renderPage('page-admin-mutasi'), ['Admin', 'Petugas', 'Pimpinan']);
Router.register('/petugas/dashboard', () => renderPage('page-petugas-dashboard'), ['Petugas']);
Router.register('/pimpinan/dashboard', () => renderPage('page-pimpinan-dashboard'), ['Pimpinan']);

// Inisialisasi saat DOM siap
document.addEventListener('DOMContentLoaded', () => {
    Router.init();
});
