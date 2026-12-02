<?php
/**
 * BarangExport — Definisi Kolom & Pemetaan Baris Laporan Master Barang (Setara Laravel Excel Export)
 * app/Exports/BarangExport.php
 */

class BarangExport {
    public function __construct(private array $data) {}

    public function title(): string {
        return 'Laporan Master Data Barang & Persediaan';
    }

    public function collection(): array {
        return $this->data;
    }

    /**
     * Mapping baris laporan (Urutan Kolom)
     */
    public function map(array $item, int $index = 0): array {
        $isKritis = $item['stok'] <= $item['minimum_stok'];

        return [
            $index + 1,
            $item['sku'] ?? '-',
            $item['nama_barang'] ?? '-',
            $item['nama_kategori'] ?? '-',
            ($item['stok'] ?? 0) . ' ' . ($item['kode_satuan'] ?? ''),
            ($item['minimum_stok'] ?? 0) . ' ' . ($item['kode_satuan'] ?? ''),
            $isKritis ? 'Stok Kritis' : 'Aman',
        ];
    }

    public function headings(): array {
        return [
            'No',
            'Kode SKU',
            'Nama Barang',
            'Kategori',
            'Stok Saat Ini',
            'Minimum Stok',
            'Status Persediaan',
        ];
    }
}
