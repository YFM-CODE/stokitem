<?php
/**
 * UserFilter — Filter Pencarian & Checkbox Role Pengguna
 * app/Filters/UserFilter.php
 */

class UserFilter {
    public static function apply(array $items, array $filters): array {
        // 1. Search (Nama, Username, Email, Role)
        $items = QueryFilter::applySearch($items, $filters['search'] ?? null, [
            'name',
            'username',
            'email',
            'role'
        ]);

        // 2. Filter Checkbox / Pilihan Role ('Admin', 'Petugas', 'Pimpinan')
        if (!empty($filters['role'])) {
            $items = QueryFilter::applyIn($items, 'role', $filters['role']);
        }

        // 3. Sorting
        return QueryFilter::applySorting($items, $filters, 'id', 'asc');
    }
}
