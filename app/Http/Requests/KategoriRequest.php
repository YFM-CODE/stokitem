<?php
/**
 * KategoriRequest — Validasi Input Master Kategori
 * app/Http/Requests/KategoriRequest.php
 */

class KategoriRequest extends Request {
    public function rules(): array {
        return [
            'kode_kategori' => 'required',
            'nama_kategori' => 'required',
        ];
    }
}
