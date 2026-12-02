/**
 * ApplicationLogo Component — Ikon/logo aplikasi
 * resources/js/components/ApplicationLogo.js
 */

import { BaseComponent } from '../core/component.js';

export class ApplicationLogo extends BaseComponent {
    render() {
        const size = this.getAttribute('size') || '40';
        this.innerHTML = `
            <span style="display: inline-flex; align-items: center; gap: 10px; font-weight: 700; font-size: 1.15rem; color: #1f2937;">
                <svg width="${this.escapeHtml(size)}" height="${this.escapeHtml(size)}" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect width="48" height="48" rx="10" fill="#4F46E5"/>
                    <path d="M24 11L36 17.5V30.5L24 37L12 30.5V17.5L24 11Z" stroke="white" stroke-width="2.5" stroke-linejoin="round"/>
                    <path d="M12 17.5L24 24L36 17.5" stroke="white" stroke-width="2.5" stroke-linejoin="round"/>
                    <path d="M24 24V37" stroke="white" stroke-width="2.5" stroke-linejoin="round"/>
                </svg>
                ${this.hasAttribute('with-text') ? '<span>StokItem</span>' : ''}
            </span>
        `;
    }
}

if (!customElements.get('app-logo')) {
    customElements.define('app-logo', ApplicationLogo);
}
