/**
 * DangerButton Component — Tombol aksi berbahaya berwarna merah
 * resources/js/components/DangerButton.js
 */

import { BaseComponent } from '../core/component.js';

export class DangerButton extends BaseComponent {
    render() {
        const type = this.getAttribute('type') || 'button';
        const label = this.getAttribute('label') || this.textContent || 'Hapus';

        this.innerHTML = `
            <button type="${this.escapeHtml(type)}" class="btn btn-danger">
                ${this.escapeHtml(label)}
            </button>
        `;
    }
}

if (!customElements.get('danger-button')) {
    customElements.define('danger-button', DangerButton);
}
