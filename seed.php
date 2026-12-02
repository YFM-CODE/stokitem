<?php
/**
 * Database Seeder Runner Script (100% PHP Native CLI)
 *
 * Cara pakai:
 *   php seed.php
 */

require_once __DIR__ . '/core/Autoloader.php';
require_once __DIR__ . '/database/seeders/DatabaseSeeder.php';

if (!extension_loaded('mysqli')) {
    die("Error: Ekstensi PHP 'mysqli' belum aktif pada: " . (php_ini_loaded_file() ?: 'php.ini') . "\n");
}

try {
    $dotEnv = new DotEnv(__DIR__ . '/.env');
    $dotEnv->load();
} catch (Exception $e) {
    die("Error: " . $e->getMessage() . "\n");
}

$db = Database::getInstance()->getConnection();

echo "Menjalankan DatabaseSeeder...\n";
$seeder = new DatabaseSeeder();
$seeder->run($db);
echo "Seeding database selesai.\n";
