<?php
/**
 * Core HTTP Request Engine (Mendukung only(), all(), get(), Auto-Cast Numeric, & Validasi FormRequest)
 * core/Request.php
 */

class Request {
    protected array $data = [];

    /**
     * Daftar field numerik umum yang otomatis dikonversi ke integer
     */
    protected array $autoNumericKeys = [
        'id',
        'barang_id',
        'kategori_id',
        'satuan_id',
        'user_id',
        'stok',
        'minimum_stok',
        'jumlah',
        'stok_sebelum',
        'stok_sesudah',
        'per_page',
        'page'
    ];

    public function __construct() {
        $jsonInput = [];
        $raw = file_get_contents('php://input');
        if ($raw) {
            $decoded = json_decode($raw, true);
            if (is_array($decoded)) {
                $jsonInput = $decoded;
            }
        }

        $merged = array_merge($_GET, $_POST, $jsonInput);
        foreach ($merged as $key => $value) {
            $this->data[$key] = $this->normalizeValue((string) $key, $value);
        }
    }

    /**
     * Otomatis sanitasi string (anti-malware/null-byte/script) dan konversi angka pada field numerik
     */
    protected function normalizeValue(string $key, mixed $val, array $rules = []): mixed {
        if (is_string($val)) {
            $val = Security::sanitizeString($val, $key === 'password');
        }

        $isNumericRule = in_array('numeric', $rules, true) || in_array($key, $this->autoNumericKeys, true);
        if ($isNumericRule && $val !== null && $val !== '' && is_numeric($val)) {
            return str_contains((string) $val, '.') ? (float) $val : (int) $val;
        }

        return $val;
    }

    public function all(): array {
        return $this->data;
    }

    public function only(array $keys): array {
        $result = [];
        foreach ($keys as $key) {
            if (array_key_exists($key, $this->data)) {
                $result[$key] = $this->data[$key];
            }
        }
        return $result;
    }

    public function get(string $key, mixed $default = null): mixed {
        return $this->data[$key] ?? $default;
    }

    public function input(string $key, mixed $default = null): mixed {
        return $this->data[$key] ?? $default;
    }

    /**
     * Override pada child class di app/Http/Requests/*Request.php
     */
    public function rules(): array {
        return [];
    }

    /**
     * Jalankan validasi sesuai rules() pada FormRequest + Auto-Cast tipe data
     */
    public function validated(): array {
        $rules = $this->rules();
        $validated = [];

        foreach ($rules as $field => $ruleString) {
            $ruleParts = explode('|', $ruleString);
            $rawVal = $this->data[$field] ?? null;

            if (in_array('required', $ruleParts, true) && ($rawVal === null || $rawVal === '')) {
                throw new InvalidArgumentException("Field [{$field}] wajib diisi.");
            }

            if ($rawVal === null || $rawVal === '') {
                continue;
            }

            if (in_array('numeric', $ruleParts, true) && !is_numeric($rawVal)) {
                throw new InvalidArgumentException("Field [{$field}] harus berupa angka.");
            }

            $validated[$field] = $this->normalizeValue($field, $rawVal, $ruleParts);
        }

        // Sertakan juga field opsional lain yang dikirim
        foreach ($this->data as $k => $v) {
            if (!array_key_exists($k, $validated) && !array_key_exists($k, $rules)) {
                $validated[$k] = $this->normalizeValue((string) $k, $v);
            }
        }

        return $validated;
    }
}
