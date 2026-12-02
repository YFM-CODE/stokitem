/**
 * NavLink Component — Tautan navigasi desktop untuk navbar standar
 * resources/js/components/NavLink.js
 */

import { BaseComponent } from '../core/component.js';

export class NavLink extends BaseComponent {
    render() {
        const href = this.getAttribute('href') || '/';
        const active = this.hasAttribute('active') ? 'active' : '';
        const label = this.getAttribute('label') || this.textContent || '';

        this.innerHTML = `
            <a href="${this.escapeHtml(href)}" class="breeze-nav-link ${active}">
                ${this.escapeHtml(label)}
            </a>
        `;
    }
}

if (!customElements.get('nav-link')) {
    customElements.define('nav-link', NavLink);
}
