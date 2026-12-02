/**
 * KategoriSatuanPage — Master Klasifikasi (Full-Desktop, 100% Responsif, & 0 Backtick)
 * resources/js/pages/Admin/KategoriSatuanPage.js
 */

import { BaseComponent } from '../../core/component.js';
import { h, mountDom } from '../../core/dom.js';
import { Notify } from '../../core/notify.js';
import { ApiService } from '../../services/ApiService.js';
import '../../layouts/AuthenticatedLayout.js';

export class KategoriSatuanPage extends BaseComponent {
    #kategoris = [];
    #satuans = [];

    #renderKategoriRows(kategoris) {
        const tbodyKat = this.querySelector('#tbody-kategori');
        if (!tbodyKat) return;

        if (!Array.isArray(kategoris) || kategoris.length === 0) {
            mountDom(
                tbodyKat,
                h('tr', null, h('td', { colSpan: '4', style: { textAlign: 'center', color: '#6b7280', padding: '16px' } }, 'Belum ada data kategori.'))
            );
            return;
        }

        mountDom(
            tbodyKat,
            kategoris.map(k =>
                h(
                    'tr',
                    null,
                    h('td', null, h('code', null, k.kode_kategori)),
                    h(
                        'td',
                        null,
                        h('strong', null, k.nama_kategori),
                        k.deskripsi ? [h('br'), h('small', { style: { color: '#6b7280' } }, k.deskripsi)] : null
                    ),
                    h('td', null, (k.jumlah_barang || 0) + ' SKU'),
                    h(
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
                                    onClick: () => this.#editKategori(k)
                                },
                                'Edit'
                            ),
                            h(
                                'button',
                                {
                                    type: 'button',
                                    className: 'btn btn-danger btn-sm',
                                    onClick: () => this.#deleteKategori(k.id)
                                },
                                'Hapus'
                            )
                        )
                    )
                )
            )
        );
    }

    #renderSatuanRows(satuans) {
        const tbodySat = this.querySelector('#tbody-satuan');
        if (!tbodySat) return;

        if (!Array.isArray(satuans) || satuans.length === 0) {
            mountDom(
                tbodySat,
                h('tr', null, h('td', { colSpan: '4', style: { textAlign: 'center', color: '#6b7280', padding: '16px' } }, 'Belum ada data satuan.'))
            );
            return;
        }

        mountDom(
            tbodySat,
            satuans.map(s =>
                h(
                    'tr',
                    null,
                    h('td', null, h('code', null, s.kode_satuan)),
                    h(
                        'td',
                        null,
                        h('strong', null, s.nama_satuan),
                        s.keterangan ? [h('br'), h('small', { style: { color: '#6b7280' } }, s.keterangan)] : null
                    ),
                    h('td', null, (s.jumlah_barang || 0) + ' SKU'),
                    h(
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
                                    onClick: () => this.#editSatuan(s)
                                },
                                'Edit'
                            ),
                            h(
                                'button',
                                {
                                    type: 'button',
                                    className: 'btn btn-danger btn-sm',
                                    onClick: () => this.#deleteSatuan(s.id)
                                },
                                'Hapus'
                            )
                        )
                    )
                )
            )
        );
    }

    #editKategori(kat) {
        this.querySelector('#kat-id').value = kat.id;
        this.querySelector('#kat-kode').value = kat.kode_kategori;
        this.querySelector('#kat-nama').value = kat.nama_kategori;
        this.querySelector('#kat-desc').value = kat.deskripsi || '';
        const btnSubmit = this.querySelector('#btn-submit-kat');
        const btnCancel = this.querySelector('#btn-cancel-kat');
        if (btnSubmit) btnSubmit.textContent = 'Simpan Perubahan';
        if (btnCancel) btnCancel.style.display = 'inline-flex';
    }

    #resetKatForm() {
        const formKat = this.querySelector('#form-kategori');
        if (formKat) formKat.reset();
        const katId = this.querySelector('#kat-id');
        if (katId) katId.value = '';
        const btnSubmit = this.querySelector('#btn-submit-kat');
        const btnCancel = this.querySelector('#btn-cancel-kat');
        if (btnSubmit) btnSubmit.textContent = '+ Tambah Kategori';
        if (btnCancel) btnCancel.style.display = 'none';
    }

    async #deleteKategori(id) {
        if (!confirm('Hapus kategori ini?')) return;
        try {
            await ApiService.post('/kategori/delete', { id });
            Notify.success('Kategori berhasil dihapus.');
            await this.#loadData();
        } catch (err) {
            Notify.error(err.message);
        }
    }

    #editSatuan(sat) {
        this.querySelector('#sat-id').value = sat.id;
        this.querySelector('#sat-kode').value = sat.kode_satuan;
        this.querySelector('#sat-nama').value = sat.nama_satuan;
        this.querySelector('#sat-ket').value = sat.keterangan || '';
        const btnSubmit = this.querySelector('#btn-submit-sat');
        const btnCancel = this.querySelector('#btn-cancel-sat');
        if (btnSubmit) btnSubmit.textContent = 'Simpan Perubahan';
        if (btnCancel) btnCancel.style.display = 'inline-flex';
    }

    #resetSatForm() {
        const formSat = this.querySelector('#form-satuan');
        if (formSat) formSat.reset();
        const satId = this.querySelector('#sat-id');
        if (satId) satId.value = '';
        const btnSubmit = this.querySelector('#btn-submit-sat');
        const btnCancel = this.querySelector('#btn-cancel-sat');
        if (btnSubmit) btnSubmit.textContent = '+ Tambah Satuan';
        if (btnCancel) btnCancel.style.display = 'none';
    }

    async #deleteSatuan(id) {
        if (!confirm('Hapus satuan ini?')) return;
        try {
            await ApiService.post('/satuan/delete', { id });
            Notify.success('Satuan berhasil dihapus.');
            await this.#loadData();
        } catch (err) {
            Notify.error(err.message);
        }
    }

    async #submitKategori(e) {
        e.preventDefault();
        const id = this.querySelector('#kat-id')?.value || '';
        const kode_kategori = this.querySelector('#kat-kode')?.value.trim() || '';
        const nama_kategori = this.querySelector('#kat-nama')?.value.trim() || '';
        const deskripsi = this.querySelector('#kat-desc')?.value.trim() || '';
        try {
            if (id) {
                await ApiService.post('/kategori/update', { id, kode_kategori, nama_kategori, deskripsi });
                Notify.success('Kategori berhasil diperbarui.');
            } else {
                await ApiService.post('/kategori', { kode_kategori, nama_kategori, deskripsi });
                Notify.success('Kategori baru berhasil ditambahkan.');
            }
            this.#resetKatForm();
            await this.#loadData();
        } catch (err) {
            Notify.error(err.message);
        }
    }

    async #submitSatuan(e) {
        e.preventDefault();
        const id = this.querySelector('#sat-id')?.value || '';
        const kode_satuan = this.querySelector('#sat-kode')?.value.trim() || '';
        const nama_satuan = this.querySelector('#sat-nama')?.value.trim() || '';
        const keterangan = this.querySelector('#sat-ket')?.value.trim() || '';
        try {
            if (id) {
                await ApiService.post('/satuan/update', { id, kode_satuan, nama_satuan, keterangan });
                Notify.success('Satuan berhasil diperbarui.');
            } else {
                await ApiService.post('/satuan', { kode_satuan, nama_satuan, keterangan });
                Notify.success('Satuan baru berhasil ditambahkan.');
            }
            this.#resetSatForm();
            await this.#loadData();
        } catch (err) {
            Notify.error(err.message);
        }
    }

    async #loadData() {
        const cachedKat = ApiService.getCached('/kategori');
        const cachedSat = ApiService.getCached('/satuan');

        if (cachedKat) {
            this.#kategoris = cachedKat;
            this.#renderKategoriRows(this.#kategoris);
        }
        if (cachedSat) {
            this.#satuans = cachedSat;
            this.#renderSatuanRows(this.#satuans);
        }

        try {
            const [kategoris, satuans] = await Promise.all([
                ApiService.get('/kategori'),
                ApiService.get('/satuan')
            ]);
            this.#kategoris = Array.isArray(kategoris) ? kategoris : [];
            this.#satuans = Array.isArray(satuans) ? satuans : [];
            this.#renderKategoriRows(this.#kategoris);
            this.#renderSatuanRows(this.#satuans);
        } catch (err) {
            Notify.error(err.message);
        }
    }

    mounted() {
        this.#loadData();
    }

    render() {
        return h(
            'authenticated-layout',
            { 'header-title': 'Master Klasifikasi (Kategori & Satuan)' },
            h(
                'div',
                { className: 'dashboard-split-grid' },
                // Kolom 1: Master Kategori
                h(
                    'div',
                    { className: 'breeze-card' },
                    h(
                        'div',
                        { className: 'card-toolbar' },
                        h('h3', { className: 'card-section-title' }, 'Master Kategori Barang')
                    ),
                    h(
                        'form',
                        { id: 'form-kategori', className: 'sub-form-box', onSubmit: (e) => this.#submitKategori(e) },
                        h('input', { type: 'hidden', id: 'kat-id', value: '' }),
                        h(
                            'div',
                            { className: 'form-grid-2' },
                            h(
                                'div',
                                { className: 'form-group' },
                                h('label', { htmlFor: 'kat-kode', className: 'input-label' }, 'Kode Kategori'),
                                h('input', { id: 'kat-kode', type: 'text', className: 'text-input', required: true })
                            ),
                            h(
                                'div',
                                { className: 'form-group' },
                                h('label', { htmlFor: 'kat-nama', className: 'input-label' }, 'Nama Kategori'),
                                h('input', { id: 'kat-nama', type: 'text', className: 'text-input', required: true })
                            )
                        ),
                        h(
                            'div',
                            { className: 'form-group' },
                            h('label', { htmlFor: 'kat-desc', className: 'input-label' }, 'Deskripsi'),
                            h('input', { id: 'kat-desc', type: 'text', className: 'text-input' })
                        ),
                        h(
                            'div',
                            { className: 'card-actions' },
                            h('button', { type: 'submit', id: 'btn-submit-kat', className: 'btn btn-primary' }, '+ Tambah Kategori'),
                            h(
                                'button',
                                {
                                    type: 'button',
                                    id: 'btn-cancel-kat',
                                    className: 'btn btn-secondary',
                                    style: { display: 'none' },
                                    onClick: () => this.#resetKatForm()
                                },
                                'Batal Edit'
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
                                    h('th', null, 'Kode'),
                                    h('th', null, 'Kategori'),
                                    h('th', null, 'Digunakan'),
                                    h('th', null, 'Aksi')
                                )
                            ),
                            h('tbody', { id: 'tbody-kategori' })
                        )
                    )
                ),

                // Kolom 2: Master Satuan
                h(
                    'div',
                    { className: 'breeze-card' },
                    h(
                        'div',
                        { className: 'card-toolbar' },
                        h('h3', { className: 'card-section-title' }, 'Master Satuan Hitung')
                    ),
                    h(
                        'form',
                        { id: 'form-satuan', className: 'sub-form-box', onSubmit: (e) => this.#submitSatuan(e) },
                        h('input', { type: 'hidden', id: 'sat-id', value: '' }),
                        h(
                            'div',
                            { className: 'form-grid-2' },
                            h(
                                'div',
                                { className: 'form-group' },
                                h('label', { htmlFor: 'sat-kode', className: 'input-label' }, 'Kode Satuan'),
                                h('input', { id: 'sat-kode', type: 'text', className: 'text-input', required: true })
                            ),
                            h(
                                'div',
                                { className: 'form-group' },
                                h('label', { htmlFor: 'sat-nama', className: 'input-label' }, 'Nama Satuan'),
                                h('input', { id: 'sat-nama', type: 'text', className: 'text-input', required: true })
                            )
                        ),
                        h(
                            'div',
                            { className: 'form-group' },
                            h('label', { htmlFor: 'sat-ket', className: 'input-label' }, 'Keterangan'),
                            h('input', { id: 'sat-ket', type: 'text', className: 'text-input' })
                        ),
                        h(
                            'div',
                            { className: 'card-actions' },
                            h('button', { type: 'submit', id: 'btn-submit-sat', className: 'btn btn-primary' }, '+ Tambah Satuan'),
                            h(
                                'button',
                                {
                                    type: 'button',
                                    id: 'btn-cancel-sat',
                                    className: 'btn btn-secondary',
                                    style: { display: 'none' },
                                    onClick: () => this.#resetSatForm()
                                },
                                'Batal Edit'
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
                                    h('th', null, 'Kode'),
                                    h('th', null, 'Satuan'),
                                    h('th', null, 'Digunakan'),
                                    h('th', null, 'Aksi')
                                )
                            ),
                            h('tbody', { id: 'tbody-satuan' })
                        )
                    )
                )
            )
        );
    }
}

if (!customElements.get('page-admin-klasifikasi')) {
    customElements.define('page-admin-klasifikasi', KategoriSatuanPage);
}
