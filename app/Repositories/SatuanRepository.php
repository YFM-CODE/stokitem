<?php
/**
 * Repository Master Satuan (Menggunakan Relasi hasMany pada Model Satuan)
 * app/Repositories/SatuanRepository.php
 */

class SatuanRepository implements SatuanInterface {
    private Satuan $model;

    public function __construct(Satuan $model) {
        $this->model = $model;
    }

    public function getAll(array $filters = []): array {
        $items = $this->model->withCount('barang', 'jumlah_barang', 'id ASC');

        if (!empty($filters['search'])) {
            $items = QueryFilter::applySearch($items, $filters['search'], ['kode_satuan', 'nama_satuan', 'keterangan']);
        }

        return $items;
    }

    public function create(array $data): bool {
        return $this->model->create($data);
    }

    public function update(int $id, array $data): bool {
        return $this->model->update($id, $data);
    }

    public function delete(int $id): bool {
        return $this->model->delete($id);
    }
}
