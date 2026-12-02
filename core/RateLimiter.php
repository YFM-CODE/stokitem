<?php
/**
 * Core RateLimiter Engine (Setara Illuminate\Support\Facades\RateLimiter di Laravel)
 * core/RateLimiter.php
 */

class RateLimiter {
    /**
     * Buat kunci throttle unik berdasarkan scope, IP Address, dan identifier
     */
    public static function for(string $scope, string $identifier = ''): string {
        $ip = $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1';
        return hash('sha256', 'stokitem_rl_' . $scope . '_' . $ip . '_' . strtolower(trim($identifier)));
    }

    private static function getStorageFile(string $key): string {
        $dir = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'stokitem_ratelimiter';
        if (!is_dir($dir)) {
            @mkdir($dir, 0700, true);
        }
        return $dir . DIRECTORY_SEPARATOR . $key . '.json';
    }

    private static function readState(string $key): ?array {
        $file = self::getStorageFile($key);
        if (!file_exists($file)) {
            return null;
        }

        $data = json_decode((string) @file_get_contents($file), true);
        if (!is_array($data)) {
            return null;
        }

        if (time() > (int) ($data['expires_at'] ?? 0)) {
            @unlink($file);
            return null;
        }

        return $data;
    }

    /**
     * Periksa apakah kunci ini sudah melewati batas maksimum percobaan
     */
    public static function tooManyAttempts(string $key, int $maxAttempts): bool {
        return self::attempts($key) >= $maxAttempts;
    }

    /**
     * Tambah 1 hit percobaan pada kunci RateLimiter dengan masa berlaku $decaySeconds
     */
    public static function hit(string $key, int $decaySeconds = 60): int {
        $file  = self::getStorageFile($key);
        $now   = time();
        $state = self::readState($key) ?? [
            'attempts'   => 0,
            'expires_at' => $now + $decaySeconds
        ];

        $state['attempts'] = ((int) $state['attempts']) + 1;
        @file_put_contents($file, json_encode($state), LOCK_EX);

        return $state['attempts'];
    }

    /**
     * Ambil jumlah percobaan yang sudah dilakukan saat ini
     */
    public static function attempts(string $key): int {
        $state = self::readState($key);
        return (int) ($state['attempts'] ?? 0);
    }

    /**
     * Ambil sisa kuota percobaan sebelum terkena blokir
     */
    public static function remaining(string $key, int $maxAttempts): int {
        return max(0, $maxAttempts - self::attempts($key));
    }

    /**
     * Ambil sisa waktu tunggu (detik) hingga blokir terbuka kembali
     */
    public static function availableIn(string $key): int {
        $state = self::readState($key);
        if (!$state) {
            return 0;
        }
        return max(1, ((int) $state['expires_at']) - time());
    }

    /**
     * Bersihkan/reset catatan RateLimiter untuk kunci tertentu
     */
    public static function clear(string $key): void {
        $file = self::getStorageFile($key);
        if (file_exists($file)) {
            @unlink($file);
        }
    }
}
