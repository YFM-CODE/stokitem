<?php
/**
 * Kontrak Interface Master Barang
 * app/Interfaces/BarangInterface.php
 */

interface BarangInterface {
    public function getAll(array $filters = []): array;
    public function findById(int $id): ?array;
    public function create(array $data): bool;
    public function update(int $id, array $data): bool;
    public function updateStok(int $id, int $stokBaru): bool;
    public function delete(int $id): bool;
    public function getStokKritis(): array;
}
