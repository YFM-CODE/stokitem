<?php
/**
 * Enum Jenis Mutasi Stok (Barang Masuk, Barang Keluar, & Penyesuaian Stock Opname)
 * app/Enums/JenisMutasi.php
 */

enum JenisMutasi: string {
    case MASUK  = 'masuk';
    case KELUAR = 'keluar';
    case OPNAME = 'opname';

    public static function values(): array {
        return array_column(self::cases(), 'value');
    }
}
