<?php
/**
 * Model MutasiStok (Tabel: mutasi_stok)
 * app/Models/MutasiStok.php
 */

class MutasiStok extends Model {
    protected string $table = 'mutasi_stok';

    protected array $fillable = [
        'kode_transaksi',
        'barang_id',
        'user_id',
        'jenis_mutasi',
        'jumlah',
        'stok_sebelum',
        'stok_sesudah',
        'tanggal',
        'keterangan',
    ];

    /**
     * Relasi Many-to-One: Transaksi Mutasi merujuk pada satu Barang (beserta Satuan-nya)
     */
    public function barang(): array {
        $rel = $this->belongsTo(Barang::class, 'barang_id', 'id', [
            'sku',
            'nama_barang'
        ]);
        $rel['nested'] = ['satuan'];
        return $rel;
    }

    /**
     * Relasi Many-to-One: Transaksi Mutasi dicatat oleh satu Pengguna (Audit Trail)
     */
    public function user(): array {
        return $this->belongsTo(User::class, 'user_id', 'id', [
            'name' => 'nama_petugas',
            'username',
            'role' => 'role_petugas'
        ]);
    }
}
