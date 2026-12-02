<?php
/**
 * MutasiExport — Definisi Kolom & Pemetaan Baris Laporan Mutasi Stok (Setara Laravel Excel Export)
 * app/Exports/MutasiExport.php
 */

class MutasiExport {
    public function __construct(private array $data) {}

    public function title(): string {
        return 'Laporan Riwayat Transaksi Mutasi Stok & Jejak Audit';
    }

    public function collection(): array {
        return $this->data;
    }

    /**
     * Mapping baris laporan (Urutan Kolom)
     */
    public function map(array $item, int $index = 0): array {
        $labelJenis = match ($item['jenis_mutasi'] ?? '') {
            'masuk'  => 'Barang Masuk',
            'keluar' => 'Barang Keluar',
            'opname' => 'Stock Opname (Selisih)',
            default  => $item['jenis_mutasi'] ?? '-'
        };

        return [
            $index + 1,
            $item['kode_transaksi'] ?? '-',
            $item['tanggal'] ?? '-',
            ($item['sku'] ?? '') . ' - ' . ($item['nama_barang'] ?? ''),
            $labelJenis,
            ($item['jumlah'] ?? 0) . ' ' . ($item['kode_satuan'] ?? ''),
            ($item['stok_sebelum'] ?? 0) . ' -> ' . ($item['stok_sesudah'] ?? 0),
            !empty($item['keterangan']) ? $item['keterangan'] : '-',
            ($item['nama_petugas'] ?? '-') . ' (' . ($item['role_petugas'] ?? '-') . ')',
        ];
    }

    public function headings(): array {
        return [
            'No',
            'Kode Transaksi',
            'Tanggal',
            'Barang',
            'Jenis Mutasi',
            'Jumlah / Selisih',
            'Perubahan Stok',
            'Keterangan',
            'Pelaksana (Audit Trail)',
        ];
    }
}
