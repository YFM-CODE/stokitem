/**
 * SecondaryButton Component — Tombol sekunder (misal: tombol Batal)
 * resources/js/components/SecondaryButton.js
 */

import { BaseComponent } from '../core/component.js';

export class SecondaryButton extends BaseComponent {
    render() {
        const type = this.getAttribute('type') || 'button';
        const label = this.getAttribute('label') || this.textContent || 'Batal';

        this.innerHTML = `
            <button type="${this.escapeHtml(type)}" class="btn btn-secondary">
                ${this.escapeHtml(label)}
            </button>
        `;
    }
}

if (!customElements.get('secondary-button')) {
    customElements.define('secondary-button', SecondaryButton);
}
