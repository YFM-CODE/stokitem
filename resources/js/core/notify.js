/**
 * Native Toast Notification Engine (Pengganti alert() browser yang kaku)
 * resources/js/core/notify.js
 */

export class Notify {
    static #ensureContainer() {
        let container = document.getElementById('app-toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'app-toast-container';
            container.className = 'toast-container';
            document.body.appendChild(container);
        }
        return container;
    }

    static show(message, type = 'info', duration = 3500) {
        const container = this.#ensureContainer();
        const toast = document.createElement('div');
        toast.className = `toast-item toast-${type}`;

        const icon = type === 'success' ? '✓' : (type === 'error' ? '!' : 'i');
        toast.innerHTML = `
            <span class="toast-icon">${icon}</span>
            <span class="toast-text"></span>
        `;
        toast.querySelector('.toast-text').textContent = message;

        container.appendChild(toast);

        requestAnimationFrame(() => {
            toast.classList.add('is-visible');
        });

        setTimeout(() => {
            toast.classList.remove('is-visible');
            setTimeout(() => toast.remove(), 350);
        }, duration);
    }

    static success(message) {
        this.show(message, 'success');
    }

    static error(message) {
        this.show(message, 'error', 4500);
    }

    static info(message) {
        this.show(message, 'info');
    }
}
