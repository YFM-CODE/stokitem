/**
 * Checkbox Component — Input kotak centang
 * resources/js/components/Checkbox.js
 */

import { BaseComponent } from '../core/component.js';

export class Checkbox extends BaseComponent {
    render() {
        const name = this.getAttribute('name') || '';
        const label = this.getAttribute('label') || '';
        const checked = this.hasAttribute('checked') ? 'checked' : '';

        this.innerHTML = `
            <label class="checkbox-wrapper">
                <input type="checkbox" class="checkbox-input" name="${this.escapeHtml(name)}" ${checked}>
                <span>${this.escapeHtml(label)}</span>
            </label>
        `;
    }
}

if (!customElements.get('app-checkbox')) {
    customElements.define('app-checkbox', Checkbox);
}
