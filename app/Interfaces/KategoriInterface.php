<?php
/**
 * Kontrak Interface Master Kategori
 * app/Interfaces/KategoriInterface.php
 */

interface KategoriInterface {
    public function getAll(array $filters = []): array;
    public function create(array $data): bool;
    public function update(int $id, array $data): bool;
    public function delete(int $id): bool;
}
