<?php
/**
 * Core Excel Facade Engine (Setara Maatwebsite\Excel\Facades\Excel::download di Laravel)
 * core/Excel.php
 */

class Excel {
    /**
     * Unduh data dari class Export (app/Exports/*Export.php) ke berkas Microsoft Excel (.xls)
     */
    public static function download(object $export, string $filename = 'export.xls'): void {
        $title   = method_exists($export, 'title') ? $export->title() : 'Laporan Data';
        $headers = method_exists($export, 'headings') ? $export->headings() : [];
        $items   = method_exists($export, 'collection') ? $export->collection() : [];

        $rows = [];
        foreach ($items as $idx => $item) {
            $rows[] = method_exists($export, 'map') ? $export->map($item, $idx) : array_values((array) $item);
        }

        if (!headers_sent()) {
            header('Content-Type: application/vnd.ms-excel; charset=utf-8');
            header('Content-Disposition: attachment; filename="' . $filename . '"');
            header('Pragma: no-cache');
            header('Expires: 0');
        }

        $mode = 'excel';
        require __DIR__ . '/../resources/views/exports/laporan_table.php';
        exit;
    }
}
