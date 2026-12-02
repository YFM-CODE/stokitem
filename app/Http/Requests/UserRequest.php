<?php
/**
 * UserRequest — Validasi Input Manajemen Pengguna
 * app/Http/Requests/UserRequest.php
 */

class UserRequest extends Request {
    public function rules(): array {
        return [
            'name'     => 'required',
            'username' => 'required',
            'email'    => 'required',
            'role'     => 'required',
        ];
    }
}
