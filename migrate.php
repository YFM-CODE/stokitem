<?php
/**
 * Database Migration Runner Script (100% PHP Native CLI)
 *
 * Cara pakai:
 *   php migrate.php                 -> Menjalankan migrasi tabel yang belum ada
 *   php migrate.php --seed          -> Menjalankan migrasi lalu mengisi data awal (Seeder)
 *   php migrate.php --fresh         -> Menghapus seluruh tabel lama (DROP) & membuat ulang dari nol
 *   php migrate.php --fresh --seed  -> Menghapus seluruh tabel, buat ulang dari nol, & isi Seeder
 *   php migrate.php --reset         -> Menghapus (DROP) seluruh tabel
 */

require_once __DIR__ . '/core/Autoloader.php';

if (!extension_loaded('mysqli')) {
    die("Error: Ekstensi PHP 'mysqli' belum aktif pada: " . (php_ini_loaded_file() ?: 'php.ini') . "\n");
}

try {
    $dotEnv = new DotEnv(__DIR__ . '/.env');
    $dotEnv->load();
} catch (Exception $e) {
    die("Error: " . $e->getMessage() . "\n");
}

$host   = getenv('DB_HOST') ?: '127.0.0.1';
$port   = (int) (getenv('DB_PORT') ?: 3306);
$dbName = getenv('DB_DATABASE') ?: 'db_stokitem';
$user   = getenv('DB_USERNAME') ?: 'root';
$pass   = getenv('DB_PASSWORD') ?: '';

$initConn = @new mysqli($host, $user, $pass, '', $port);
if ($initConn->connect_error) {
    die("Error Koneksi MySQL: Pastikan layanan MySQL sudah aktif. Detail: " . $initConn->connect_error . "\n");
}
$initConn->query("CREATE DATABASE IF NOT EXISTS `{$dbName}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;");
$initConn->close();

$db = Database::getInstance()->getConnection();

require_once __DIR__ . '/database/migrations/create_users_table.php';
require_once __DIR__ . '/database/migrations/create_kategori_table.php';
require_once __DIR__ . '/database/migrations/create_satuan_table.php';
require_once __DIR__ . '/database/migrations/create_barang_table.php';
require_once __DIR__ . '/database/migrations/create_mutasi_stok_table.php';
require_once __DIR__ . '/database/seeders/DatabaseSeeder.php';

$migrations = [
    CreateUsersTable::class,
    CreateKategoriTable::class,
    CreateSatuanTable::class,
    CreateBarangTable::class,
    CreateMutasiStokTable::class,
];

$flags     = array_slice($argv ?? [], 1);
$isFresh   = in_array('--fresh', $flags, true) || in_array('fresh', $flags, true);
$isReset   = in_array('--reset', $flags, true) || in_array('reset', $flags, true);
$withSeed  = in_array('--seed', $flags, true) || in_array('seed', $flags, true);

// 1. Jika --fresh atau --reset: Hapus seluruh tabel lama dari urutan anak ke induk
if ($isFresh || $isReset) {
    echo "Menghapus seluruh tabel lama pada database [{$dbName}]...\n";
    $db->query("SET FOREIGN_KEY_CHECKS = 0;");
    foreach (array_reverse($migrations) as $migrationClass) {
        $migration = new $migrationClass();
        if (method_exists($migration, 'down')) {
            $migration->down($db);
            echo "  [DROP] Tabel dihapus: {$migrationClass}\n";
        }
    }
    $db->query("SET FOREIGN_KEY_CHECKS = 1;");
    echo "Seluruh tabel lama berhasil dibersihkan.\n\n";

    if ($isReset && !$isFresh) {
        exit(0);
    }
}

// 2. Jalankan migrasi pembuatan tabel (up)
echo "Menjalankan migrasi database [{$dbName}]...\n";
foreach ($migrations as $migrationClass) {
    $migration = new $migrationClass();
    $migration->up($db);
    echo "  [OK] Migrasi selesai: {$migrationClass}\n";
}
echo "Seluruh migrasi berhasil dijalankan.\n";

// 3. Jika disertai --seed: Jalankan DatabaseSeeder
if ($withSeed) {
    echo "\nMenjalankan DatabaseSeeder...\n";
    $seeder = new DatabaseSeeder();
    $seeder->run($db);
    echo "Seeding database selesai.\n";
}
