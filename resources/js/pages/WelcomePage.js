/**
 * WelcomePage — Halaman Depan Publik Ringkas (Tombol Login, Ringkasan Fitur, & Panduan Singkat FAQ)
 * resources/js/pages/WelcomePage.js
 */

import { BaseComponent } from '../core/component.js';
import { h } from '../core/dom.js';
import { config } from '../config/app.js';
import { authStore, authActions } from '../state/authStore.js';
import { ShowcaseRepository } from '../repositories/ShowcaseRepository.js';
import '../layouts/PublicLayout.js';
import '../components/SectionBanner.js';

export class WelcomePage extends BaseComponent {
    render() {
        const authState = authStore.getState();
        const isAuthenticated = authState.isLoggedIn && authState.user;
        const primaryHref = isAuthenticated
            ? authActions.getDashboardPath(authState.user.role)
            : '/login';

        const metrics = ShowcaseRepository.getMetrics();
        const roleTiers = ShowcaseRepository.getRoleTiers();
        const faqs = ShowcaseRepository.getFaqs();

        return h(
            'public-layout',
            null,
            h('section-banner'),

            // Seksi Ringkasan Metrik
            h(
                'section',
                { className: 'saas-metrics-section' },
                h(
                    'div',
                    { className: 'saas-metrics-grid' },
                    metrics.map((m, idx) =>
                        h(
                            'div',
                            {
                                className: 'saas-metric-card',
                                'data-animate': 'fade-up',
                                style: { '--delay': (0.05 + idx * 0.1) + 's' }
                            },
                            h(
                                'div',
                                {
                                    className: 'saas-metric-num',
                                    'data-counter': String(m.counter),
                                    'data-suffix': m.suffix
                                },
                                '0' + m.suffix
                            ),
                            h('div', { className: 'saas-metric-label' }, m.label)
                        )
                    )
                )
            ),

            // Seksi Ringkasan Fitur & Pembagian Peran
            h(
                'section',
                { id: 'section-peran', className: 'saas-section' },
                h(
                    'div',
                    { className: 'saas-section-header', 'data-animate': 'fade-up' },
                    h('h2', { className: 'saas-section-title' }, 'Ringkasan Fitur & Peran Pengguna'),
                    h(
                        'p',
                        { className: 'saas-section-desc' },
                        'Akses sistem disesuaikan dengan tugas masing-masing peran untuk menjaga akurasi data inventaris.'
                    )
                ),
                h(
                    'div',
                    { className: 'tier-grid' },
                    roleTiers.map((tier, idx) =>
                        h(
                            'div',
                            {
                                className: 'tier-card' + (tier.isFeatured ? ' is-featured' : ''),
                                'data-animate': 'fade-up',
                                'data-spotlight': true,
                                style: { '--delay': (0.05 + idx * 0.12) + 's' }
                            },
                            tier.ribbon ? h('div', { className: 'tier-ribbon' }, tier.ribbon) : null,
                            h(
                                'div',
                                null,
                                h('span', { className: 'tier-role-tag' }, tier.tag),
                                h('h3', { className: 'tier-title' }, tier.title),
                                h('p', { className: 'tier-subtitle' }, tier.subtitle),
                                h(
                                    'ul',
                                    { className: 'tier-feature-list' },
                                    tier.features.map(f =>
                                        h(
                                            'li',
                                            null,
                                            h('span', { className: 'check-icon' }, '✓'),
                                            h('span', null, f)
                                        )
                                    )
                                )
                            ),
                            h(
                                'a',
                                {
                                    href: primaryHref,
                                    className: tier.isFeatured ? 'btn-saas-primary' : 'btn-saas-outline',
                                    style: { width: '100%' }
                                },
                                tier.ctaLabel
                            )
                        )
                    )
                )
            ),

            // Seksi Panduan Singkat (FAQ)
            h(
                'section',
                { id: 'section-faq', className: 'saas-section saas-section-alt' },
                h(
                    'div',
                    { className: 'saas-section-header', 'data-animate': 'fade-up' },
                    h('h2', { className: 'saas-section-title' }, 'Panduan Singkat (FAQ)'),
                    h('p', { className: 'saas-section-desc' }, 'Informasi singkat mengenai operasional dan fitur utama ' + config.appName + '.')
                ),
                h(
                    'div',
                    { className: 'faq-container', 'data-animate': 'fade-up' },
                    faqs.map((faq, idx) =>
                        h(
                            'div',
                            { className: 'faq-item' + (idx === 0 ? ' open' : '') },
                            h(
                                'button',
                                {
                                    type: 'button',
                                    className: 'faq-question',
                                    onClick: (e) => {
                                        const itemEl = e.currentTarget.closest('.faq-item');
                                        if (itemEl) itemEl.classList.toggle('open');
                                    }
                                },
                                h('span', null, faq.question),
                                h('span', null, '▾')
                            ),
                            h('div', { className: 'faq-answer' }, faq.answer)
                        )
                    )
                )
            )
        );
    }
}

if (!customElements.get('page-welcome')) {
    customElements.define('page-welcome', WelcomePage);
}
