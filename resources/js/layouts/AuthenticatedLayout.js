/**
 * AuthenticatedLayout — Sidebar Interaktif Bergaya Welcome + Full-Desktop Workspace (100% Bebas Backtick)
 * resources/js/layouts/AuthenticatedLayout.js
 */

import { BaseComponent } from '../core/component.js';
import { h } from '../core/dom.js';
import { Router } from '../core/router.js';
import { authStore, authActions } from '../state/authStore.js';
import { ApiService } from '../services/ApiService.js';
import '../components/ApplicationLogo.js';

export class AuthenticatedLayout extends BaseComponent {
    #sidebarOpen = false;

    #getNavItems(role) {
        if (role === 'Admin') {
            return [
                { href: '/admin/dashboard', label: 'Dashboard', caption: 'Ringkasan stok & audit' },
                { href: '/admin/barang', label: 'Master Barang', caption: 'SKU, stok, & batas minimum' },
                { href: '/admin/klasifikasi', label: 'Kategori & Satuan', caption: 'Klasifikasi & unit hitung' },
                { href: '/admin/mutasi', label: 'Mutasi Stok', caption: 'Masuk, keluar, & opname' },
                { href: '/admin/users', label: 'Kelola Pengguna', caption: 'Akun & hak akses role' }
            ];
        }
        if (role === 'Petugas') {
            return [
                { href: '/petugas/dashboard', label: 'Dashboard', caption: 'Pantau stok & mutasi' },
                { href: '/admin/mutasi', label: 'Transaksi Mutasi', caption: 'Masuk, keluar, & opname' },
                { href: '/admin/barang', label: 'Daftar Barang', caption: 'Cek ketersediaan stok' }
            ];
        }
        if (role === 'Pimpinan') {
            return [
                { href: '/pimpinan/dashboard', label: 'Dashboard Eksekutif', caption: 'Analitik & stok kritis' },
                { href: '/admin/barang', label: 'Stok Inventaris', caption: 'Pantau & cetak laporan' },
                { href: '/admin/mutasi', label: 'Audit Mutasi', caption: 'Jejak transaksi & export' }
            ];
        }
        return [];
    }

    #setSidebarOpen(open) {
        this.#sidebarOpen = Boolean(open);
        const sidebar = this.querySelector('#app-sidebar');
        const backdrop = this.querySelector('#app-sidebar-backdrop');
        const trigger = this.querySelector('#btn-sidebar-toggle');

        if (sidebar) sidebar.classList.toggle('is-open', this.#sidebarOpen);
        if (backdrop) backdrop.classList.toggle('is-open', this.#sidebarOpen);
        if (trigger) trigger.setAttribute('aria-expanded', this.#sidebarOpen ? 'true' : 'false');
    }

    async #handleLogout(e) {
        e.preventDefault();
        try {
            await ApiService.post('/logout');
        } catch (_) {}
        ApiService.clearCache();
        authActions.clearUser();
        Router.navigate('/login');
    }

    mounted() {
        const onKeyDown = (e) => {
            if (e.key === 'Escape' && this.#sidebarOpen) {
                this.#setSidebarOpen(false);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        this.addSubscription(() => window.removeEventListener('keydown', onKeyDown));
    }

    render() {
        const state = authStore.getState();
        const user = state.user || { name: 'Pengguna', username: '', role: '', email: '' };
        const headerTitle = this.getAttribute('header-title') || 'Dashboard';
        const currentPath = window.location.pathname;
        const navItems = this.#getNavItems(user.role);
        const slotChildren = Array.from(this.childNodes);

        return h(
            'div',
            { className: 'app-shell' },
            // Backdrop Sidebar untuk Mobile / Tablet
            h('div', {
                id: 'app-sidebar-backdrop',
                className: 'app-sidebar-backdrop',
                onClick: () => this.#setSidebarOpen(false)
            }),

            // Sidebar Kiri Bergaya Welcome Drawer
            h(
                'aside',
                {
                    id: 'app-sidebar',
                    className: 'app-sidebar',
                    'aria-label': 'Navigasi Utama'
                },
                // Brand Header + Live Dot
                h(
                    'div',
                    { className: 'sidebar-brand-box' },
                    h(
                        'div',
                        { className: 'sidebar-brand-top' },
                        h(
                            'a',
                            { href: '/', style: { textDecoration: 'none', display: 'flex', alignItems: 'center' } },
                            h('app-logo', { size: '34', 'with-text': true })
                        ),
                        h(
                            'button',
                            {
                                type: 'button',
                                className: 'sidebar-close-btn',
                                'aria-label': 'Tutup Menu',
                                onClick: () => this.#setSidebarOpen(false)
                            },
                            '×'
                        )
                    ),
                    h(
                        'div',
                        { className: 'sidebar-live-pill' },
                        h('span', { className: 'live-dot' }),
                        h('span', null, 'Portal Aktif • ' + (user.role || 'User'))
                    )
                ),

                // Daftar Menu Interaktif Bernomor (01, 02, ...)
                h(
                    'nav',
                    { className: 'sidebar-nav' },
                    navItems.map((item, idx) => {
                        const isActive = currentPath.includes(item.href);
                        return h(
                            'a',
                            {
                                href: item.href,
                                className: 'sidebar-nav-item' + (isActive ? ' is-active' : ''),
                                'data-spotlight': true,
                                onClick: () => this.#setSidebarOpen(false)
                            },
                            h(
                                'div',
                                { className: 'sidebar-item-left' },
                                h('span', { className: 'sidebar-item-index' }, String(idx + 1).padStart(2, '0')),
                                h(
                                    'div',
                                    { className: 'sidebar-item-text' },
                                    h('div', { className: 'sidebar-item-label' }, item.label),
                                    h('div', { className: 'sidebar-item-caption' }, item.caption)
                                )
                            ),
                            h('span', { className: 'sidebar-link-arrow', 'aria-hidden': 'true' }, '→')
                        );
                    })
                ),

                // Footer Sidebar: Profil User & Tombol Logout
                h(
                    'div',
                    { className: 'sidebar-footer' },
                    h(
                        'div',
                        { className: 'sidebar-user-card' },
                        h('div', { className: 'sidebar-user-name' }, user.name),
                        h('div', { className: 'sidebar-user-meta' }, '@' + (user.username || user.name) + ' • ' + user.email)
                    ),
                    h(
                        'button',
                        {
                            type: 'button',
                            className: 'sidebar-logout-btn',
                            onClick: (e) => this.#handleLogout(e)
                        },
                        h('span', null, 'Keluar (Log Out)'),
                        h('span', { 'aria-hidden': 'true' }, '→')
                    )
                )
            ),

            // Area Workspace Kanan (Full Width)
            h(
                'div',
                { className: 'app-workspace' },
                h(
                    'header',
                    { className: 'breeze-header' },
                    h(
                        'div',
                        { className: 'breeze-header-inner' },
                        h(
                            'div',
                            { className: 'header-left-group' },
                            h(
                                'button',
                                {
                                    type: 'button',
                                    id: 'btn-sidebar-toggle',
                                    className: 'icon-trigger sidebar-mobile-trigger',
                                    'aria-label': 'Buka Menu Navigasi',
                                    'aria-expanded': 'false',
                                    onClick: () => this.#setSidebarOpen(!this.#sidebarOpen)
                                },
                                h(
                                    'span',
                                    { className: 'menu-bars', 'aria-hidden': 'true' },
                                    h('span', { className: 'bar' }),
                                    h('span', { className: 'bar' })
                                ),
                                h('span', { className: 'trigger-text' }, 'MENU')
                            ),
                            h('h1', { className: 'breeze-header-title' }, headerTitle)
                        ),
                        user.role
                            ? h('span', { className: 'role-badge role-' + user.role.toLowerCase() }, 'Hak Akses: ' + user.role)
                            : null
                    )
                ),
                h('main', { className: 'breeze-main' }, slotChildren)
            )
        );
    }
}

if (!customElements.get('authenticated-layout')) {
    customElements.define('authenticated-layout', AuthenticatedLayout);
}
