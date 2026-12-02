<?php
/**
 * QueryFilter — Mesin Penyaringan Umum (Search, Checkbox Boolean/Multi, Rentang Tanggal, & Sorting)
 * app/Filters/QueryFilter.php
 */

class QueryFilter {
    /**
     * Konversi nilai Checkbox ('1', 'true', true, 1) menjadi boolean murni
     */
    public static function parseBoolean(mixed $value): ?bool {
        if ($value === null || $value === '') {
            return null;
        }
        if (is_bool($value)) {
            return $value;
        }
        if (is_numeric($value)) {
            return (int) $value === 1;
        }
        if (is_string($value)) {
            return filter_var($value, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
        }
        return null;
    }

    /**
     * Filter pencarian kata kunci pada sejumlah kolom sekaligus
     */
    public static function applySearch(array $items, ?string $search, array $searchColumns): array {
        $term = strtolower(trim((string) $search));
        if ($term === '' || empty($searchColumns)) {
            return $items;
        }

        return array_values(array_filter($items, function (array $row) use ($term, $searchColumns) {
            foreach ($searchColumns as $col) {
                $val = strtolower((string) ($row[$col] ?? ''));
                if ($val !== '' && str_contains($val, $term)) {
                    return true;
                }
            }
            return false;
        }));
    }

    /**
     * Filter berdasarkan nilai tunggal atau multi-checkbox (misal: 'Admin,Petugas' atau ['Admin', 'Petugas'])
     */
    public static function applyIn(array $items, string $field, mixed $rawValues): array {
        if ($rawValues === null || $rawValues === '' || $rawValues === []) {
            return $items;
        }

        $allowed = is_array($rawValues)
            ? $rawValues
            : array_filter(array_map('trim', explode(',', (string) $rawValues)), fn($v) => $v !== '');

        if (empty($allowed)) {
            return $items;
        }

        $allowedLower = array_map(fn($v) => strtolower((string) $v), $allowed);

        return array_values(array_filter($items, function (array $row) use ($field, $allowedLower) {
            $cell = strtolower((string) ($row[$field] ?? ''));
            return in_array($cell, $allowedLower, true);
        }));
    }

    /**
     * Filter berdasarkan rentang tanggal (date_from s/d date_to)
     */
    public static function applyDateRange(array $items, string $dateField, ?string $dateFrom, ?string $dateTo): array {
        $from = trim((string) $dateFrom);
        $to   = trim((string) $dateTo);

        if ($from === '' && $to === '') {
            return $items;
        }

        return array_values(array_filter($items, function (array $row) use ($dateField, $from, $to) {
            $val = substr((string) ($row[$dateField] ?? ''), 0, 10);
            if ($val === '') return false;
            if ($from !== '' && $val < $from) return false;
            if ($to !== '' && $val > $to) return false;
            return true;
        }));
    }

    /**
     * Pengurutan data berdasarkan sort_by dan sort_direction (asc / desc)
     */
    public static function applySorting(
        array $items,
        array $filters,
        string $defaultSort = 'id',
        string $defaultDirection = 'asc'
    ): array {
        $sortBy = $filters['sort_by'] ?? $defaultSort;
        $direction = strtolower($filters['sort_direction'] ?? $defaultDirection);
        if (!in_array($direction, ['asc', 'desc'], true)) {
            $direction = $defaultDirection;
        }

        usort($items, function (array $a, array $b) use ($sortBy, $direction) {
            $valA = $a[$sortBy] ?? '';
            $valB = $b[$sortBy] ?? '';

            if (is_numeric($valA) && is_numeric($valB)) {
                $cmp = ($valA <=> $valB);
            } else {
                $cmp = strcasecmp((string) $valA, (string) $valB);
            }

            return $direction === 'desc' ? -$cmp : $cmp;
        });

        return $items;
    }
}
