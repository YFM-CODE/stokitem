/**
 * ResponsiveNavLink Component — Tautan navigasi untuk tampilan mobile
 * resources/js/components/ResponsiveNavLink.js
 */

import { BaseComponent } from '../core/component.js';

export class ResponsiveNavLink extends BaseComponent {
    render() {
        const href = this.getAttribute('href') || '/';
        const active = this.hasAttribute('active') ? 'active' : '';
        const label = this.getAttribute('label') || this.textContent || '';

        this.innerHTML = `
            <a href="${this.escapeHtml(href)}" class="responsive-nav-link ${active}">
                ${this.escapeHtml(label)}
            </a>
        `;
    }
}

if (!customElements.get('responsive-nav-link')) {
    customElements.define('responsive-nav-link', ResponsiveNavLink);
}
