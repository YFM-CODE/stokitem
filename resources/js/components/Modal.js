/**
 * Modal Component — Komponen dialog pop-up / modal umum (Bebas Backtick)
 * resources/js/components/Modal.js
 */

import { BaseComponent } from '../core/component.js';
import { h } from '../core/dom.js';

export class Modal extends BaseComponent {
    open() {
        const backdrop = this.querySelector('[data-modal-backdrop]');
        if (backdrop) backdrop.style.display = 'flex';
    }

    close() {
        const backdrop = this.querySelector('[data-modal-backdrop]');
        if (backdrop) backdrop.style.display = 'none';
    }

    render() {
        const isOpen = this.hasAttribute('open');
        const slotChildren = Array.from(this.childNodes);

        return h(
            'div',
            {
                className: 'modal-backdrop',
                'data-modal-backdrop': true,
                style: { display: isOpen ? 'flex' : 'none' },
                onClick: (e) => {
                    if (e.target === e.currentTarget) {
                        this.close();
                    }
                }
            },
            h('div', { className: 'modal-content' }, slotChildren)
        );
    }
}

if (!customElements.get('app-modal')) {
    customElements.define('app-modal', Modal);
}
