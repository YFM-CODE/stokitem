<?php
/**
 * Migration: Create Mutasi Stok Table (Transaksi Masuk, Keluar, Stock Opname & Audit Trail)
 * database/migrations/create_mutasi_stok_table.php
 */

class CreateMutasiStokTable {
    public function up(mysqli $db): void {
        $sql = "CREATE TABLE IF NOT EXISTS mutasi_stok (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            kode_transaksi VARCHAR(40) NOT NULL UNIQUE,
            barang_id INT UNSIGNED NOT NULL,
            user_id INT UNSIGNED NOT NULL,
            jenis_mutasi ENUM('masuk', 'keluar', 'opname') NOT NULL,
            jumlah INT UNSIGNED NOT NULL,
            stok_sebelum INT NOT NULL,
            stok_sesudah INT NOT NULL,
            tanggal DATE NOT NULL,
            keterangan VARCHAR(255) NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            CONSTRAINT fk_mutasi_barang FOREIGN KEY (barang_id) REFERENCES barang(id) ON DELETE CASCADE,
            CONSTRAINT fk_mutasi_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;";

        if (!$db->query($sql)) {
            throw new RuntimeException("Gagal membuat tabel mutasi_stok: " . $db->error);
        }

        // Pastikan kolom jenis_mutasi mendukung 'opname' pada tabel yang sudah dibuat sebelumnya
        $db->query("ALTER TABLE mutasi_stok MODIFY COLUMN jenis_mutasi ENUM('masuk', 'keluar', 'opname') NOT NULL;");
    }

    public function down(mysqli $db): void {
        $db->query("DROP TABLE IF EXISTS mutasi_stok;");
    }
}
