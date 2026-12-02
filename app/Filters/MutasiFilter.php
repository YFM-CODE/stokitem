<?php
/**
 * MutasiFilter — Filter Pencarian, Checkbox Jenis Mutasi (Masuk/Keluar), & Rentang Tanggal
 * app/Filters/MutasiFilter.php
 */

class MutasiFilter {
    public static function apply(array $items, array $filters): array {
        // 1. Search (Kode Transaksi, SKU, Nama Barang, Keterangan, Nama Petugas)
        $items = QueryFilter::applySearch($items, $filters['search'] ?? null, [
            'kode_transaksi',
            'sku',
            'nama_barang',
            'keterangan',
            'nama_petugas',
            'username'
        ]);

        // 2. Filter Checkbox / Pilihan Jenis Mutasi ('masuk', 'keluar', atau 'masuk,keluar')
        if (!empty($filters['jenis_mutasi'])) {
            $items = QueryFilter::applyIn($items, 'jenis_mutasi', $filters['jenis_mutasi']);
        }

        // 3. Filter Rentang Tanggal (date_from s/d date_to)
        $items = QueryFilter::applyDateRange(
            $items,
            'tanggal',
            $filters['date_from'] ?? null,
            $filters['date_to'] ?? null
        );

        // 4. Sorting (Default terbaru di atas)
        return QueryFilter::applySorting($items, $filters, 'id', 'desc');
    }
}
