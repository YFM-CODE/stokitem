<?php
/**
 * Core Autoloader Enterprise (Dilengkapi Proteksi Anti Path-Traversal / LFI)
 * core/Autoloader.php
 */

spl_autoload_register(function ($class) {
    // Hanya izinkan nama class alfanumerik & underscore (mencegah Path Traversal / LFI)
    if (!preg_match('/^[a-zA-Z0-9_]+$/', (string) $class)) {
        return;
    }

    $rootDir = __DIR__ . '/../';

    $directories = [
        'core/',
        'app/Providers/',
        'app/Http/Controllers/',
        'app/Http/Middleware/',
        'app/Http/Middlewares/',
        'app/Http/Requests/',
        'app/Models/',
        'app/Repositories/',
        'app/Handlers/',
        'app/Interfaces/',
        'app/Enums/',
        'app/Filters/',
        'app/Exports/',
        'app/Traits/',
        'database/migrations/',
        'database/seeders/'
    ];

    foreach ($directories as $dir) {
        $file = $rootDir . $dir . $class . '.php';
        if (file_exists($file)) {
            require_once $file;
            return;
        }
    }
});
