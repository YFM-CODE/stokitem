<?php
/**
 * Enum Role Pengguna (RBAC)
 * app/Enums/UserRole.php
 */

enum UserRole: string {
    case ADMIN    = 'Admin';
    case PETUGAS  = 'Petugas';
    case PIMPINAN = 'Pimpinan';

    public static function values(): array {
        return array_column(self::cases(), 'value');
    }
}
