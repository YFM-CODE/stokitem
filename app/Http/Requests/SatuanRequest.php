<?php
/**
 * SatuanRequest — Validasi Input Master Satuan Hitung
 * app/Http/Requests/SatuanRequest.php
 */

class SatuanRequest extends Request {
    public function rules(): array {
        return [
            'kode_satuan' => 'required',
            'nama_satuan' => 'required',
        ];
    }
}
