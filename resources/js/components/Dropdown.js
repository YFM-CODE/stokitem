/**
 * Dropdown Component — Komponen menu dropdown mengambang
 * resources/js/components/Dropdown.js
 */

import { BaseComponent } from '../core/component.js';

export class Dropdown extends BaseComponent {
    #open = false;
    #outsideClickHandler = null;

    mounted() {
        const triggerBtn = this.querySelector('[data-dropdown-trigger]');
        const menuEl = this.querySelector('[data-dropdown-menu]');

        if (triggerBtn && menuEl) {
            triggerBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.#open = !this.#open;
                menuEl.style.display = this.#open ? 'block' : 'none';
            });
        }

        this.#outsideClickHandler = () => {
            if (this.#open && menuEl) {
                this.#open = false;
                menuEl.style.display = 'none';
            }
        };

        document.addEventListener('click', this.#outsideClickHandler);
        this.addSubscription(() => document.removeEventListener('click', this.#outsideClickHandler));
    }

    render() {
        const label = this.getAttribute('label') || 'Menu';
        const role = this.getAttribute('role-badge') || '';
        const contentHtml = this.innerHTML;

        this.innerHTML = `
            <div class="dropdown-wrapper">
                <button type="button" class="dropdown-trigger" data-dropdown-trigger>
                    <span>${this.escapeHtml(label)}</span>
                    ${role ? `<span class="role-badge role-${this.escapeHtml(role.toLowerCase())}">${this.escapeHtml(role)}</span>` : ''}
                    <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor">
                        <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
                    </svg>
                </button>
                <div class="dropdown-menu" data-dropdown-menu style="display: none;">
                    ${contentHtml}
                </div>
            </div>
        `;
    }
}

if (!customElements.get('app-dropdown')) {
    customElements.define('app-dropdown', Dropdown);
}
