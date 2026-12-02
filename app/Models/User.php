<?php
/**
 * Model User (Tabel: users)
 * app/Models/User.php
 */

class User extends Model {
    protected string $table = 'users';

    protected array $fillable = [
        'name',
        'username',
        'email',
        'password',
        'role',
    ];

    protected array $hidden = [
        'password',
    ];

    /**
     * Relasi One-to-Many: Satu Pengguna dapat mencatat banyak Transaksi Mutasi Stok
     */
    public function mutasiStok(): array {
        return $this->hasMany(MutasiStok::class, 'user_id', 'id');
    }
}
