<?php

class WelcomeController extends Controller {
    public function index() {
        $this->view('welcome', [
            'judul_halaman' => 'Sistem Informasi Stok Item'
        ]);
    }
}
