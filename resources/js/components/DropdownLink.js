/**
 * DropdownLink Component — Item tautan di dalam komponen Dropdown
 * resources/js/components/DropdownLink.js
 */

import { BaseComponent } from '../core/component.js';

export class DropdownLink extends BaseComponent {
    render() {
        const href = this.getAttribute('href') || '#';
        const label = this.getAttribute('label') || this.textContent || '';

        this.innerHTML = `
            <a href="${this.escapeHtml(href)}" class="dropdown-link">
                ${this.escapeHtml(label)}
            </a>
        `;
    }
}

if (!customElements.get('dropdown-link')) {
    customElements.define('dropdown-link', DropdownLink);
}
