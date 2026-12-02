/**
 * Pimpinan DashboardPage — Menggunakan Dashboard Pemantauan Inventaris
 * resources/js/pages/Pimpinan/DashboardPage.js
 */

import { AdminDashboardPage } from '../Admin/DashboardPage.js';

export class PimpinanDashboardPage extends AdminDashboardPage {}

if (!customElements.get('page-pimpinan-dashboard')) {
    customElements.define('page-pimpinan-dashboard', PimpinanDashboardPage);
}
