<?php
/**
 * Migration: Create Kategori Table (Master Klasifikasi Kategori Barang)
 * database/migrations/create_kategori_table.php
 */

class CreateKategoriTable {
    public function up(mysqli $db): void {
        $sql = "CREATE TABLE IF NOT EXISTS kategori (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            kode_kategori VARCHAR(30) NOT NULL UNIQUE,
            nama_kategori VARCHAR(100) NOT NULL,
            deskripsi VARCHAR(255) NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;";

        if (!$db->query($sql)) {
            throw new RuntimeException("Gagal membuat tabel kategori: " . $db->error);
        }
    }

    public function down(mysqli $db): void {
        $db->query("DROP TABLE IF EXISTS kategori;");
    }
}
