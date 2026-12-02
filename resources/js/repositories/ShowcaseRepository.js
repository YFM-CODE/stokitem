/**
 * ShowcaseRepository — Sumber Data Konten Halaman Depan Publik (Hero, Metrik, Ringkasan Fitur Role, & FAQ)
 * resources/js/repositories/ShowcaseRepository.js
 */

import { deepFreeze } from '../core/security.js';

const HERO_CAMPAIGN = deepFreeze({
    id: 'hero',
    badge: 'Sistem Inventaris & Gudang',
    titlePrefix: 'Kendali Penuh',
    titleHighlight: 'Stok, Mutasi, & Audit',
    titleSuffix: 'dalam Satu Platform',
    subtitle:
        'Kelola master barang, pantau indikator stok kritis, validasi keluar-masuk persediaan hingga stock opname dengan cepat, rapi, dan akurat.',
    checklists: [
        'Deteksi otomatis peringatan Stok Kritis saat mencapai batas minimum',
        'Transaksi Barang Masuk, Keluar, & Stock Opname yang tercatat rapi',
        'Rekam jejak Audit Trail petugas & ekspor laporan langsung ke Excel / PDF'
    ],
    trustNote: '🔒 Akses terproteksi sesuai peran pengguna (Admin, Petugas Gudang, & Pimpinan)',
    telemetry: {
        statusTag: '',
        stats: [
            { label: 'STATUS PERSEDIAAN', value: 'Real-Time' },
            { label: 'JEJAK AUDIT', value: '100% Tercatat', accent: true }
        ],
        bars: [
            { label: 'Penerimaan Barang Masuk', status: 'Optimal', width: '88%', color: '#00b090' },
            { label: 'Validasi Barang Keluar & Opname', status: 'Terverifikasi', width: '78%', color: '#a78bfa' },
            { label: 'Keamanan Sesi & Hak Akses', status: 'Aktif', width: '100%', color: '#38bdf8' }
        ]
    }
});

const METRICS = deepFreeze([
    { id: 'm-role', counter: 3, suffix: ' Role', label: 'Hak Akses Terpisah' },
    { id: 'm-audit', counter: 100, suffix: '%', label: 'Akurasi Jejak Audit Mutasi' },
    { id: 'm-export', counter: 2, suffix: ' Format', label: 'Ekspor Instan Excel & PDF' },
    { id: 'm-fps', counter: 60, suffix: ' FPS', label: 'Antarmuka Cepat & Responsif' }
]);

const ROLE_TIERS = deepFreeze([
    {
        id: 'petugas',
        tag: 'OPERASIONAL HARIAN',
        title: 'Petugas Gudang',
        subtitle: 'Fokus pada pencatatan fisik barang masuk, keluar, dan opname di lapangan.',
        isFeatured: false,
        ribbon: '',
        features: [
            'Mencatat transaksi Barang Masuk dari supplier',
            'Mencatat Barang Keluar dengan validasi saldo stok',
            'Mencatat penyesuaian Stock Opname fisik gudang',
            'Pencarian stok barang real-time & pantau peringatan stok tipis'
        ],
        ctaLabel: 'Masuk sebagai Petugas'
    },
    {
        id: 'admin',
        tag: 'KONTROL MASTER & SISTEM',
        title: 'Admin Sistem',
        subtitle: 'Pengelolaan menyeluruh atas akun pengguna, data referensi master, dan laporan.',
        isFeatured: true,
        ribbon: 'WEWENANG PENUH',
        features: [
            'Membuat & mengelola akun pengguna beserta pembagian Role',
            'Mengelola Master Barang (SKU, nama, & batas minimum stok)',
            'Mengelola Master Klasifikasi (Kategori & Satuan Hitung)',
            'Menginput transaksi mutasi serta menyaring & mencetak laporan'
        ],
        ctaLabel: 'Masuk sebagai Admin'
    },
    {
        id: 'pimpinan',
        tag: 'EKSEKUTIF & AUDIT',
        title: 'Pimpinan',
        subtitle: 'Pemantauan strategis, evaluasi stok kritis, dan pengawasan jejak audit.',
        isFeatured: false,
        ribbon: '',
        features: [
            'Memantau Dashboard Analitik & grafik Masuk vs Keluar',
            'Memantau daftar Stok Kritis untuk keputusan restock cepat',
            'Meninjau Jejak Audit (Audit Trail) beserta identitas petugas',
            'Menyaring & mengekspor laporan transaksi ke PDF & Excel'
        ],
        ctaLabel: 'Masuk sebagai Pimpinan'
    }
]);

const FAQS = deepFreeze([
    {
        id: 'faq-1',
        question: 'Bagaimana cara sistem mendeteksi peringatan Stok Kritis?',
        answer:
            'Setiap barang memiliki batas minimum stok. Apabila jumlah stok saat ini sama dengan atau berada di bawah batas tersebut, sistem otomatis menampilkan indikator peringatan Stok Kritis di Dashboard dan halaman Master Barang.'
    },
    {
        id: 'faq-2',
        question: 'Apa perbedaan mutasi Masuk/Keluar dengan Stock Opname?',
        answer:
            'Mutasi Masuk menambah stok, sedangkan Mutasi Keluar mengurangi stok dengan validasi saldo tersedia. Adapun Stock Opname memungkinkan petugas menginput jumlah fisik aktual hasil perhitungan gudang dan sistem otomatis mencatat selisihnya ke Jejak Audit.'
    },
    {
        id: 'faq-3',
        question: 'Apakah hasil filter pencarian ikut terbawa saat Export Excel & PDF?',
        answer:
            'Ya. Tombol Export Excel dan Export PDF terhubung secara dinamis dengan parameter pencarian, kategori, rentang tanggal, maupun filter status yang sedang Anda pilih.'
    }
]);

export const ShowcaseRepository = deepFreeze({
    getHeroCampaign() {
        return HERO_CAMPAIGN;
    },
    getMetrics() {
        return METRICS;
    },
    getRoleTiers() {
        return ROLE_TIERS;
    },
    getFaqs() {
        return FAQS;
    }
});
