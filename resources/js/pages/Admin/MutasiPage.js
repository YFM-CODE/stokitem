/**
 * MutasiPage — Operasional Transaksi Barang Masuk, Keluar, & Stock Opname (Full-Desktop & 100% Bebas Backtick)
 * resources/js/pages/Admin/MutasiPage.js
 */

import { BaseComponent } from '../../core/component.js';
import { h, mountDom } from '../../core/dom.js';
import { Notify } from '../../core/notify.js';
import { ApiService } from '../../services/ApiService.js';
import { authStore } from '../../state/authStore.js';
import '../../layouts/AuthenticatedLayout.js';

export class MutasiPage extends BaseComponent {
    #debounceTimer = null;

    #canMutate() {
        const role = authStore.getState().user?.role || '';
        return role === 'Admin' || role === 'Petugas';
    }

    #canExport() {
        const role = authStore.getState().user?.role || '';
        return role === 'Admin' || role === 'Pimpinan';
    }

    #getActiveFilters() {
        const search = this.querySelector('#filter-mut-search')?.value.trim() || '';
        const date_from = this.querySelector('#filter-mut-from')?.value || '';
        const date_to = this.querySelector('#filter-mut-to')?.value || '';

        const checkedJenis = [];
        if (this.querySelector('#filter-mut-masuk')?.checked) checkedJenis.push('masuk');
        if (this.querySelector('#filter-mut-keluar')?.checked) checkedJenis.push('keluar');
        if (this.querySelector('#filter-mut-opname')?.checked) checkedJenis.push('opname');
        const jenis_mutasi = checkedJenis.join(',');

        return { search, jenis_mutasi, date_from, date_to };
    }

    #updateExportLinks(filters) {
        const btnExcel = this.querySelector('#link-export-mut-excel');
        const btnPdf = this.querySelector('#link-export-mut-pdf');
        if (btnExcel) btnExcel.href = ApiService.buildUrl('/mutasi/export-excel', filters);
        if (btnPdf) btnPdf.href = ApiService.buildUrl('/mutasi/export-pdf', filters);
    }

    #renderJenisBadge(m) {
        const satuan = m.kode_satuan || '';
        if (m.jenis_mutasi === 'masuk') {
            return h('span', { className: 'role-badge', style: { background: '#dcfce7', color: '#166534' } }, '+ MASUK (' + m.jumlah + ' ' + satuan + ')');
        }
        if (m.jenis_mutasi === 'keluar') {
            return h('span', { className: 'role-badge', style: { background: '#fee2e2', color: '#991b1b' } }, '- KELUAR (' + m.jumlah + ' ' + satuan + ')');
        }
        return h('span', { className: 'role-badge', style: { background: '#e0e7ff', color: '#3730a3' } }, 'OPNAME (Selisih: ' + m.jumlah + ' ' + satuan + ')');
    }

    #populateBarangSelect(barangs) {
        const selBarang = this.querySelector('#mut-barang');
        if (!selBarang || !Array.isArray(barangs)) return;

        const currentVal = selBarang.value;
        mountDom(
            selBarang,
            barangs.map(b =>
                h(
                    'option',
                    { value: String(b.id) },
                    '[' + b.sku + '] ' + b.nama_barang + ' — (Stok: ' + b.stok + ' ' + (b.kode_satuan || '') + ')'
                )
            )
        );
        if (currentVal) selBarang.value = currentVal;
    }

    #renderRows(mutasis) {
        const tbody = this.querySelector('#tbody-mutasi');
        if (!tbody) return;

        if (!Array.isArray(mutasis) || mutasis.length === 0) {
            mountDom(
                tbody,
                h(
                    'tr',
                    null,
                    h('td', { colSpan: '7', style: { textAlign: 'center', color: '#6b7280', padding: '20px' } }, 'Tidak ada riwayat mutasi yang sesuai dengan filter.')
                )
            );
            return;
        }

        mountDom(
            tbody,
            mutasis.map(m =>
                h(
                    'tr',
                    null,
                    h('td', null, h('code', null, m.kode_transaksi)),
                    h('td', null, m.tanggal),
                    h(
                        'td',
                        null,
                        h('strong', null, m.nama_barang),
                        h('br'),
                        h('small', { style: { color: '#6b7280' } }, m.sku)
                    ),
                    h('td', null, this.#renderJenisBadge(m)),
                    h('td', null, m.stok_sebelum + ' → ', h('strong', null, String(m.stok_sesudah))),
                    h('td', null, m.keterangan || '-'),
                    h(
                        'td',
                        null,
                        h('strong', null, m.nama_petugas),
                        h('br'),
                        h('small', { style: { color: '#6b7280' } }, '@' + (m.username || '') + ' (' + m.role_petugas + ')')
                    )
                )
            )
        );
    }

    async #handleSubmit(e) {
        e.preventDefault();
        const barang_id = this.querySelector('#mut-barang')?.value || '';
        const jenis_mutasi = this.querySelector('#mut-jenis')?.value || 'masuk';
        const jumlah = this.querySelector('#mut-jumlah')?.value || '1';
        const tanggal = this.querySelector('#mut-tanggal')?.value || '';
        const keterangan = this.querySelector('#mut-ket')?.value.trim() || '';

        try {
            const res = await ApiService.post('/mutasi', { barang_id, jenis_mutasi, jumlah, tanggal, keterangan });
            const msg = res?.meta?.message || res?.message || 'Transaksi mutasi berhasil disimpan.';
            Notify.success(msg);

            const jmlInput = this.querySelector('#mut-jumlah');
            const ketInput = this.querySelector('#mut-ket');
            if (jmlInput) jmlInput.value = '1';
            if (ketInput) ketInput.value = '';
            await this.#loadData();
        } catch (err) {
            Notify.error(err.message);
        }
    }

    async #loadData() {
        const filters = this.#getActiveFilters();
        this.#updateExportLinks(filters);

        const cachedMutasi = ApiService.getCached('/mutasi', filters);
        const cachedBarang = ApiService.getCached('/barang');

        if (cachedBarang) this.#populateBarangSelect(cachedBarang);
        if (cachedMutasi) this.#renderRows(cachedMutasi);

        try {
            const [mutasis, barangs] = await Promise.all([
                ApiService.get('/mutasi', filters),
                ApiService.get('/barang')
            ]);
            this.#populateBarangSelect(barangs);
            this.#renderRows(mutasis);
        } catch (err) {
            Notify.error(err.message);
        }
    }

    mounted() {
        this.#loadData();
    }

    render() {
        const canMutate = this.#canMutate();
        const canExport = this.#canExport();
        const today = new Date().toISOString().slice(0, 10);

        return h(
            'authenticated-layout',
            { 'header-title': 'Mutasi Stok & Jejak Audit' },
            // Form Input Transaksi Mutasi
            canMutate
                ? h(
                    'div',
                    { className: 'breeze-card' },
                    h(
                        'div',
                        { className: 'card-toolbar' },
                        h('h3', { className: 'card-section-title' }, 'Catat Transaksi Mutasi & Stock Opname')
                    ),
                    h(
                        'form',
                        { id: 'form-mutasi', onSubmit: (e) => this.#handleSubmit(e) },
                        h(
                            'div',
                            { className: 'form-grid-4' },
                            h(
                                'div',
                                { className: 'form-group' },
                                h('label', { htmlFor: 'mut-barang', className: 'input-label' }, 'Pilih Barang'),
                                h('select', { id: 'mut-barang', className: 'text-input' })
                            ),
                            h(
                                'div',
                                { className: 'form-group' },
                                h('label', { htmlFor: 'mut-jenis', className: 'input-label' }, 'Jenis Mutasi'),
                                h(
                                    'select',
                                    {
                                        id: 'mut-jenis',
                                        className: 'text-input',
                                        onChange: (e) => {
                                            const lbl = this.querySelector('#lbl-mut-jumlah');
                                            if (lbl) {
                                                lbl.textContent = e.target.value === 'opname'
                                                    ? 'Stok Fisik Aktual'
                                                    : 'Jumlah Unit';
                                            }
                                        }
                                    },
                                    h('option', { value: 'masuk' }, '+ Barang Masuk'),
                                    h('option', { value: 'keluar' }, '- Barang Keluar'),
                                    h('option', { value: 'opname' }, 'Penyesuaian Stock Opname')
                                )
                            ),
                            h(
                                'div',
                                { className: 'form-group' },
                                h('label', { id: 'lbl-mut-jumlah', htmlFor: 'mut-jumlah', className: 'input-label' }, 'Jumlah Unit'),
                                h('input', { id: 'mut-jumlah', type: 'number', className: 'text-input', value: '1', required: true })
                            ),
                            h(
                                'div',
                                { className: 'form-group' },
                                h('label', { htmlFor: 'mut-tanggal', className: 'input-label' }, 'Tanggal Transaksi'),
                                h('input', { id: 'mut-tanggal', type: 'date', className: 'text-input', value: today, required: true })
                            )
                        ),
                        h(
                            'div',
                            { className: 'form-group' },
                            h('label', { htmlFor: 'mut-ket', className: 'input-label' }, 'Keterangan'),
                            h('input', { id: 'mut-ket', type: 'text', className: 'text-input', required: true })
                        ),
                        h('button', { type: 'submit', className: 'btn btn-primary' }, 'Simpan Transaksi')
                    )
                )
                : null,

            // Riwayat Mutasi & Filter
            h(
                'div',
                { className: 'breeze-card' },
                h(
                    'div',
                    { className: 'card-toolbar' },
                    h('h3', { className: 'card-section-title' }, 'Riwayat Transaksi Mutasi & Jejak Audit'),
                    canExport
                        ? h(
                            'div',
                            { className: 'card-actions' },
                            h(
                                'a',
                                {
                                    id: 'link-export-mut-excel',
                                    href: ApiService.buildUrl('/mutasi/export-excel'),
                                    target: '_blank',
                                    className: 'btn btn-secondary'
                                },
                                'Export Excel'
                            ),
                            h(
                                'a',
                                {
                                    id: 'link-export-mut-pdf',
                                    href: ApiService.buildUrl('/mutasi/export-pdf'),
                                    target: '_blank',
                                    className: 'btn btn-secondary'
                                },
                                'Export PDF'
                            )
                        )
                        : null
                ),

                h(
                    'div',
                    { className: 'filter-bar' },
                    h(
                        'div',
                        { className: 'filter-row' },
                        h(
                            'div',
                            { className: 'filter-search' },
                            h('input', {
                                type: 'text',
                                id: 'filter-mut-search',
                                className: 'text-input',
                                placeholder: 'Cari kode transaksi, barang, atau petugas...',
                                onInput: () => {
                                    clearTimeout(this.#debounceTimer);
                                    this.#debounceTimer = setTimeout(() => this.#loadData(), 220);
                                }
                            })
                        ),
                        h(
                            'div',
                            { style: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } },
                            h('span', { style: { fontSize: '0.8rem', fontWeight: '600', color: '#4b5563' } }, 'Periode:'),
                            h('input', {
                                type: 'date',
                                id: 'filter-mut-from',
                                className: 'text-input',
                                style: { width: 'auto' },
                                onChange: () => this.#loadData()
                            }),
                            h('span', { style: { color: '#6b7280' } }, 's/d'),
                            h('input', {
                                type: 'date',
                                id: 'filter-mut-to',
                                className: 'text-input',
                                style: { width: 'auto' },
                                onChange: () => this.#loadData()
                            })
                        )
                    ),
                    h(
                        'div',
                        { className: 'filter-row' },
                        h(
                            'div',
                            { className: 'filter-checkbox-group' },
                            h(
                                'label',
                                { className: 'filter-chip' },
                                h('input', { type: 'checkbox', id: 'filter-mut-masuk', value: 'masuk', onChange: () => this.#loadData() }),
                                h('span', null, 'Barang Masuk')
                            ),
                            h(
                                'label',
                                { className: 'filter-chip' },
                                h('input', { type: 'checkbox', id: 'filter-mut-keluar', value: 'keluar', onChange: () => this.#loadData() }),
                                h('span', null, 'Barang Keluar')
                            ),
                            h(
                                'label',
                                { className: 'filter-chip' },
                                h('input', { type: 'checkbox', id: 'filter-mut-opname', value: 'opname', onChange: () => this.#loadData() }),
                                h('span', null, 'Stock Opname')
                            )
                        ),
                        h(
                            'button',
                            {
                                type: 'button',
                                className: 'btn btn-secondary btn-sm',
                                onClick: () => {
                                    const s = this.querySelector('#filter-mut-search');
                                    const df = this.querySelector('#filter-mut-from');
                                    const dt = this.querySelector('#filter-mut-to');
                                    const cm = this.querySelector('#filter-mut-masuk');
                                    const ck = this.querySelector('#filter-mut-keluar');
                                    const co = this.querySelector('#filter-mut-opname');
                                    if (s) s.value = '';
                                    if (df) df.value = '';
                                    if (dt) dt.value = '';
                                    if (cm) cm.checked = false;
                                    if (ck) ck.checked = false;
                                    if (co) co.checked = false;
                                    this.#loadData();
                                }
                            },
                            'Reset Filter'
                        )
                    )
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
                                h('th', null, 'Tanggal'),
                                h('th', null, 'Barang'),
                                h('th', null, 'Jenis Mutasi'),
                                h('th', null, 'Perubahan Stok'),
                                h('th', null, 'Keterangan'),
                                h('th', null, 'Pelaksana')
                            )
                        ),
                        h('tbody', { id: 'tbody-mutasi' })
                    )
                )
            )
        );
    }
}

if (!customElements.get('page-admin-mutasi')) {
    customElements.define('page-admin-mutasi', MutasiPage);
}
