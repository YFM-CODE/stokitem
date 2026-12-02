<?php
/**
 * DatabaseSeeder (Pemanggil Utama Seluruh Seeder)
 * database/seeders/DatabaseSeeder.php
 */

require_once __DIR__ . '/UserSeeder.php';
require_once __DIR__ . '/InventorySeeder.php';

class DatabaseSeeder {
    public function run(mysqli $db): void {
        $seeders = [
            UserSeeder::class,
            InventorySeeder::class,
        ];

        foreach ($seeders as $seederClass) {
            $seeder = new $seederClass();
            $seeder->run($db);
        }
    }
}
