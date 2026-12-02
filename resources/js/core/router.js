/**
 * Core SPA Router Engine (Defensive Routing, Scroll Reset, & Optional Role Guard)
 * resources/js/core/router.js
 */

import { authStore, authActions } from '../state/authStore.js';

export class Router {
    static routes = new Map();
    static containerId = 'main-content';
    static basePath = '';

    static setBasePath(base) {
        this.basePath = base.replace(/\/$/, '');
    }

    static register(path, handler, allowedRoles = []) {
        const normalizedPath = path.startsWith('/') ? path : '/' + path;
        this.routes.set(normalizedPath, { handler, allowedRoles });
    }

    static setContainer(id) {
        this.containerId = id;
    }

    static navigate(path) {
        let cleanPath = path;

        if (this.basePath && cleanPath.startsWith(this.basePath)) {
            cleanPath = cleanPath.slice(this.basePath.length) || '/';
        }

        if (!cleanPath.startsWith('/')) {
            cleanPath = '/' + cleanPath;
        }

        const fullPath = `${this.basePath}${cleanPath}`;
        window.history.pushState({}, '', fullPath);
        window.scrollTo({ top: 0, behavior: 'instant' });
        this.resolve();
    }

    static resolve() {
        let path = window.location.pathname || '/';

        if (this.basePath && path.startsWith(this.basePath)) {
            path = path.slice(this.basePath.length) || '/';
        }

        const routeEntry = this.routes.get(path);

        if (routeEntry) {
            const { handler, allowedRoles } = typeof routeEntry === 'function'
                ? { handler: routeEntry, allowedRoles: [] }
                : routeEntry;

            if (Array.isArray(allowedRoles) && allowedRoles.length > 0) {
                const { isLoggedIn, user } = authStore.getState();
                if (!isLoggedIn || !user) {
                    this.navigate('/login');
                    return;
                }
                if (!allowedRoles.includes(user.role)) {
                    this.navigate(authActions.getDashboardPath(user.role));
                    return;
                }
            }

            handler();
        } else {
            const container = document.getElementById(this.containerId);
            if (container) {
                container.innerHTML = '<h2>404 - Halaman Frontend Tidak Ditemukan</h2>';
            }
        }
    }

    static init() {
        document.addEventListener('click', (e) => {
            const target = e.target;
            if (!target || typeof target.closest !== 'function') return;

            const anchor = target.closest('a[data-link], a');
            if (anchor) {
                if (anchor.getAttribute('target') === '_blank' || anchor.hasAttribute('download')) {
                    return;
                }
                const href = anchor.getAttribute('href');
                if (href && (href.startsWith('/') || (this.basePath && href.startsWith(this.basePath)))) {
                    e.preventDefault();
                    this.navigate(href);
                }
            }
        });

        window.addEventListener('popstate', () => this.resolve());
        this.resolve();
    }
}
