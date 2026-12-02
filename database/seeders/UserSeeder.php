<?php
/**
 * Seeder: UserSeeder (Akun Awal Admin, Petugas, & Pimpinan)
 * database/seeders/UserSeeder.php
 */

class UserSeeder {
    public function run(mysqli $db): void {
        $defaultUsers = [
            [
                'name'     => 'Administrator Sistem',
                'username' => 'admin',
                'email'    => 'admin@stokitem.local',
                'password' => password_hash('password', PASSWORD_BCRYPT),
                'role'     => 'Admin',
            ],
            [
                'name'     => 'Petugas Gudang',
                'username' => 'petugas',
                'email'    => 'petugas@stokitem.local',
                'password' => password_hash('password', PASSWORD_BCRYPT),
                'role'     => 'Petugas',
            ],
            [
                'name'     => 'Pimpinan Toko',
                'username' => 'pimpinan',
                'email'    => 'pimpinan@stokitem.local',
                'password' => password_hash('password', PASSWORD_BCRYPT),
                'role'     => 'Pimpinan',
            ],
        ];

        $sql = "INSERT INTO users (name, username, email, password, role)
                VALUES (?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE
                    name = VALUES(name),
                    username = VALUES(username),
                    password = VALUES(password),
                    role = VALUES(role)";

        $stmt = $db->prepare($sql);
        if (!$stmt) {
            throw new RuntimeException("Gagal menyiapkan statement UserSeeder: " . $db->error);
        }

        foreach ($defaultUsers as $user) {
            $stmt->bind_param(
                'sssss',
                $user['name'],
                $user['username'],
                $user['email'],
                $user['password'],
                $user['role']
            );
            $stmt->execute();
        }

        $stmt->close();
        echo "  [OK] UserSeeder: 3 akun awal (admin, petugas, pimpinan) berhasil disemai.\n";
    }
}
