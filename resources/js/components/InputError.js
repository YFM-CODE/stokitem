/**
 * InputError Component — Menampilkan pesan error validasi berwarna merah
 * resources/js/components/InputError.js
 */

import { BaseComponent } from '../core/component.js';

export class InputError extends BaseComponent {
    render() {
        const message = this.getAttribute('message') || '';
        if (!message) {
            this.innerHTML = '';
            return;
        }
        this.innerHTML = `<p class="input-error">${this.escapeHtml(message)}</p>`;
    }
}

if (!customElements.get('input-error')) {
    customElements.define('input-error', InputError);
}
