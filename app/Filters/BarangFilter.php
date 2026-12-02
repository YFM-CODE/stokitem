<?php
/**
 * BarangFilter — Filter Pencarian, Kategori, Checkbox Stok Kritis/Aman, & Sorting Barang
 * app/Filters/BarangFilter.php
 */

class BarangFilter {
    public static function apply(array $items, array $filters): array {
        // 1. Search (SKU, Nama Barang, Nama Kategori, Kode Satuan)
        $items = QueryFilter::applySearch($items, $filters['search'] ?? null, [
            'sku',
            'nama_barang',
            'nama_kategori',
            'kode_satuan'
        ]);

        // 2. Filter Kategori
        if (!empty($filters['kategori_id'])) {
            $items = QueryFilter::applyIn($items, 'kategori_id', $filters['kategori_id']);
        }

        // 3. Filter Checkbox: Stok Kritis vs Stok Aman
        $onlyKritis = QueryFilter::parseBoolean($filters['stok_kritis'] ?? null) === true;
        $onlyAman   = QueryFilter::parseBoolean($filters['stok_aman'] ?? null) === true;

        if ($onlyKritis && !$onlyAman) {
            $items = array_values(array_filter($items, function (array $b) {
                return $b['stok'] <= $b['minimum_stok'];
            }));
        } elseif ($onlyAman && !$onlyKritis) {
            $items = array_values(array_filter($items, function (array $b) {
                return $b['stok'] > $b['minimum_stok'];
            }));
        }

        // 4. Sorting
        return QueryFilter::applySorting($items, $filters, 'id', 'asc');
    }
}
