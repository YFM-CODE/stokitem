/**
 * GuestLayout — Layout Halaman Autentikasi / Login (100% Bebas Backtick)
 * resources/js/layouts/GuestLayout.js
 */

import { BaseComponent } from '../core/component.js';
import { h } from '../core/dom.js';
import { config } from '../config/app.js';
import '../components/ApplicationLogo.js';

export class GuestLayout extends BaseComponent {
    render() {
        const slotChildren = Array.from(this.childNodes);

        return h(
            'div',
            { className: 'guest-wrapper login-portal-bg' },
            h(
                'div',
                { className: 'login-portal-container' },
                h(
                    'div',
                    { className: 'login-top-nav', 'data-animate': 'fade-down' },
                    h(
                        'a',
                        { href: '/', className: 'login-back-link' },
                        h('span', { 'aria-hidden': 'true' }, '←'),
                        h('span', null, 'Kembali ke Beranda')
                    )
                ),
                h(
                    'div',
                    { className: 'login-brand-header', 'data-animate': 'fade-up' },
                    h(
                        'a',
                        { href: '/', style: { textDecoration: 'none', display: 'inline-flex' } },
                        h('app-logo', { size: '44', 'with-text': true })
                    )
                ),
                h(
                    'div',
                    {
                        className: 'guest-card login-portal-card',
                        'data-animate': 'fade-up',
                        'data-spotlight': true,
                        style: { '--delay': '0.08s' }
                    },
                    slotChildren
                ),
                h(
                    'p',
                    { className: 'login-portal-footer', 'data-animate': 'fade-up', style: { '--delay': '0.15s' } },
                    'silahkan hubungi tim IT untuk bantuan lebih lanjut.'
                )
            )
        );
    }
}

if (!customElements.get('guest-layout')) {
    customElements.define('guest-layout', GuestLayout);
}
