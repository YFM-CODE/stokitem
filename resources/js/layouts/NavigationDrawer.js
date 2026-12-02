/**
 * NavigationDrawer Layout Component — Slide-out Navigation Drawer (Bebas Backtick)
 * resources/js/layouts/NavigationDrawer.js
 */

import { BaseComponent } from '../core/component.js';
import { h } from '../core/dom.js';
import { config } from '../config/app.js';
import { uiStore, uiActions } from '../state/uiStore.js';
import { NavigationRepository } from '../repositories/NavigationRepository.js';

export class NavigationDrawer extends BaseComponent {
    mounted() {
        const overlay = this.querySelector('#primary-navigation-drawer');

        const onKeyDown = (e) => {
            if (e.key === 'Escape' && uiStore.getState().isDrawerOpen) {
                uiActions.closeDrawer();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        this.addSubscription(() => window.removeEventListener('keydown', onKeyDown));

        const unsub = uiStore.subscribe((state) => {
            if (overlay) {
                overlay.classList.toggle('is-open', Boolean(state.isDrawerOpen));
                overlay.setAttribute('aria-hidden', state.isDrawerOpen ? 'false' : 'true');
            }
        });
        this.addSubscription(unsub);
    }

    render() {
        const navItems = NavigationRepository.getPrimaryNavigation();

        return h(
            'div',
            {
                id: 'primary-navigation-drawer',
                className: 'drawer-overlay',
                'aria-hidden': 'true',
                onClick: () => uiActions.closeDrawer()
            },
            h(
                'aside',
                {
                    className: 'drawer-panel',
                    'aria-label': 'Primary Navigation',
                    onClick: (e) => e.stopPropagation()
                },
                h(
                    'div',
                    { className: 'drawer-header' },
                    h('p', { className: 'drawer-overline' }, config.brandSubtitle),
                    h(
                        'button',
                        {
                            type: 'button',
                            className: 'icon-trigger',
                            onClick: () => uiActions.closeDrawer()
                        },
                        'TUTUP ×'
                    )
                ),
                h(
                    'nav',
                    { className: 'drawer-nav' },
                    navItems.map((item, idx) =>
                        h(
                            'a',
                            {
                                href: item.href,
                                className: 'drawer-nav-item',
                                onClick: (e) => {
                                    uiActions.closeDrawer();
                                    if (item.href.startsWith('#')) {
                                        e.preventDefault();
                                        const targetEl = document.getElementById(item.href.slice(1));
                                        if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });
                                    }
                                }
                            },
                            h(
                                'div',
                                null,
                                h('span', { className: 'drawer-item-index' }, String(idx + 1).padStart(2, '0')),
                                h('div', { className: 'drawer-item-label' }, item.label),
                                h('div', { className: 'drawer-item-caption' }, item.caption)
                            ),
                            h('span', { className: 'drawer-link-arrow', 'aria-hidden': 'true' }, '→')
                        )
                    )
                ),
                h(
                    'footer',
                    { className: 'drawer-footer' },
                    h('p', { className: 'drawer-footnote' }, config.appName + ' • v' + config.version)
                )
            )
        );
    }
}

if (!customElements.get('navigation-drawer')) {
    customElements.define('navigation-drawer', NavigationDrawer);
}
