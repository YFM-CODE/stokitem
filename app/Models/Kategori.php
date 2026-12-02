<?php
/**
 * Model Kategori (Tabel: kategori)
 * app/Models/Kategori.php
 */

class Kategori extends Model {
    protected string $table = 'kategori';

    protected array $fillable = [
        'kode_kategori',
        'nama_kategori',
        'deskripsi',
    ];

    /**
     * Relasi One-to-Many: Satu Kategori memiliki banyak Barang
     */
    public function barang(): array {
        return $this->hasMany(Barang::class, 'kategori_id', 'id');
    }
}
