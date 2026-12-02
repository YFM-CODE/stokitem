<?php
/**
 * Repository Master Kategori (Menggunakan Relasi hasMany pada Model Kategori)
 * app/Repositories/KategoriRepository.php
 */

class KategoriRepository implements KategoriInterface {
    private Kategori $model;

    public function __construct(Kategori $model) {
        $this->model = $model;
    }

    public function getAll(array $filters = []): array {
        $items = $this->model->withCount('barang', 'jumlah_barang', 'id ASC');

        if (!empty($filters['search'])) {
            $items = QueryFilter::applySearch($items, $filters['search'], ['kode_kategori', 'nama_kategori', 'deskripsi']);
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
