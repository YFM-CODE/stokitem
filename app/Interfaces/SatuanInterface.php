<?php
/**
 * Kontrak Interface Master Satuan
 * app/Interfaces/SatuanInterface.php
 */

interface SatuanInterface {
    public function getAll(array $filters = []): array;
    public function create(array $data): bool;
    public function update(int $id, array $data): bool;
    public function delete(int $id): bool;
}
