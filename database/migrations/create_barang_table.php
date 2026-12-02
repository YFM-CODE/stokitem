<?php
/**
 * Migration: Create Barang Table (Master Data Barang Inventaris)
 * database/migrations/create_barang_table.php
 */

class CreateBarangTable {
    public function up(mysqli $db): void {
        $sql = "CREATE TABLE IF NOT EXISTS barang (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            sku VARCHAR(50) NOT NULL UNIQUE,
            nama_barang VARCHAR(150) NOT NULL,
            kategori_id INT UNSIGNED NOT NULL,
            satuan_id INT UNSIGNED NOT NULL,
            stok INT NOT NULL DEFAULT 0,
            minimum_stok INT NOT NULL DEFAULT 5,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            CONSTRAINT fk_barang_kategori FOREIGN KEY (kategori_id) REFERENCES kategori(id) ON DELETE RESTRICT,
            CONSTRAINT fk_barang_satuan FOREIGN KEY (satuan_id) REFERENCES satuan(id) ON DELETE RESTRICT
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;";

        if (!$db->query($sql)) {
            throw new RuntimeException("Gagal membuat tabel barang: " . $db->error);
        }
    }

    public function down(mysqli $db): void {
        $db->query("DROP TABLE IF EXISTS barang;");
    }
}
