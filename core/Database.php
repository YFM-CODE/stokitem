<?php
/**
 * Class Database Connection Engine (MySQLi Object-Oriented Singleton + Auto Native Types)
 * core/Database.php
 */

class Database {
    private static ?Database $instance = null;
    private mysqli $mysqli;

    private function __construct() {
        $config = require __DIR__ . '/../config/database.php';
        $dbConfig = $config['connections'][$config['default']];

        $this->mysqli = mysqli_init();
        $this->mysqli->options(MYSQLI_OPT_INT_AND_FLOAT_NATIVE, 1);

        $connected = @$this->mysqli->real_connect(
            $dbConfig['host'],
            $dbConfig['username'],
            $dbConfig['password'],
            $dbConfig['database'],
            (int) $dbConfig['port']
        );

        if (!$connected || $this->mysqli->connect_error) {
            die("Kegagalan Sistem: Koneksi database tidak dapat dibangun. " . $this->mysqli->connect_error);
        }

        $this->mysqli->set_charset($dbConfig['charset']);

        $tz = $dbConfig['timezone'];
        $offset = '+07:00';
        if ($tz === 'Asia/Makassar') $offset = '+08:00';
        if ($tz === 'Asia/Jayapura') $offset = '+09:00';

        $this->mysqli->query("SET time_zone = '{$offset}'");
    }

    public static function getInstance(): Database {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    public function getConnection(): mysqli {
        return $this->mysqli;
    }

    private function __clone() {}
}
