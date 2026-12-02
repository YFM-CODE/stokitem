/**
 * TextInput Component — Komponen <input> teks standar
 * resources/js/components/TextInput.js
 */

import { BaseComponent } from '../core/component.js';

export class TextInput extends BaseComponent {
    get value() {
        const input = this.querySelector('input');
        return input ? input.value : '';
    }

    set value(val) {
        const input = this.querySelector('input');
        if (input) input.value = val;
    }

    mounted() {
        if (this.hasAttribute('autofocus')) {
            const input = this.querySelector('input');
            if (input) input.focus();
        }
    }

    render() {
        const id = this.getAttribute('input-id') || '';
        const type = this.getAttribute('type') || 'text';
        const name = this.getAttribute('name') || '';
        const value = this.getAttribute('value') || '';
        const placeholder = this.getAttribute('placeholder') || '';
        const required = this.hasAttribute('required') ? 'required' : '';

        this.innerHTML = `
            <input
                id="${this.escapeHtml(id)}"
                type="${this.escapeHtml(type)}"
                name="${this.escapeHtml(name)}"
                value="${this.escapeHtml(value)}"
                placeholder="${this.escapeHtml(placeholder)}"
                class="text-input"
                ${required}
            />
        `;
    }
}

if (!customElements.get('text-input')) {
    customElements.define('text-input', TextInput);
}
