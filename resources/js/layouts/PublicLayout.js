/**
 * PublicLayout Component — Layout Pembungkus Halaman Publik (Bebas Backtick)
 * resources/js/layouts/PublicLayout.js
 */

import { BaseComponent } from '../core/component.js';
import { h } from '../core/dom.js';
import './PublicNavbar.js';
import './NavigationDrawer.js';
import './PublicFooter.js';

export class PublicLayout extends BaseComponent {
    render() {
        const slotChildren = Array.from(this.childNodes);

        return h(
            'div',
            { id: 'top', className: 'welcome-page' },
            h('public-navbar'),
            h('navigation-drawer'),
            h('main', { className: 'public-main-content' }, slotChildren),
            h('public-footer')
        );
    }
}

if (!customElements.get('public-layout')) {
    customElements.define('public-layout', PublicLayout);
}
