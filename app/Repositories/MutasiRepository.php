<?php
/**
 * Repository Operasional Mutasi Stok (Menggunakan Relasi belongsTo pada Model MutasiStok)
 * app/Repositories/MutasiRepository.php
 */

class MutasiRepository implements MutasiInterface {
    private MutasiStok $model;

    public function __construct(MutasiStok $model) {
        $this->model = $model;
    }

    public function getAll(array $filters = []): array {
        $items = $this->model->with(['barang', 'user'], 'id DESC');
        return !empty($filters) ? MutasiFilter::apply($items, $filters) : $items;
    }

    public function create(array $data): bool {
        return $this->model->create($data);
    }

    public function getSummaryMutasi(): array {
        $db = $this->model->getConnection();
        $table = $this->model->getTable();
        $sql = "SELECT
                    COALESCE(SUM(CASE WHEN jenis_mutasi = 'masuk' THEN jumlah ELSE 0 END), 0) AS total_unit_masuk,
                    COALESCE(SUM(CASE WHEN jenis_mutasi = 'keluar' THEN jumlah ELSE 0 END), 0) AS total_unit_keluar,
                    COUNT(CASE WHEN jenis_mutasi = 'masuk' THEN 1 END) AS frekuensi_masuk,
                    COUNT(CASE WHEN jenis_mutasi = 'keluar' THEN 1 END) AS frekuensi_keluar
                FROM {$table}";
        $res = $db->query($sql);
        $totals = $res ? $res->fetch_assoc() : [
            'total_unit_masuk' => 0,
            'total_unit_keluar' => 0,
            'frekuensi_masuk' => 0,
            'frekuensi_keluar' => 0
        ];

        $chartSql = "SELECT b.nama_barang, b.sku,
                        COALESCE(SUM(CASE WHEN m.jenis_mutasi = 'masuk' THEN m.jumlah ELSE 0 END), 0) AS masuk,
                        COALESCE(SUM(CASE WHEN m.jenis_mutasi = 'keluar' THEN m.jumlah ELSE 0 END), 0) AS keluar
                     FROM barang b
                     LEFT JOIN {$table} m ON m.barang_id = b.id
                     GROUP BY b.id, b.nama_barang, b.sku
                     ORDER BY b.id ASC
                     LIMIT 6";
        $chartRes = $db->query($chartSql);
        $chartData = $chartRes ? $chartRes->fetch_all(MYSQLI_ASSOC) : [];

        return [
            'totals' => $totals,
            'chart'  => $chartData
        ];
    }
}
