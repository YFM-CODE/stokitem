/**
 * Root Application Component (Setara App.vue / App.jsx di Laravel)
 * resources/js/App.js
 */

import { BaseComponent } from './core/component.js';

export class AppRoot extends BaseComponent {
    render() {
        this.innerHTML = `<div id="router-view"></div>`;
    }
}

if (!customElements.get('app-root')) {
    customElements.define('app-root', AppRoot);
}
