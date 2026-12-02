/**
 * BarangPage — Master Data Barang Inventaris (Full-Desktop, 100% Bebas Backtick, & Transisi Instan)
 * resources/js/pages/Admin/BarangPage.js
 */

import { BaseComponent } from '../../core/component.js';
import { h, mountDom } from '../../core/dom.js';
import { Notify } from '../../core/notify.js';
import { ApiService } from '../../services/ApiService.js';
import { authStore } from '../../state/authStore.js';
import '../../layouts/AuthenticatedLayout.js';
import '../../components/Modal.js';

export class BarangPage extends BaseComponent {
    #barangs = [];
    #kategoris = [];
    #satuans = [];
    #debounceTimer = null;

    #isAdmin() {
        return authStore.getState().user?.role === 'Admin';
    }

    #canExport() {
        const role = authStore.getState().user?.role || '';
        return role === 'Admin' || role === 'Pimpinan';
    }

    #getActiveFilters() {
        const search = this.querySelector('#filter-brg-search')?.value.trim() || '';
        const kategori_id = this.querySelector('#filter-brg-kategori')?.value || '';
        const stok_kritis = this.querySelector('#filter-brg-kritis')?.checked ? '1' : '';
        const stok_aman = this.querySelector('#filter-brg-aman')?.checked ? '1' : '';
        const sortRaw = this.querySelector('#filter-brg-sort')?.value || 'id:asc';
        const [sort_by, sort_direction] = sortRaw.split(':');

        return { search, kategori_id, stok_kritis, stok_aman, sort_by, sort_direction };
    }

    #updateExportLinks(filters) {
        const btnExcel = this.querySelector('#link-export-brg-excel');
        const btnPdf = this.querySelector('#link-export-brg-pdf');
        if (btnExcel) btnExcel.href = ApiService.buildUrl('/barang/export-excel', filters);
        if (btnPdf) btnPdf.href = ApiService.buildUrl('/barang/export-pdf', filters);
    }

    #populateMasterSelects(kategoris, satuans) {
        const selKat = this.querySelector('#brg-kategori');
        const selSat = this.querySelector('#brg-satuan');
        const filterKat = this.querySelector('#filter-brg-kategori');

        if (selKat) {
            mountDom(
                selKat,
                kategoris.map(k => h('option', { value: String(k.id) }, k.nama_kategori + ' (' + k.kode_kategori + ')'))
            );
        }
        if (selSat) {
            mountDom(
                selSat,
                satuans.map(s => h('option', { value: String(s.id) }, s.nama_satuan + ' (' + s.kode_satuan + ')'))
            );
        }
        if (filterKat) {
            const currentVal = filterKat.value;
            mountDom(
                filterKat,
                [
                    h('option', { value: '' }, 'Semua Kategori'),
                    ...kategoris.map(k => h('option', { value: String(k.id) }, k.nama_kategori))
                ]
            );
            filterKat.value = currentVal;
        }
    }

    #renderRows(barangs) {
        const tbody = this.querySelector('#tbody-barang');
        if (!tbody) return;

        const isAdmin = this.#isAdmin();

        if (!Array.isArray(barangs) || barangs.length === 0) {
            mountDom(
                tbody,
                h(
                    'tr',
                    null,
                    h(
                        'td',
                        { colSpan: isAdmin ? '7' : '6', style: { textAlign: 'center', color: '#6b7280', padding: '20px' } },
                        'Tidak ada data barang yang sesuai dengan filter.'
                    )
                )
            );
            return;
        }

        mountDom(
            tbody,
            barangs.map(b => {
                const isKritis = Number(b.stok) <= Number(b.minimum_stok);
                return h(
                    'tr',
                    { style: isKritis ? { background: '#fef2f2' } : null },
                    h('td', null, h('code', null, b.sku)),
                    h('td', null, h('strong', null, b.nama_barang)),
                    h('td', null, b.nama_kategori),
                    h('td', null, h('strong', null, String(b.stok)), ' ' + (b.kode_satuan || '')),
                    h('td', null, b.minimum_stok + ' ' + (b.kode_satuan || '')),
                    h(
                        'td',
                        null,
                        h(
                            'span',
                            {
                                className: 'role-badge',
                                style: {
                                    background: isKritis ? '#fee2e2' : '#dcfce7',
                                    color: isKritis ? '#991b1b' : '#166534'
                                }
                            },
                            isKritis ? 'Stok Kritis' : 'Aman'
                        )
                    ),
                    isAdmin
                        ? h(
                            'td',
                            null,
                            h(
                                'div',
                                { style: { display: 'flex', gap: '6px' } },
                                h(
                                    'button',
                                    {
                                        type: 'button',
                                        className: 'btn btn-secondary btn-sm',
                                        onClick: () => this.#openEditModal(b)
                                    },
                                    'Edit'
                                ),
                                h(
                                    'button',
                                    {
                                        type: 'button',
                                        className: 'btn btn-danger btn-sm',
                                        onClick: () => this.#handleDelete(b.id)
                                    },
                                    'Hapus'
                                )
                            )
                        )
                        : null
                );
            })
        );
    }

    #openCreateModal() {
        const modal = this.querySelector('#barang-modal');
        const form = this.querySelector('#form-barang');
        const modalTitle = this.querySelector('#modal-brg-title');
        const stokGroup = this.querySelector('#group-stok-awal');

        if (form) form.reset();
        const idInput = this.querySelector('#brg-id');
        const stokInput = this.querySelector('#brg-stok');
        const minInput = this.querySelector('#brg-min');
        if (idInput) idInput.value = '';
        if (stokInput) stokInput.value = '0';
        if (minInput) minInput.value = '5';
        if (stokGroup) stokGroup.style.display = 'block';
        if (modalTitle) modalTitle.textContent = 'Tambah Master Barang';
        if (modal) modal.open();
    }

    #openEditModal(brg) {
        const modal = this.querySelector('#barang-modal');
        const modalTitle = this.querySelector('#modal-brg-title');
        const stokGroup = this.querySelector('#group-stok-awal');
        if (!brg || !modal) return;

        this.querySelector('#brg-id').value = brg.id;
        this.querySelector('#brg-sku').value = brg.sku;
        this.querySelector('#brg-nama').value = brg.nama_barang;
        this.querySelector('#brg-kategori').value = brg.kategori_id;
        this.querySelector('#brg-satuan').value = brg.satuan_id;
        this.querySelector('#brg-min').value = brg.minimum_stok;
        if (stokGroup) stokGroup.style.display = 'none';
        if (modalTitle) modalTitle.textContent = 'Ubah Master Barang';
        modal.open();
    }

    async #handleDelete(id) {
        if (!confirm('Hapus master barang ini?')) return;
        try {
            await ApiService.post('/barang/delete', { id });
            Notify.success('Master barang berhasil dihapus.');
            await this.#loadData();
        } catch (err) {
            Notify.error(err.message);
        }
    }

    async #handleSubmit(e) {
        e.preventDefault();
        const modal = this.querySelector('#barang-modal');
        const id = this.querySelector('#brg-id')?.value || '';
        const sku = this.querySelector('#brg-sku')?.value.trim() || '';
        const nama_barang = this.querySelector('#brg-nama')?.value.trim() || '';
        const kategori_id = this.querySelector('#brg-kategori')?.value || '';
        const satuan_id = this.querySelector('#brg-satuan')?.value || '';
        const stok = this.querySelector('#brg-stok')?.value || '0';
        const minimum_stok = this.querySelector('#brg-min')?.value || '5';

        try {
            if (id) {
                await ApiService.post('/barang/update', { id, sku, nama_barang, kategori_id, satuan_id, minimum_stok });
                Notify.success('Data barang berhasil diperbarui.');
            } else {
                await ApiService.post('/barang', { sku, nama_barang, kategori_id, satuan_id, stok, minimum_stok });
                Notify.success('Master barang baru berhasil ditambahkan.');
            }
            if (modal) modal.close();
            await this.#loadData();
        } catch (err) {
            Notify.error(err.message);
        }
    }

    async #loadData() {
        const filters = this.#getActiveFilters();
        this.#updateExportLinks(filters);

        const cachedKat = ApiService.getCached('/kategori');
        const cachedSat = ApiService.getCached('/satuan');
        const cachedBrg = ApiService.getCached('/barang', filters);

        if (cachedKat && cachedSat && this.#kategoris.length === 0) {
            this.#kategoris = cachedKat;
            this.#satuans = cachedSat;
            this.#populateMasterSelects(this.#kategoris, this.#satuans);
        }
        if (cachedBrg) {
            this.#barangs = cachedBrg;
            this.#renderRows(this.#barangs);
        }

        try {
            if (this.#kategoris.length === 0) {
                const [kategoris, satuans] = await Promise.all([
                    ApiService.get('/kategori'),
                    ApiService.get('/satuan')
                ]);
                this.#kategoris = Array.isArray(kategoris) ? kategoris : [];
                this.#satuans = Array.isArray(satuans) ? satuans : [];
                this.#populateMasterSelects(this.#kategoris, this.#satuans);
            }

            const barangs = await ApiService.get('/barang', filters);
            this.#barangs = Array.isArray(barangs) ? barangs : [];
            this.#renderRows(this.#barangs);
        } catch (err) {
            Notify.error(err.message);
        }
    }

    mounted() {
        this.#loadData();
    }

    render() {
        const isAdmin = this.#isAdmin();
        const canExport = this.#canExport();

        return [
            h(
                'authenticated-layout',
                { 'header-title': 'Master Data Barang' },
                h(
                    'div',
                    { className: 'breeze-card' },
                    h(
                        'div',
                        { className: 'card-toolbar' },
                        h('h3', { className: 'card-section-title' }, 'Daftar Master Barang'),
                        h(
                            'div',
                            { className: 'card-actions' },
                            canExport
                                ? [
                                    h(
                                        'a',
                                        {
                                            id: 'link-export-brg-excel',
                                            href: ApiService.buildUrl('/barang/export-excel'),
                                            target: '_blank',
                                            className: 'btn btn-secondary'
                                        },
                                        'Export Excel'
                                    ),
                                    h(
                                        'a',
                                        {
                                            id: 'link-export-brg-pdf',
                                            href: ApiService.buildUrl('/barang/export-pdf'),
                                            target: '_blank',
                                            className: 'btn btn-secondary'
                                        },
                                        'Export PDF'
                                    )
                                ]
                                : null,
                            isAdmin
                                ? h(
                                    'button',
                                    {
                                        type: 'button',
                                        className: 'btn btn-primary',
                                        onClick: () => this.#openCreateModal()
                                    },
                                    '+ Tambah Barang'
                                )
                                : null
                        )
                    ),

                    // Filter Bar Bersih Tanpa Placeholder Berlebihan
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
                                    id: 'filter-brg-search',
                                    className: 'text-input',
                                    placeholder: 'Cari SKU atau nama barang...',
                                    onInput: () => {
                                        clearTimeout(this.#debounceTimer);
                                        this.#debounceTimer = setTimeout(() => this.#loadData(), 220);
                                    }
                                })
                            ),
                            h(
                                'div',
                                { className: 'filter-select' },
                                h(
                                    'select',
                                    {
                                        id: 'filter-brg-kategori',
                                        className: 'text-input',
                                        onChange: () => this.#loadData()
                                    },
                                    h('option', { value: '' }, 'Semua Kategori')
                                )
                            ),
                            h(
                                'div',
                                { className: 'filter-select' },
                                h(
                                    'select',
                                    {
                                        id: 'filter-brg-sort',
                                        className: 'text-input',
                                        onChange: () => this.#loadData()
                                    },
                                    h('option', { value: 'id:asc' }, 'Urutan Default'),
                                    h('option', { value: 'nama_barang:asc' }, 'Nama Barang (A-Z)'),
                                    h('option', { value: 'stok:asc' }, 'Stok Terendah'),
                                    h('option', { value: 'stok:desc' }, 'Stok Tertinggi')
                                )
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
                                    h('input', {
                                        type: 'checkbox',
                                        id: 'filter-brg-kritis',
                                        value: '1',
                                        onChange: () => this.#loadData()
                                    }),
                                    h('span', null, 'Stok Kritis')
                                ),
                                h(
                                    'label',
                                    { className: 'filter-chip' },
                                    h('input', {
                                        type: 'checkbox',
                                        id: 'filter-brg-aman',
                                        value: '1',
                                        onChange: () => this.#loadData()
                                    }),
                                    h('span', null, 'Stok Aman')
                                )
                            ),
                            h(
                                'button',
                                {
                                    type: 'button',
                                    className: 'btn btn-secondary btn-sm',
                                    onClick: () => {
                                        const s = this.querySelector('#filter-brg-search');
                                        const k = this.querySelector('#filter-brg-kategori');
                                        const so = this.querySelector('#filter-brg-sort');
                                        const ck = this.querySelector('#filter-brg-kritis');
                                        const ca = this.querySelector('#filter-brg-aman');
                                        if (s) s.value = '';
                                        if (k) k.value = '';
                                        if (so) so.value = 'id:asc';
                                        if (ck) ck.checked = false;
                                        if (ca) ca.checked = false;
                                        this.#loadData();
                                    }
                                },
                                'Reset Filter'
                            )
                        )
                    ),

                    // Tabel Data Responsif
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
                                    h('th', null, 'Kode SKU'),
                                    h('th', null, 'Nama Barang'),
                                    h('th', null, 'Kategori'),
                                    h('th', null, 'Stok Saat Ini'),
                                    h('th', null, 'Min. Stok'),
                                    h('th', null, 'Status'),
                                    isAdmin ? h('th', null, 'Aksi') : null
                                )
                            ),
                            h('tbody', { id: 'tbody-barang' })
                        )
                    )
                )
            ),

            // Modal Form Barang di luar layout
            h(
                'app-modal',
                { id: 'barang-modal' },
                h('h3', { id: 'modal-brg-title', style: { marginBottom: '16px', fontSize: '1.15rem', fontWeight: '700' } }, 'Tambah Master Barang'),
                h(
                    'form',
                    { id: 'form-barang', onSubmit: (e) => this.#handleSubmit(e) },
                    h('input', { type: 'hidden', id: 'brg-id', value: '' }),
                    h(
                        'div',
                        { className: 'form-group' },
                        h('label', { htmlFor: 'brg-sku', className: 'input-label' }, 'Kode SKU'),
                        h('input', { id: 'brg-sku', type: 'text', className: 'text-input', required: true })
                    ),
                    h(
                        'div',
                        { className: 'form-group' },
                        h('label', { htmlFor: 'brg-nama', className: 'input-label' }, 'Nama Barang'),
                        h('input', { id: 'brg-nama', type: 'text', className: 'text-input', required: true })
                    ),
                    h(
                        'div',
                        { className: 'form-grid-2' },
                        h(
                            'div',
                            { className: 'form-group' },
                            h('label', { htmlFor: 'brg-kategori', className: 'input-label' }, 'Kategori'),
                            h('select', { id: 'brg-kategori', className: 'text-input' })
                        ),
                        h(
                            'div',
                            { className: 'form-group' },
                            h('label', { htmlFor: 'brg-satuan', className: 'input-label' }, 'Satuan Hitung'),
                            h('select', { id: 'brg-satuan', className: 'text-input' })
                        )
                    ),
                    h(
                        'div',
                        { className: 'form-grid-2' },
                        h(
                            'div',
                            { id: 'group-stok-awal', className: 'form-group' },
                            h('label', { htmlFor: 'brg-stok', className: 'input-label' }, 'Stok Awal'),
                            h('input', { id: 'brg-stok', type: 'number', className: 'text-input', value: '0', required: true })
                        ),
                        h(
                            'div',
                            { className: 'form-group' },
                            h('label', { htmlFor: 'brg-min', className: 'input-label' }, 'Batas Minimum Stok'),
                            h('input', { id: 'brg-min', type: 'number', className: 'text-input', value: '5', required: true })
                        )
                    ),
                    h(
                        'div',
                        { style: { display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '18px' } },
                        h(
                            'button',
                            {
                                type: 'button',
                                className: 'btn btn-secondary',
                                onClick: () => {
                                    const modal = this.querySelector('#barang-modal');
                                    if (modal) modal.close();
                                }
                            },
                            'Batal'
                        ),
                        h('button', { type: 'submit', className: 'btn btn-primary' }, 'Simpan')
                    )
                )
            )
        ];
    }
}

if (!customElements.get('page-admin-barang')) {
    customElements.define('page-admin-barang', BarangPage);
}
