/**
 * Dashboard Pemantauan Inventaris Full-Desktop (100% Bebas Backtick & Transisi Instan)
 * resources/js/pages/Admin/DashboardPage.js
 */

import { BaseComponent } from '../../core/component.js';
import { h, mountDom } from '../../core/dom.js';
import { ApiService } from '../../services/ApiService.js';
import { authStore } from '../../state/authStore.js';
import '../../layouts/AuthenticatedLayout.js';

export class AdminDashboardPage extends BaseComponent {
    #renderDashboardNodes(data) {
        const stats = data?.stats || {};
        const chart = Array.isArray(data?.chart_mutasi) ? data.chart_mutasi : [];
        const kritis = Array.isArray(data?.stok_kritis) ? data.stok_kritis : [];
        const mutasiTerbaru = Array.isArray(data?.mutasi_terbaru) ? data.mutasi_terbaru : [];

        const maxVal = Math.max(
            1,
            ...chart.map(c => Math.max(Number(c.masuk || 0), Number(c.keluar || 0)))
        );

        return [
            // 1. Empat Kartu Ringkasan Statistik Full-Width
            h(
                'div',
                { className: 'stats-grid-4' },
                h(
                    'div',
                    { className: 'breeze-card stat-card', style: { borderLeft: '4px solid #4f46e5' } },
                    h('div', { className: 'stat-label' }, 'Total Item & Stok Fisik'),
                    h('div', { className: 'stat-value' }, (stats.total_jenis_barang || 0) + ' SKU'),
                    h('div', { className: 'stat-sub' }, 'Total Fisik: ' + (stats.total_stok_fisik || 0) + ' unit')
                ),
                h(
                    'div',
                    { className: 'breeze-card stat-card', style: { borderLeft: '4px solid #16a34a' } },
                    h('div', { className: 'stat-label' }, 'Barang Masuk'),
                    h('div', { className: 'stat-value', style: { color: '#16a34a' } }, '+' + (stats.total_unit_masuk || 0) + ' Unit'),
                    h('div', { className: 'stat-sub' }, (stats.frekuensi_masuk || 0) + ' transaksi penerimaan')
                ),
                h(
                    'div',
                    { className: 'breeze-card stat-card', style: { borderLeft: '4px solid #d97706' } },
                    h('div', { className: 'stat-label' }, 'Barang Keluar'),
                    h('div', { className: 'stat-value', style: { color: '#d97706' } }, '-' + (stats.total_unit_keluar || 0) + ' Unit'),
                    h('div', { className: 'stat-sub' }, (stats.frekuensi_keluar || 0) + ' transaksi pengeluaran')
                ),
                h(
                    'div',
                    { className: 'breeze-card stat-card', style: { borderLeft: '4px solid #dc2626' } },
                    h('div', { className: 'stat-label', style: { color: '#dc2626' } }, 'Peringatan Stok Kritis'),
                    h('div', { className: 'stat-value', style: { color: '#dc2626' } }, (stats.jumlah_stok_kritis || 0) + ' Barang'),
                    h('div', { className: 'stat-sub' }, 'Berada di bawah/sama dengan batas minimum')
                )
            ),

            // 2. Grafik Perbandingan Mutasi Masuk vs Keluar Full-Width
            h(
                'div',
                { className: 'breeze-card' },
                h(
                    'div',
                    { className: 'card-toolbar' },
                    h('h3', { className: 'card-section-title' }, 'Perbandingan Mutasi Barang Masuk vs Keluar per SKU'),
                    h(
                        'div',
                        { className: 'chart-legend' },
                        h('span', null, h('span', { className: 'legend-dot', style: { background: '#16a34a' } }), 'Barang Masuk'),
                        h('span', null, h('span', { className: 'legend-dot', style: { background: '#dc2626' } }), 'Barang Keluar')
                    )
                ),
                chart.length === 0
                    ? h('p', { style: { color: '#6b7280', fontSize: '0.88rem' } }, 'Belum ada data grafik mutasi.')
                    : h(
                        'div',
                        { className: 'chart-grid' },
                        chart.map(item => {
                            const masuk = Number(item.masuk || 0);
                            const keluar = Number(item.keluar || 0);
                            const wMasuk = Math.round((masuk / maxVal) * 100);
                            const wKeluar = Math.round((keluar / maxVal) * 100);

                            return h(
                                'div',
                                { className: 'chart-sku-card' },
                                h(
                                    'div',
                                    { className: 'chart-sku-head' },
                                    h('code', null, item.sku || '-'),
                                    h('span', { style: { fontSize: '0.75rem', color: '#6b7280' } }, item.nama_barang || '')
                                ),
                                h(
                                    'div',
                                    { className: 'chart-bar-row' },
                                    h(
                                        'div',
                                        { className: 'chart-bar-meta' },
                                        h('span', null, 'Masuk'),
                                        h('span', { style: { color: '#166534' } }, '+' + masuk)
                                    ),
                                    h(
                                        'div',
                                        { className: 'chart-bar-track' },
                                        h('div', { className: 'chart-bar-fill', style: { width: wMasuk + '%', background: '#16a34a' } })
                                    )
                                ),
                                h(
                                    'div',
                                    { className: 'chart-bar-row' },
                                    h(
                                        'div',
                                        { className: 'chart-bar-meta' },
                                        h('span', null, 'Keluar'),
                                        h('span', { style: { color: '#991b1b' } }, '-' + keluar)
                                    ),
                                    h(
                                        'div',
                                        { className: 'chart-bar-track' },
                                        h('div', { className: 'chart-bar-fill', style: { width: wKeluar + '%', background: '#dc2626' } })
                                    )
                                )
                            );
                        })
                    )
            ),

            // 3. Dua Tabel Berdampingan di Layar Desktop (Stok Kritis & Audit Mutasi Terbaru)
            h(
                'div',
                { className: 'dashboard-split-grid' },
                // Tabel Peringatan Stok Kritis
                h(
                    'div',
                    { className: 'breeze-card' },
                    h(
                        'div',
                        { className: 'card-toolbar' },
                        h('h3', { className: 'card-section-title', style: { color: '#dc2626' } }, 'Daftar Peringatan Stok Kritis')
                    ),
                    h(
                        'div',
                        { className: 'table-scroll' },
                        h(
                            'table',
                            { className: 'data-table' },
                            h(
                                'thead',
                                null,
                                h(
                                    'tr',
                                    null,
                                    h('th', null, 'SKU'),
                                    h('th', null, 'Nama Barang'),
                                    h('th', null, 'Kategori'),
                                    h('th', null, 'Stok'),
                                    h('th', null, 'Min. Stok')
                                )
                            ),
                            h(
                                'tbody',
                                null,
                                kritis.length === 0
                                    ? h(
                                        'tr',
                                        null,
                                        h(
                                            'td',
                                            { colSpan: '5', style: { textAlign: 'center', color: '#16a34a', fontWeight: '600', padding: '18px' } },
                                            'Seluruh stok barang berada di atas batas minimum.'
                                        )
                                    )
                                    : kritis.map(b =>
                                        h(
                                            'tr',
                                            { style: { background: '#fef2f2' } },
                                            h('td', null, h('code', null, b.sku)),
                                            h('td', null, h('strong', null, b.nama_barang)),
                                            h('td', null, b.nama_kategori),
                                            h('td', null, h('strong', { style: { color: '#dc2626' } }, b.stok + ' ' + (b.kode_satuan || ''))),
                                            h('td', null, b.minimum_stok + ' ' + (b.kode_satuan || ''))
                                        )
                                    )
                            )
                        )
                    )
                ),

                // Tabel Jejak Audit Mutasi Terbaru
                h(
                    'div',
                    { className: 'breeze-card' },
                    h(
                        'div',
                        { className: 'card-toolbar' },
                        h('h3', { className: 'card-section-title' }, 'Jejak Audit Mutasi Terbaru')
                    ),
                    h(
                        'div',
                        { className: 'table-scroll' },
                        h(
                            'table',
                            { className: 'data-table' },
                            h(
                                'thead',
                                null,
                                h(
                                    'tr',
                                    null,
                                    h('th', null, 'Kode Transaksi'),
                                    h('th', null, 'Barang'),
                                    h('th', null, 'Mutasi'),
                                    h('th', null, 'Perubahan'),
                                    h('th', null, 'Pelaksana')
                                )
                            ),
                            h(
                                'tbody',
                                null,
                                mutasiTerbaru.length === 0
                                    ? h(
                                        'tr',
                                        null,
                                        h('td', { colSpan: '5', style: { textAlign: 'center', color: '#6b7280', padding: '18px' } }, 'Belum ada riwayat mutasi.')
                                    )
                                    : mutasiTerbaru.map(m => {
                                        const isMasuk = m.jenis_mutasi === 'masuk';
                                        const isKeluar = m.jenis_mutasi === 'keluar';
                                        const bgBadge = isMasuk ? '#dcfce7' : (isKeluar ? '#fee2e2' : '#e0e7ff');
                                        const colorBadge = isMasuk ? '#166534' : (isKeluar ? '#991b1b' : '#3730a3');
                                        const labelBadge = isMasuk
                                            ? '+ MASUK (' + m.jumlah + ')'
                                            : (isKeluar ? '- KELUAR (' + m.jumlah + ')' : 'OPNAME (' + m.jumlah + ')');

                                        return h(
                                            'tr',
                                            null,
                                            h('td', null, h('code', null, m.kode_transaksi)),
                                            h('td', null, m.nama_barang),
                                            h('td', null, h('span', { className: 'role-badge', style: { background: bgBadge, color: colorBadge } }, labelBadge)),
                                            h('td', null, m.stok_sebelum + ' → ', h('strong', null, String(m.stok_sesudah))),
                                            h('td', null, m.nama_petugas, ' ', h('small', { style: { color: '#6b7280' } }, '(' + m.role_petugas + ')'))
                                        );
                                    })
                            )
                        )
                    )
                )
            )
        ];
    }

    async #loadDashboard() {
        const container = this.querySelector('#dashboard-body');
        if (!container) return;

        try {
            const data = await ApiService.get('/dashboard');
            mountDom(container, this.#renderDashboardNodes(data));
        } catch (err) {
            mountDom(
                container,
                h('div', { className: 'breeze-card', style: { color: '#dc2626' } }, 'Gagal memuat data dashboard: ' + err.message)
            );
        }
    }

    mounted() {
        this.#loadDashboard();
    }

    render() {
        const role = authStore.getState().user?.role || 'Admin';
        const cachedData = ApiService.getCached('/dashboard');

        return h(
            'authenticated-layout',
            { 'header-title': 'Dashboard Inventaris (' + role + ')' },
            h(
                'div',
                { id: 'dashboard-body' },
                cachedData ? this.#renderDashboardNodes(cachedData) : null
            )
        );
    }
}

if (!customElements.get('page-admin-dashboard')) {
    customElements.define('page-admin-dashboard', AdminDashboardPage);
}
