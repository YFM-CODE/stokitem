<?php
/**
 * Migration: Create Users Table (Dengan Username & Role)
 * database/migrations/create_users_table.php
 */

class CreateUsersTable {
    public function up(mysqli $db): void {
        $sql = "CREATE TABLE IF NOT EXISTS users (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            username VARCHAR(50) NOT NULL UNIQUE,
            email VARCHAR(100) NOT NULL UNIQUE,
            password VARCHAR(255) NOT NULL,
            role ENUM('Admin', 'Petugas', 'Pimpinan') NOT NULL DEFAULT 'Petugas',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;";

        if (!$db->query($sql)) {
            throw new RuntimeException("Gagal membuat tabel users: " . $db->error);
        }

        // Pastikan kolom username tersedia jika tabel users sudah dibuat sebelumnya
        $checkCol = $db->query("SHOW COLUMNS FROM users LIKE 'username'");
        if ($checkCol && $checkCol->num_rows === 0) {
            $db->query("ALTER TABLE users ADD COLUMN username VARCHAR(50) NULL UNIQUE AFTER name");
        }
    }

    public function down(mysqli $db): void {
        $db->query("DROP TABLE IF EXISTS users;");
    }
}
