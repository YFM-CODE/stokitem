<?php
/**
 * Core PDF Facade Engine (Setara Barryvdh\DomPDF\Facade\Pdf::download di Laravel)
 * core/Pdf.php
 */

class Pdf {
    /**
     * Cetak / Unduh PDF menggunakan class Export (app/Exports/*Export.php)
     */
    public static function download(object $export, string $filename = 'export.pdf'): void {
        $title   = method_exists($export, 'title') ? $export->title() : 'Laporan Data';
        $headers = method_exists($export, 'headings') ? $export->headings() : [];
        $items   = method_exists($export, 'collection') ? $export->collection() : [];

        $rows = [];
        foreach ($items as $idx => $item) {
            $rows[] = method_exists($export, 'map') ? $export->map($item, $idx) : array_values((array) $item);
        }

        if (!headers_sent()) {
            header('Content-Type: text/html; charset=utf-8');
        }

        $mode = 'pdf';
        require __DIR__ . '/../resources/views/exports/laporan_table.php';
        exit;
    }
}
