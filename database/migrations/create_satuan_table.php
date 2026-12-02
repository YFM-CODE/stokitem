<?php
/**
 * Migration: Create Satuan Table (Master Klasifikasi Satuan Hitung)
 * database/migrations/create_satuan_table.php
 */

class CreateSatuanTable {
    public function up(mysqli $db): void {
        $sql = "CREATE TABLE IF NOT EXISTS satuan (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            kode_satuan VARCHAR(20) NOT NULL UNIQUE,
            nama_satuan VARCHAR(60) NOT NULL,
            keterangan VARCHAR(150) NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;";

        if (!$db->query($sql)) {
            throw new RuntimeException("Gagal membuat tabel satuan: " . $db->error);
        }
    }

    public function down(mysqli $db): void {
        $db->query("DROP TABLE IF EXISTS satuan;");
    }
}
