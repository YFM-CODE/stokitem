/**
 * PublicFooter Layout Component — Footer Multi-Kolom (Bebas Backtick)
 * resources/js/layouts/PublicFooter.js
 */

import { BaseComponent } from '../core/component.js';
import { h } from '../core/dom.js';
import { config } from '../config/app.js';
import { NavigationRepository } from '../repositories/NavigationRepository.js';
import '../components/ApplicationLogo.js';

export class PublicFooter extends BaseComponent {
    render() {
        const columns = NavigationRepository.getFooterColumns();
        const currentYear = new Date().getFullYear();

        return h(
            'footer',
            { className: 'saas-footer' },
            h(
                'div',
                { className: 'saas-container' },
                h(
                    'div',
                    { className: 'footer-brand-row' },
                    h('app-logo', { size: '34', 'with-text': true }),
                    h('p', { className: 'footer-overline' }, config.brandSubtitle)
                ),
                h(
                    'div',
                    { className: 'footer-grid' },
                    columns.map(col =>
                        h(
                            'div',
                            { className: 'footer-column' },
                            h('h3', { className: 'footer-heading' }, col.title),
                            h(
                                'ul',
                                { className: 'footer-list' },
                                col.links.map(link =>
                                    h(
                                        'li',
                                        null,
                                        h(
                                            'a',
                                            {
                                                href: link.href,
                                                className: 'footer-link',
                                                onClick: (e) => {
                                                    if (link.href.startsWith('#')) {
                                                        e.preventDefault();
                                                        const targetEl = document.getElementById(link.href.slice(1));
                                                        if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });
                                                    }
                                                }
                                            },
                                            link.label
                                        )
                                    )
                                )
                            )
                        )
                    )
                ),
                h(
                    'div',
                    { className: 'saas-footer-inner' },
                    h(
                        'span',
                        null,
                        '© ' + currentYear + ' ',
                        h('strong', null, config.appName),
                        '. Seluruh hak cipta dilindungi.'
                    ),
                    h('span', null, 'Versi ' + config.version + ' • 100% Native PHP OOP & Web Components SPA')
                )
            )
        );
    }
}

if (!customElements.get('public-footer')) {
    customElements.define('public-footer', PublicFooter);
}
