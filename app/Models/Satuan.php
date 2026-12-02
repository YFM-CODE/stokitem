<?php
/**
 * Model Satuan (Tabel: satuan)
 * app/Models/Satuan.php
 */

class Satuan extends Model {
    protected string $table = 'satuan';

    protected array $fillable = [
        'kode_satuan',
        'nama_satuan',
        'keterangan',
    ];

    /**
     * Relasi One-to-Many: Satu Satuan Hitung dimiliki oleh banyak Barang
     */
    public function barang(): array {
        return $this->hasMany(Barang::class, 'satuan_id', 'id');
    }
}
