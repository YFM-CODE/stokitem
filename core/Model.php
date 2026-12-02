<?php
/**
 * Base Model Engine (Active Record, Relasi belongsTo & hasMany ala Eloquent)
 * core/Model.php
 */

abstract class Model {
    protected string $table = '';
    protected string $primaryKey = 'id';
    protected array $fillable = [];
    protected array $hidden = [];
    protected ?mysqli $db = null;

    public function getTable(): string {
        return $this->table;
    }

    public function getPrimaryKey(): string {
        return $this->primaryKey;
    }

    public function getConnection(): mysqli {
        if ($this->db === null) {
            $this->db = Database::getInstance()->getConnection();
        }
        return $this->db;
    }

    /**
     * Definisi Relasi Many-to-One (belongsTo)
     *
     * @param string $relatedClass Nama class Model tujuan (misal: Kategori::class)
     * @param string $foreignKey   Nama kolom foreign key pada tabel ini (misal: 'kategori_id')
     * @param string $ownerKey     Nama primary key pada tabel tujuan (default: 'id')
     * @param array  $columns      Kolom spesifik dari tabel relasi yang disertakan saat eager load / join
     */
    protected function belongsTo(
        string $relatedClass,
        string $foreignKey,
        string $ownerKey = 'id',
        array $columns = []
    ): array {
        /** @var Model $related */
        $related = Container::resolve($relatedClass);
        return [
            'type'       => 'belongsTo',
            'model'      => $related,
            'table'      => $related->getTable(),
            'foreignKey' => $foreignKey,
            'ownerKey'   => $ownerKey,
            'columns'    => $columns
        ];
    }

    /**
     * Definisi Relasi One-to-Many (hasMany)
     *
     * @param string $relatedClass Nama class Model anak (misal: Barang::class)
     * @param string $foreignKey   Nama kolom foreign key pada tabel anak (misal: 'kategori_id')
     * @param string $localKey     Nama primary key pada tabel ini (default: 'id')
     */
    protected function hasMany(
        string $relatedClass,
        string $foreignKey,
        string $localKey = 'id'
    ): array {
        /** @var Model $related */
        $related = Container::resolve($relatedClass);
        return [
            'type'       => 'hasMany',
            'model'      => $related,
            'table'      => $related->getTable(),
            'foreignKey' => $foreignKey,
            'localKey'   => $localKey
        ];
    }

    /**
     * Ambil seluruh data beserta relasi belongsTo yang didefinisikan pada Model
     *
     * @param array  $relations   Daftar nama method relasi belongsTo pada Model (misal: ['kategori', 'satuan'])
     * @param string $orderBy     Urutan data (misal: 'id ASC')
     * @param string $whereClause Kondisi tambahan opsional (misal: 'main.stok <= main.minimum_stok')
     */
    public function with(array $relations, string $orderBy = 'id ASC', string $whereClause = ''): array {
        $db = $this->getConnection();
        $selects = ['main.*'];
        $joins = [];

        foreach ($relations as $idx => $relName) {
            if (!method_exists($this, $relName)) {
                throw new RuntimeException("Relasi [{$relName}] tidak ditemukan pada Model [" . static::class . "].");
            }

            $rel = $this->$relName();
            if (($rel['type'] ?? '') !== 'belongsTo') {
                continue;
            }

            $alias = "rel_{$idx}";
            $relTable = $rel['table'];
            $fk = $rel['foreignKey'];
            $ok = $rel['ownerKey'];

            $joins[] = "JOIN {$relTable} {$alias} ON main.{$fk} = {$alias}.{$ok}";

            foreach ($rel['columns'] as $colKey => $colVal) {
                if (is_int($colKey)) {
                    $selects[] = "{$alias}.{$colVal}";
                } else {
                    $selects[] = "{$alias}.{$colKey} AS {$colVal}";
                }
            }

            // Mendukung nested belongsTo 1 tingkat (misal MutasiStok -> Barang -> Satuan)
            if (!empty($rel['nested'])) {
                $parentModel = $rel['model'];
                foreach ($rel['nested'] as $nIdx => $nestedRelName) {
                    if (method_exists($parentModel, $nestedRelName)) {
                        $nRel = $parentModel->$nestedRelName();
                        $nAlias = "nrel_{$idx}_{$nIdx}";
                        $joins[] = "JOIN {$nRel['table']} {$nAlias} ON {$alias}.{$nRel['foreignKey']} = {$nAlias}.{$nRel['ownerKey']}";
                        foreach ($nRel['columns'] as $cKey => $cVal) {
                            $selects[] = is_int($cKey) ? "{$nAlias}.{$cVal}" : "{$nAlias}.{$cKey} AS {$cVal}";
                        }
                    }
                }
            }
        }

        $selectSql = implode(', ', $selects);
        $joinSql   = implode(' ', $joins);
        $whereSql  = $whereClause !== '' ? "WHERE {$whereClause}" : '';

        $sql = "SELECT {$selectSql} FROM {$this->table} main {$joinSql} {$whereSql} ORDER BY main.{$orderBy}";
        $res = $db->query($sql);
        $rows = $res ? $res->fetch_all(MYSQLI_ASSOC) : [];

        return array_map(fn($r) => $this->hideFields($r), $rows);
    }

    /**
     * Ambil seluruh data beserta perhitungan jumlah relasi hasMany (misal: jumlah_barang pada Kategori/Satuan)
     */
    public function withCount(string $relationName, string $countAlias = '', string $orderBy = 'id ASC'): array {
        if (!method_exists($this, $relationName)) {
            throw new RuntimeException("Relasi [{$relationName}] tidak ditemukan pada Model [" . static::class . "].");
        }

        $rel = $this->$relationName();
        $relTable = $rel['table'];
        $fk = $rel['foreignKey'];
        $lk = $rel['localKey'];
        $alias = $countAlias !== '' ? $countAlias : "jumlah_{$relationName}";

        $db = $this->getConnection();
        $sql = "SELECT main.*, (SELECT COUNT(*) FROM {$relTable} sub WHERE sub.{$fk} = main.{$lk}) AS {$alias}
                FROM {$this->table} main
                ORDER BY main.{$orderBy}";
        $res = $db->query($sql);
        $rows = $res ? $res->fetch_all(MYSQLI_ASSOC) : [];

        return array_map(fn($r) => $this->hideFields($r), $rows);
    }

    /**
     * Saring hanya atribut yang terdaftar di $fillable
     */
    protected function filterFillable(array $data): array {
        if (empty($this->fillable)) {
            return $data;
        }
        return array_intersect_key($data, array_flip($this->fillable));
    }

    /**
     * Sembunyikan atribut sensitif yang terdaftar di $hidden
     */
    public function hideFields(array $row): array {
        foreach ($this->hidden as $field) {
            unset($row[$field]);
        }
        return $row;
    }

    public function all(string $orderBy = 'id ASC'): array {
        $db = $this->getConnection();
        $sql = "SELECT * FROM {$this->table} ORDER BY {$orderBy}";
        $res = $db->query($sql);
        $rows = $res ? $res->fetch_all(MYSQLI_ASSOC) : [];
        return array_map(fn($r) => $this->hideFields($r), $rows);
    }

    public function find(int $id): ?array {
        $db = $this->getConnection();
        $stmt = $db->prepare("SELECT * FROM {$this->table} WHERE {$this->primaryKey} = ? LIMIT 1");
        $stmt->bind_param('i', $id);
        $stmt->execute();
        $res = $stmt->get_result();
        $row = $res ? $res->fetch_assoc() : null;
        $stmt->close();
        return $row ? $this->hideFields($row) : null;
    }

    public function create(array $data): bool {
        $db = $this->getConnection();
        $filtered = $this->filterFillable($data);
        $columns = array_keys($filtered);
        $placeholders = implode(', ', array_fill(0, count($columns), '?'));
        $colNames = implode(', ', $columns);

        $types = '';
        $values = [];
        foreach ($filtered as $val) {
            $types .= is_int($val) ? 'i' : (is_float($val) ? 'd' : 's');
            $values[] = $val;
        }

        $sql = "INSERT INTO {$this->table} ({$colNames}) VALUES ({$placeholders})";
        $stmt = $db->prepare($sql);
        if (!$stmt) {
            throw new RuntimeException("Gagal menyiapkan query insert pada {$this->table}: " . $db->error);
        }

        $stmt->bind_param($types, ...$values);
        $ok = $stmt->execute();
        if (!$ok) {
            $err = $stmt->error;
            $stmt->close();
            throw new RuntimeException("Gagal menyimpan data ke {$this->table}: " . $err);
        }
        $stmt->close();
        return true;
    }

    public function update(int $id, array $data): bool {
        if ($id <= 0) {
            throw new InvalidArgumentException("ID pada {$this->table} tidak valid.");
        }
        $db = $this->getConnection();
        $filtered = $this->filterFillable($data);
        $sets = [];
        $types = '';
        $values = [];

        foreach ($filtered as $col => $val) {
            $sets[] = "{$col} = ?";
            $types .= is_int($val) ? 'i' : (is_float($val) ? 'd' : 's');
            $values[] = $val;
        }

        $types .= 'i';
        $values[] = $id;
        $setClause = implode(', ', $sets);

        $sql = "UPDATE {$this->table} SET {$setClause} WHERE {$this->primaryKey} = ?";
        $stmt = $db->prepare($sql);
        if (!$stmt) {
            throw new RuntimeException("Gagal menyiapkan query update pada {$this->table}: " . $db->error);
        }

        $stmt->bind_param($types, ...$values);
        $ok = $stmt->execute();
        if (!$ok) {
            $err = $stmt->error;
            $stmt->close();
            throw new RuntimeException("Gagal memperbarui data pada {$this->table}: " . $err);
        }
        $stmt->close();
        return true;
    }

    public function delete(int $id): bool {
        if ($id <= 0) {
            throw new InvalidArgumentException("ID pada {$this->table} tidak valid.");
        }
        $db = $this->getConnection();
        $stmt = $db->prepare("DELETE FROM {$this->table} WHERE {$this->primaryKey} = ?");
        $stmt->bind_param('i', $id);
        $ok = $stmt->execute();
        if (!$ok) {
            $err = $stmt->error;
            $stmt->close();
            throw new RuntimeException("Data pada {$this->table} tidak dapat dihapus karena masih berelasi: " . $err);
        }
        $stmt->close();
        return true;
    }
}
