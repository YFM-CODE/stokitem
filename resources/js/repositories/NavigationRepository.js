/**
 * NavigationRepository — Sumber Data Tunggal Navigasi Publik & Kolom Footer
 * resources/js/repositories/NavigationRepository.js
 */

import { deepFreeze } from '../core/security.js';

const PRIMARY_NAVIGATION = deepFreeze([
    {
        id: 'nav-peran',
        label: 'Ringkasan Fitur & Peran',
        caption: 'Admin, Petugas, & Pimpinan',
        href: '#section-peran'
    },
    {
        id: 'nav-faq',
        label: 'Panduan Singkat (FAQ)',
        caption: 'Cara Kerja & Pertanyaan Umum',
        href: '#section-faq'
    }
]);

const FOOTER_COLUMNS = deepFreeze([
    {
        id: 'col-fitur',
        title: 'RINGKASAN FITUR',
        links: [
            { label: 'Master Data Barang & SKU', href: '#section-peran' },
            { label: 'Mutasi Masuk & Keluar', href: '#section-peran' },
            { label: 'Penyesuaian Stock Opname', href: '#section-peran' },
            { label: 'Ekspor Laporan Excel & PDF', href: '#section-peran' }
        ]
    },
    {
        id: 'col-panduan',
        title: 'PANDUAN SINGKAT',
        links: [
            { label: 'Deteksi Stok Kritis', href: '#section-faq' },
            { label: 'Perbedaan Mutasi & Opname', href: '#section-faq' },
            { label: 'Filter & Ekspor Laporan', href: '#section-faq' }
        ]
    },
    {
        id: 'col-akses',
        title: 'PORTAL PENGGUNA',
        links: [
            { label: 'Masuk ke Sistem (Login)', href: '/login' },
            { label: 'Wewenang Admin Sistem', href: '#section-peran' },
            { label: 'Operasional Petugas Gudang', href: '#section-peran' },
            { label: 'Laporan Eksekutif Pimpinan', href: '#section-peran' }
        ]
    }
]);

export const NavigationRepository = deepFreeze({
    getPrimaryNavigation() {
        return PRIMARY_NAVIGATION;
    },
    getFooterColumns() {
        return FOOTER_COLUMNS;
    }
});
