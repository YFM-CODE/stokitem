/**
 * Base Web Component Class (Mendukung DOM Tree return dari render() Tanpa Backtick)
 * resources/js/core/component.js
 */

import { MotionEngine } from './motion.js';
import { mountDom } from './dom.js';

export class BaseComponent extends HTMLElement {
    #unsubs = [];

    constructor() {
        super();
    }

    connectedCallback() {
        const viewTree = this.render();
        if (viewTree instanceof Node || Array.isArray(viewTree)) {
            mountDom(this, viewTree);
        }
        this.mounted();
        const cleanupMotion = MotionEngine.attach(this);
        this.addSubscription(cleanupMotion);
    }

    disconnectedCallback() {
        this.#unsubs.forEach(unsub => unsub());
        this.#unsubs = [];
        this.unmounted();
    }

    addSubscription(unsub) {
        if (typeof unsub === 'function') {
            this.#unsubs.push(unsub);
        }
    }

    getFormData(formOrSelector) {
        const form = typeof formOrSelector === 'string'
            ? this.querySelector(formOrSelector)
            : formOrSelector;
        if (!form) return {};

        const data = {};
        const fields = form.querySelectorAll('input, select, textarea');
        fields.forEach(el => {
            const wrapperId = el.closest('text-input')?.id || '';
            const key = el.name || el.id || wrapperId;
            if (!key) return;

            if (el.type === 'checkbox') {
                data[key] = el.checked;
            } else {
                data[key] = el.value.trim();
            }
        });
        return data;
    }

    fillForm(formOrSelector, record = {}) {
        const form = typeof formOrSelector === 'string'
            ? this.querySelector(formOrSelector)
            : formOrSelector;
        if (!form || !record) return;

        Object.entries(record).forEach(([key, val]) => {
            const direct = form.querySelector('[name="' + key + '"], #' + key);
            if (direct) {
                if (direct.tagName === 'TEXT-INPUT') {
                    const inner = direct.querySelector('input');
                    if (inner) inner.value = val ?? '';
                } else if (direct.type === 'checkbox') {
                    direct.checked = Boolean(val);
                } else {
                    direct.value = val ?? '';
                }
            }
        });
    }

    escapeHtml(str) {
        if (str === null || str === undefined) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    mounted() {}
    unmounted() {}
    render() {}
}
