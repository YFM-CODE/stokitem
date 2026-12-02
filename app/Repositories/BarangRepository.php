<?php
/**
 * Repository Master Barang (Menggunakan Relasi belongsTo pada Model Barang)
 * app/Repositories/BarangRepository.php
 */

class BarangRepository implements BarangInterface {
    private Barang $model;

    public function __construct(Barang $model) {
        $this->model = $model;
    }

    public function getAll(array $filters = []): array {
        $items = $this->model->with(['kategori', 'satuan'], 'id ASC');
        return !empty($filters) ? BarangFilter::apply($items, $filters) : $items;
    }

    public function findById(int $id): ?array {
        return $this->model->find($id);
    }

    public function create(array $data): bool {
        return $this->model->create($data);
    }

    public function update(int $id, array $data): bool {
        return $this->model->update($id, $data);
    }

    public function updateStok(int $id, int $stokBaru): bool {
        return $this->model->update($id, ['stok' => $stokBaru]);
    }

    public function delete(int $id): bool {
        return $this->model->delete($id);
    }

    public function getStokKritis(): array {
        return $this->model->with(['kategori', 'satuan'], 'stok ASC', 'main.stok <= main.minimum_stok');
    }
}
