/**
 * ShowcaseHandler — Logika Penyaringan Katalog Modul Sistem Berdasarkan Kategori
 * resources/js/handlers/ShowcaseHandler.js
 */

import { sanitizeText } from '../core/security.js';
import { ShowcaseRepository } from '../repositories/ShowcaseRepository.js';

export const ShowcaseHandler = {
    filterModules({ category = 'SEMUA' } = {}) {
        const allModules = ShowcaseRepository.getAllModules();
        const cleanCategory = sanitizeText(category, 32).toUpperCase() || 'SEMUA';

        if (cleanCategory === 'SEMUA') {
            return allModules;
        }

        return allModules.filter(mod => mod.category.toUpperCase() === cleanCategory);
    }
};
