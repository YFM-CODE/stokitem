<?php
/**
 * Kontrak Interface Manajemen Pengguna
 * app/Interfaces/UserInterface.php
 */

interface UserInterface {
    public function getAll(array $filters = []): array;
    public function findByIdentifier(string $identifier): ?array;
    public function findById(int $id): ?array;
    public function create(array $data): bool;
    public function update(int $id, array $data): bool;
    public function delete(int $id): bool;
}
