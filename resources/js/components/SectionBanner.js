/**
 * SectionBanner Component — Komponen Hero Reusable (Bebas Backtick)
 * resources/js/components/SectionBanner.js
 */

import { BaseComponent } from '../core/component.js';
import { h } from '../core/dom.js';
import { ShowcaseRepository } from '../repositories/ShowcaseRepository.js';
import { authStore, authActions } from '../state/authStore.js';

export class SectionBanner extends BaseComponent {
    render() {
        const hero = ShowcaseRepository.getHeroCampaign();
        const state = authStore.getState();
        const isAuthenticated = state.isLoggedIn && state.user;
        const primaryHref = isAuthenticated
            ? authActions.getDashboardPath(state.user.role)
            : '/login';
        const primaryLabel = isAuthenticated ? 'Buka Dashboard' : 'Masuk ke Sistem';

        return h(
            'section',
            { id: hero.id, className: 'saas-hero' },
            h(
                'div',
                { className: 'saas-container saas-hero-grid' },
                h(
                    'div',
                    { 'data-animate': 'fade-up' },
                    h(
                        'div',
                        { className: 'saas-badge-pill' },
                        h('span', { className: 'live-dot' }),
                        h('span', null, hero.badge)
                    ),
                    h(
                        'h1',
                        { className: 'saas-hero-title' },
                        hero.titlePrefix + ' ',
                        h('span', null, hero.titleHighlight),
                        ' ' + hero.titleSuffix
                    ),
                    h('p', { className: 'saas-hero-subtitle' }, hero.subtitle),
                    h(
                        'ul',
                        { className: 'saas-check-list' },
                        hero.checklists.map(item =>
                            h(
                                'li',
                                null,
                                h('span', { className: 'check-icon' }, '✓'),
                                h('span', null, item)
                            )
                        )
                    ),
                    h(
                        'div',
                        { className: 'saas-hero-actions' },
                        h(
                            'a',
                            { href: primaryHref, className: 'btn-saas-primary' },
                            h('span', null, primaryLabel + ' Sekarang')
                        ),
                        h(
                            'button',
                            {
                                type: 'button',
                                className: 'btn-saas-outline',
                                onClick: () => {
                                    const targetEl = document.getElementById('section-faq');
                                    if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });
                                }
                            },
                            h('span', null, 'Panduan Singkat (FAQ)')
                        )
                    ),
                    h(
                        'div',
                        { className: 'saas-trust-note' },
                        h('span', null, hero.trustNote)
                    )
                ),
                h(
                    'div',
                    {
                        className: 'hero-mockup-wrapper',
                        'data-animate': 'scale-in',
                        style: { '--delay': '0.15s' }
                    },
                    h(
                        'div',
                        { className: 'hero-mockup-card', 'data-spotlight': true },
                        h(
                            'div',
                            { className: 'mockup-top-bar' },
                            h(
                                'div',
                                { className: 'mockup-dots' },
                                h('span', { style: { background: '#ef4444' } }),
                                h('span', { style: { background: '#f59e0b' } }),
                                h('span', { style: { background: '#10b981' } })
                            ),
                            h('span', { className: 'mockup-status-tag' }, hero.telemetry.statusTag)
                        ),
                        h(
                            'div',
                            { className: 'mockup-stats-row' },
                            hero.telemetry.stats.map(st =>
                                h(
                                    'div',
                                    { className: 'mockup-stat-box' },
                                    h('div', { className: 'mockup-stat-label' }, st.label),
                                    h(
                                        'div',
                                        {
                                            className: 'mockup-stat-val',
                                            style: st.accent ? { color: 'var(--saas-primary)' } : null
                                        },
                                        st.value
                                    )
                                )
                            )
                        ),
                        h(
                            'div',
                            { className: 'mockup-bars-box' },
                            h('div', { className: 'mockup-bars-title' }, 'Monitoring Arus Mutasi & Keamanan'),
                            hero.telemetry.bars.map(bar =>
                                h(
                                    'div',
                                    { className: 'mockup-bar-item' },
                                    h(
                                        'div',
                                        { className: 'mockup-bar-head' },
                                        h('span', null, bar.label),
                                        h('span', null, bar.status)
                                    ),
                                    h(
                                        'div',
                                        { className: 'mockup-bar-track' },
                                        h('div', {
                                            className: 'mockup-bar-fill',
                                            style: { width: bar.width, background: bar.color }
                                        })
                                    )
                                )
                            )
                        )
                    )
                )
            )
        );
    }
}

if (!customElements.get('section-banner')) {
    customElements.define('section-banner', SectionBanner);
}
