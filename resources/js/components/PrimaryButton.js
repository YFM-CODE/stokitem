/**
 * PrimaryButton Component — Tombol aksi utama pada form
 * resources/js/components/PrimaryButton.js
 */

import { BaseComponent } from '../core/component.js';

export class PrimaryButton extends BaseComponent {
    render() {
        const type = this.getAttribute('type') || 'submit';
        const label = this.getAttribute('label') || this.textContent || 'Simpan';

        this.innerHTML = `
            <button type="${this.escapeHtml(type)}" class="btn btn-primary">
                ${this.escapeHtml(label)}
            </button>
        `;
    }
}

if (!customElements.get('primary-button')) {
    customElements.define('primary-button', PrimaryButton);
}
