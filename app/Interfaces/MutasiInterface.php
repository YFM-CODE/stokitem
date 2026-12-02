<?php
/**
 * Kontrak Interface Operasional Mutasi Stok
 * app/Interfaces/MutasiInterface.php
 */

interface MutasiInterface {
    public function getAll(array $filters = []): array;
    public function create(array $data): bool;
    public function getSummaryMutasi(): array;
}
