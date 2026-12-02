/**
 * InputLabel Component — Label teks untuk field input form
 * resources/js/components/InputLabel.js
 */

import { BaseComponent } from '../core/component.js';

export class InputLabel extends BaseComponent {
    render() {
        const forId = this.getAttribute('for') || '';
        const value = this.getAttribute('value') || this.textContent || '';

        this.innerHTML = `
            <label for="${this.escapeHtml(forId)}" class="input-label">
                ${this.escapeHtml(value)}
            </label>
        `;
    }
}

if (!customElements.get('input-label')) {
    customElements.define('input-label', InputLabel);
}
