<?php
/**
 * BarangRequest — Validasi Input Master Barang Inventaris
 * app/Http/Requests/BarangRequest.php
 */

class BarangRequest extends Request {
    public function rules(): array {
        return [
            'sku'          => 'required',
            'nama_barang'  => 'required',
            'kategori_id'  => 'required|numeric',
            'satuan_id'    => 'required|numeric',
            'stok'         => 'numeric',
            'minimum_stok' => 'required|numeric',
        ];
    }
}
