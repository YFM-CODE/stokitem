/**
 * PublicNavbar Layout Component — Header Navigasi Publik (Bebas Backtick)
 * resources/js/layouts/PublicNavbar.js
 */

import { BaseComponent } from '../core/component.js';
import { h } from '../core/dom.js';
import { config } from '../config/app.js';
import { uiStore, uiActions } from '../state/uiStore.js';
import { authStore, authActions } from '../state/authStore.js';
import { NavigationRepository } from '../repositories/NavigationRepository.js';
import '../components/ApplicationLogo.js';

export class PublicNavbar extends BaseComponent {
    mounted() {
        const header = this.querySelector('#public-site-header');
        const drawerBtn = this.querySelector('#btn-toggle-drawer');

        if (header) {
            let lastScrollY = window.scrollY;
            let ticking = false;

            const updateScroll = () => {
                const currentY = window.scrollY;
                const isScrolled = currentY > (config.scrollThreshold || 24);
                const isHidden = currentY > 380 && currentY > lastScrollY + 8 && !uiStore.getState().isDrawerOpen;

                header.classList.toggle('is-scrolled', isScrolled);
                header.classList.toggle('is-hidden', isHidden);

                lastScrollY = currentY > 0 ? currentY : 0;
                ticking = false;
            };

            const onScroll = () => {
                if (!ticking) {
                    window.requestAnimationFrame(updateScroll);
                    ticking = true;
                }
            };

            updateScroll();
            window.addEventListener('scroll', onScroll, { passive: true });
            this.addSubscription(() => window.removeEventListener('scroll', onScroll));
        }

        const unsub = uiStore.subscribe((state) => {
            const labelEl = this.querySelector('#drawer-trigger-text');
            if (labelEl) {
                labelEl.textContent = state.isDrawerOpen ? 'TUTUP' : 'MENU';
            }
            if (drawerBtn) {
                drawerBtn.setAttribute('aria-expanded', state.isDrawerOpen ? 'true' : 'false');
            }
        });
        this.addSubscription(unsub);
    }

    render() {
        const navItems = NavigationRepository.getPrimaryNavigation();
        const authState = authStore.getState();
        const isAuthenticated = authState.isLoggedIn && authState.user;
        const primaryHref = isAuthenticated
            ? authActions.getDashboardPath(authState.user.role)
            : '/login';
        const primaryLabel = isAuthenticated ? 'Dashboard' : 'Masuk ke Sistem';

        return h(
            'header',
            { id: 'public-site-header', className: 'saas-header' },
            h(
                'div',
                { className: 'saas-header-inner' },
                h(
                    'div',
                    { className: 'saas-header-left' },
                    h(
                        'button',
                        {
                            type: 'button',
                            id: 'btn-toggle-drawer',
                            className: 'icon-trigger',
                            'aria-expanded': 'false',
                            'aria-controls': 'primary-navigation-drawer',
                            onClick: () => uiActions.toggleDrawer()
                        },
                        h(
                            'span',
                            { className: 'menu-bars', 'aria-hidden': 'true' },
                            h('span', { className: 'bar' }),
                            h('span', { className: 'bar' })
                        ),
                        h('span', { id: 'drawer-trigger-text', className: 'trigger-text' }, 'MENU')
                    ),
                    h(
                        'a',
                        { href: '/', className: 'saas-brand', 'aria-label': config.appName },
                        h('app-logo', { size: '36', 'with-text': true })
                    )
                ),
                h(
                    'nav',
                    { className: 'saas-nav-menu', 'aria-label': 'Primary Navigation' },
                    navItems.map(item =>
                        h(
                            'a',
                            {
                                href: item.href,
                                className: 'saas-nav-item',
                                onClick: (e) => {
                                    if (item.href.startsWith('#')) {
                                        e.preventDefault();
                                        const targetEl = document.getElementById(item.href.slice(1));
                                        if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });
                                    }
                                }
                            },
                            item.label
                        )
                    )
                ),
                h(
                    'div',
                    { className: 'saas-header-right' },
                    h(
                        'a',
                        { href: primaryHref, className: 'btn-saas-primary' },
                        h('span', null, primaryLabel)
                    )
                )
            )
        );
    }
}

if (!customElements.get('public-navbar')) {
    customElements.define('public-navbar', PublicNavbar);
}
