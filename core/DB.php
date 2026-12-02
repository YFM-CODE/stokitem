<?php
/**
 * Database Transaction Facade (Setara Illuminate\Support\Facades\DB)
 * core/DB.php
 */

class DB {
    public static function beginTransaction(): void {
        Database::getInstance()->getConnection()->begin_transaction();
    }

    public static function commit(): void {
        Database::getInstance()->getConnection()->commit();
    }

    public static function rollBack(): void {
        Database::getInstance()->getConnection()->rollback();
    }
}
