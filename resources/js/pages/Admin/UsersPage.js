/**
 * Admin UsersPage — Manajemen Pengguna & Hak Akses (Full-Desktop, 100% Responsif, & 0 Backtick)
 * resources/js/pages/Admin/UsersPage.js
 */

import { BaseComponent } from '../../core/component.js';
import { h, mountDom } from '../../core/dom.js';
import { Notify } from '../../core/notify.js';
import { ApiService } from '../../services/ApiService.js';
import '../../layouts/AuthenticatedLayout.js';
import '../../components/Modal.js';

export class AdminUsersPage extends BaseComponent {
    #users = [];
    #debounceTimer = null;
    #showModalPassword = false;

    #getActiveFilters() {
        const search = this.querySelector('#filter-user-search')?.value.trim() || '';
        const checkedRoles = [];
        if (this.querySelector('#filter-role-admin')?.checked) checkedRoles.push('Admin');
        if (this.querySelector('#filter-role-petugas')?.checked) checkedRoles.push('Petugas');
        if (this.querySelector('#filter-role-pimpinan')?.checked) checkedRoles.push('Pimpinan');

        return {
            search,
            role: checkedRoles.join(',')
        };
    }

    #renderRows(users) {
        const tbody = this.querySelector('#users-table-body');
        if (!tbody) return;

        if (!Array.isArray(users) || users.length === 0) {
            mountDom(
                tbody,
                h(
                    'tr',
                    null,
                    h('td', { colSpan: '5', style: { textAlign: 'center', color: '#6b7280', padding: '20px' } }, 'Tidak ada data pengguna yang sesuai dengan filter.')
                )
            );
            return;
        }

        mountDom(
            tbody,
            users.map(u =>
                h(
                    'tr',
                    null,
                    h('td', null, h('strong', null, u.name)),
                    h('td', null, h('code', null, u.username || '-')),
                    h('td', null, u.email),
                    h('td', null, h('span', { className: 'role-badge role-' + (u.role || '').toLowerCase() }, u.role)),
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
                                    onClick: () => this.#openEditModal(u)
                                },
                                'Edit'
                            ),
                            h(
                                'button',
                                {
                                    type: 'button',
                                    className: 'btn btn-danger btn-sm',
                                    onClick: () => this.#handleDelete(u.id)
                                },
                                'Hapus'
                            )
                        )
                    )
                )
            )
        );
    }

    #openCreateModal() {
        const modal = this.querySelector('#user-modal');
        const form = this.querySelector('#form-user');
        const modalTitle = this.querySelector('#modal-user-title');
        const passInput = this.querySelector('#new-user-password');
        const passNote = this.querySelector('#pass-optional-note');

        if (form) form.reset();
        const idInput = this.querySelector('#user-id');
        if (idInput) idInput.value = '';
        if (passInput) {
            passInput.required = true;
            passInput.type = 'password';
        }
        this.#showModalPassword = false;
        const toggleBtn = this.querySelector('#btn-toggle-user-pass');
        if (toggleBtn) toggleBtn.textContent = 'Lihat';
        if (passNote) passNote.style.display = 'none';
        if (modalTitle) modalTitle.textContent = 'Buat Akun Pengguna Baru';
        if (modal) modal.open();
    }

    #openEditModal(user) {
        const modal = this.querySelector('#user-modal');
        const modalTitle = this.querySelector('#modal-user-title');
        const passInput = this.querySelector('#new-user-password');
        const passNote = this.querySelector('#pass-optional-note');
        if (!user || !modal) return;

        this.querySelector('#user-id').value = user.id;
        this.querySelector('#new-user-name').value = user.name;
        this.querySelector('#new-user-username').value = user.username || '';
        this.querySelector('#new-user-email').value = user.email;
        if (passInput) {
            passInput.value = '';
            passInput.required = false;
            passInput.type = 'password';
        }
        this.#showModalPassword = false;
        const toggleBtn = this.querySelector('#btn-toggle-user-pass');
        if (toggleBtn) toggleBtn.textContent = 'Lihat';
        if (passNote) passNote.style.display = 'block';
        this.querySelector('#new-user-role').value = user.role;
        if (modalTitle) modalTitle.textContent = 'Ubah Akun / Reset Password Pengguna';
        modal.open();
    }

    async #handleDelete(id) {
        if (!confirm('Hapus akun pengguna ini?')) return;
        try {
            await ApiService.post('/users/delete', { id });
            Notify.success('Akun pengguna berhasil dihapus.');
            await this.#loadUsers();
        } catch (err) {
            Notify.error(err.message);
        }
    }

    async #handleSubmit(e) {
        e.preventDefault();
        const modal = this.querySelector('#user-modal');
        const id = this.querySelector('#user-id')?.value || '';
        const name = this.querySelector('#new-user-name')?.value.trim() || '';
        const username = this.querySelector('#new-user-username')?.value.trim() || '';
        const email = this.querySelector('#new-user-email')?.value.trim() || '';
        const password = this.querySelector('#new-user-password')?.value || '';
        const role = this.querySelector('#new-user-role')?.value || 'Petugas';

        try {
            if (id) {
                await ApiService.post('/users/update', { id, name, username, email, password, role });
                Notify.success('Akun pengguna berhasil diperbarui.');
            } else {
                await ApiService.post('/users', { name, username, email, password, role });
                Notify.success('Akun pengguna baru berhasil dibuat.');
            }
            if (modal) modal.close();
            await this.#loadUsers();
        } catch (err) {
            Notify.error(err.message);
        }
    }

    async #loadUsers() {
        const filters = this.#getActiveFilters();
        const cachedUsers = ApiService.getCached('/users', filters);

        if (cachedUsers) {
            this.#users = cachedUsers;
            this.#renderRows(this.#users);
        }

        try {
            const users = await ApiService.get('/users', filters);
            this.#users = Array.isArray(users) ? users : [];
            this.#renderRows(this.#users);
        } catch (err) {
            Notify.error(err.message);
        }
    }

    mounted() {
        this.#loadUsers();
    }

    render() {
        return [
            h(
                'authenticated-layout',
                { 'header-title': 'Kelola Pengguna & Hak Akses' },
                h(
                    'div',
                    { className: 'breeze-card' },
                    h(
                        'div',
                        { className: 'card-toolbar' },
                        h('h3', { className: 'card-section-title' }, 'Daftar Akun Pengguna Sistem'),
                        h(
                            'button',
                            {
                                type: 'button',
                                className: 'btn btn-primary',
                                onClick: () => this.#openCreateModal()
                            },
                            '+ Buat Akun Baru'
                        )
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
                                    id: 'filter-user-search',
                                    className: 'text-input',
                                    placeholder: 'Cari nama, username, atau email...',
                                    onInput: () => {
                                        clearTimeout(this.#debounceTimer);
                                        this.#debounceTimer = setTimeout(() => this.#loadUsers(), 220);
                                    }
                                })
                            ),
                            h(
                                'div',
                                { className: 'filter-checkbox-group' },
                                h(
                                    'label',
                                    { className: 'filter-chip' },
                                    h('input', { type: 'checkbox', id: 'filter-role-admin', value: 'Admin', onChange: () => this.#loadUsers() }),
                                    h('span', null, 'Admin')
                                ),
                                h(
                                    'label',
                                    { className: 'filter-chip' },
                                    h('input', { type: 'checkbox', id: 'filter-role-petugas', value: 'Petugas', onChange: () => this.#loadUsers() }),
                                    h('span', null, 'Petugas')
                                ),
                                h(
                                    'label',
                                    { className: 'filter-chip' },
                                    h('input', { type: 'checkbox', id: 'filter-role-pimpinan', value: 'Pimpinan', onChange: () => this.#loadUsers() }),
                                    h('span', null, 'Pimpinan')
                                )
                            ),
                            h(
                                'button',
                                {
                                    type: 'button',
                                    className: 'btn btn-secondary btn-sm',
                                    onClick: () => {
                                        const s = this.querySelector('#filter-user-search');
                                        const ca = this.querySelector('#filter-role-admin');
                                        const cp = this.querySelector('#filter-role-petugas');
                                        const cpm = this.querySelector('#filter-role-pimpinan');
                                        if (s) s.value = '';
                                        if (ca) ca.checked = false;
                                        if (cp) cp.checked = false;
                                        if (cpm) cpm.checked = false;
                                        this.#loadUsers();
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
                                    h('th', null, 'Nama Lengkap'),
                                    h('th', null, 'Username'),
                                    h('th', null, 'Email'),
                                    h('th', null, 'Peran / Role'),
                                    h('th', null, 'Aksi')
                                )
                            ),
                            h('tbody', { id: 'users-table-body' })
                        )
                    )
                )
            ),

            // Modal Form Pengguna di luar layout
            h(
                'app-modal',
                { id: 'user-modal' },
                h('h3', { id: 'modal-user-title', style: { marginBottom: '16px', fontSize: '1.15rem', fontWeight: '700' } }, 'Buat Akun Pengguna Baru'),
                h(
                    'form',
                    { id: 'form-user', onSubmit: (e) => this.#handleSubmit(e) },
                    h('input', { type: 'hidden', id: 'user-id', value: '' }),
                    h(
                        'div',
                        { className: 'form-group' },
                        h('label', { htmlFor: 'new-user-name', className: 'input-label' }, 'Nama Lengkap'),
                        h('input', { id: 'new-user-name', type: 'text', className: 'text-input', required: true })
                    ),
                    h(
                        'div',
                        { className: 'form-grid-2' },
                        h(
                            'div',
                            { className: 'form-group' },
                            h('label', { htmlFor: 'new-user-username', className: 'input-label' }, 'Username'),
                            h('input', { id: 'new-user-username', type: 'text', className: 'text-input', required: true })
                        ),
                        h(
                            'div',
                            { className: 'form-group' },
                            h('label', { htmlFor: 'new-user-role', className: 'input-label' }, 'Peran (Role)'),
                            h(
                                'select',
                                { id: 'new-user-role', className: 'text-input' },
                                h('option', { value: 'Petugas' }, 'Petugas Gudang'),
                                h('option', { value: 'Pimpinan' }, 'Pimpinan'),
                                h('option', { value: 'Admin' }, 'Admin Sistem')
                            )
                        )
                    ),
                    h(
                        'div',
                        { className: 'form-group' },
                        h('label', { htmlFor: 'new-user-email', className: 'input-label' }, 'Email'),
                        h('input', { id: 'new-user-email', type: 'email', className: 'text-input', required: true })
                    ),
                    h(
                        'div',
                        { className: 'form-group' },
                        h('label', { htmlFor: 'new-user-password', className: 'input-label' }, 'Password'),
                        h(
                            'div',
                            { className: 'password-field-wrapper' },
                            h('input', {
                                id: 'new-user-password',
                                type: 'password',
                                className: 'text-input password-input-field',
                                required: true
                            }),
                            h(
                                'button',
                                {
                                    type: 'button',
                                    id: 'btn-toggle-user-pass',
                                    className: 'password-toggle-btn',
                                    onClick: (e) => {
                                        const passEl = this.querySelector('#new-user-password');
                                        if (!passEl) return;
                                        this.#showModalPassword = !this.#showModalPassword;
                                        passEl.type = this.#showModalPassword ? 'text' : 'password';
                                        e.currentTarget.textContent = this.#showModalPassword ? 'Sembunyikan' : 'Lihat';
                                    }
                                },
                                'Lihat'
                            )
                        ),
                        h(
                            'small',
                            {
                                id: 'pass-optional-note',
                                style: { display: 'none', color: '#6b7280', marginTop: '4px', fontSize: '0.78rem' }
                            },
                            'Kosongkan jika tidak ingin mengubah password.'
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
                                    const modal = this.querySelector('#user-modal');
                                    if (modal) modal.close();
                                }
                            },
                            'Batal'
                        ),
                        h('button', { type: 'submit', className: 'btn btn-primary' }, 'Simpan Akun')
                    )
                )
            )
        ];
    }
}

if (!customElements.get('page-admin-users')) {
    customElements.define('page-admin-users', AdminUsersPage);
}
