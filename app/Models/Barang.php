<?php
/**
 * Model Barang (Tabel: barang)
 * app/Models/Barang.php
 */

class Barang extends Model {
    protected string $table = 'barang';

    protected array $fillable = [
        'sku',
        'nama_barang',
        'kategori_id',
        'satuan_id',
        'stok',
        'minimum_stok',
    ];

    /**
     * Relasi Many-to-One: Barang dimiliki oleh satu Kategori
     */
    public function kategori(): array {
        return $this->belongsTo(Kategori::class, 'kategori_id', 'id', [
            'kode_kategori',
            'nama_kategori'
        ]);
    }

    /**
     * Relasi Many-to-One: Barang menggunakan satu Satuan Hitung
     */
    public function satuan(): array {
        return $this->belongsTo(Satuan::class, 'satuan_id', 'id', [
            'kode_satuan',
            'nama_satuan'
        ]);
    }

    /**
     * Relasi One-to-Many: Satu Barang memiliki banyak riwayat Mutasi Stok
     */
    public function mutasiStok(): array {
        return $this->hasMany(MutasiStok::class, 'barang_id', 'id');
    }
}
