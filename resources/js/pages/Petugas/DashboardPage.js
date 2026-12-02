/**
 * Petugas DashboardPage — Menggunakan Dashboard Pemantauan Inventaris
 * resources/js/pages/Petugas/DashboardPage.js
 */

import { AdminDashboardPage } from '../Admin/DashboardPage.js';

export class PetugasDashboardPage extends AdminDashboardPage {}

if (!customElements.get('page-petugas-dashboard')) {
    customElements.define('page-petugas-dashboard', PetugasDashboardPage);
}
