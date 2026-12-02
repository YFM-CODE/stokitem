<?php
/**
 * BarangHandler — Logika Export Master Data Barang (Menggunakan BarangExport, Excel, & Pdf)
 * app/Handlers/BarangHandler.php
 */

class BarangHandler {
    private BarangInterface $barangInterface;

    public function __construct(BarangInterface $barangInterface) {
        $this->barangInterface = $barangInterface;
    }

    public function exportExcel(array $filters = [], int $perPage = 100): void {
        $data = $this->barangInterface->getAll($filters);

        Excel::download(
            new BarangExport($data),
            date('Ymd_His') . '_master_barang.xls'
        );
    }

    public function exportPDF(array $filters = [], int $perPage = 100): void {
        $data = $this->barangInterface->getAll($filters);

        Pdf::download(
            new BarangExport($data),
            date('Ymd_His') . '_master_barang.pdf'
        );
    }
}
