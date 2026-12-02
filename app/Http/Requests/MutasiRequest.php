<?php
/**
 * MutasiRequest — Validasi Input Transaksi Mutasi Barang Masuk & Keluar
 * app/Http/Requests/MutasiRequest.php
 */

class MutasiRequest extends Request {
    public function rules(): array {
        return [
            'barang_id'    => 'required|numeric',
            'jenis_mutasi' => 'required',
            'jumlah'       => 'required|numeric',
            'tanggal'      => 'required',
        ];
    }
}
