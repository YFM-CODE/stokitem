<?php
/**
 * Seeder: InventorySeeder (Master Kategori, Satuan, Barang, & Mutasi Awal)
 * database/seeders/InventorySeeder.php
 */

class InventorySeeder {
    public function run(mysqli $db): void {
        // 1. Seed Kategori
        $kategoris = [
            ['KAT-ELK', 'Elektronik', 'Perangkat dan aksesoris elektronik'],
            ['KAT-BBK', 'Bahan Baku', 'Material produksi dan persediaan utama'],
            ['KAT-ATK', 'ATK & Kemasan', 'Alat tulis kantor dan perlengkapan packing'],
        ];
        $stmtKat = $db->prepare("INSERT INTO kategori (kode_kategori, nama_kategori, deskripsi) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE nama_kategori = VALUES(nama_kategori), deskripsi = VALUES(deskripsi)");
        foreach ($kategoris as $k) {
            $stmtKat->bind_param('sss', $k[0], $k[1], $k[2]);
            $stmtKat->execute();
        }
        $stmtKat->close();

        // 2. Seed Satuan
        $satuans = [
            ['PCS', 'Pcs (Pieces)', 'Satuan per buah/biji'],
            ['BOX', 'Box / Kotak', 'Kemasan kotak menengah'],
            ['KRT', 'Karton', 'Kemasan karton besar'],
            ['UNT', 'Unit', 'Satuan unit perangkat utuh'],
        ];
        $stmtSat = $db->prepare("INSERT INTO satuan (kode_satuan, nama_satuan, keterangan) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE nama_satuan = VALUES(nama_satuan), keterangan = VALUES(keterangan)");
        foreach ($satuans as $s) {
            $stmtSat->bind_param('sss', $s[0], $s[1], $s[2]);
            $stmtSat->execute();
        }
        $stmtSat->close();

        // Ambil ID Kategori & Satuan pertama
        $katElk = (int) ($db->query("SELECT id FROM kategori WHERE kode_kategori='KAT-ELK'")->fetch_assoc()['id'] ?? 1);
        $katBbk = (int) ($db->query("SELECT id FROM kategori WHERE kode_kategori='KAT-BBK'")->fetch_assoc()['id'] ?? 1);
        $katAtk = (int) ($db->query("SELECT id FROM kategori WHERE kode_kategori='KAT-ATK'")->fetch_assoc()['id'] ?? 1);

        $satUnt = (int) ($db->query("SELECT id FROM satuan WHERE kode_satuan='UNT'")->fetch_assoc()['id'] ?? 1);
        $satPcs = (int) ($db->query("SELECT id FROM satuan WHERE kode_satuan='PCS'")->fetch_assoc()['id'] ?? 1);
        $satBox = (int) ($db->query("SELECT id FROM satuan WHERE kode_satuan='BOX'")->fetch_assoc()['id'] ?? 1);
        $satKrt = (int) ($db->query("SELECT id FROM satuan WHERE kode_satuan='KRT'")->fetch_assoc()['id'] ?? 1);

        // 3. Seed Master Barang (Termasuk barang dengan stok menipis/kritis: stok <= minimum_stok)
        $barangs = [
            ['SKU-ELK-001', 'Scanner Barcode Wireless 2D', $katElk, $satUnt, 24, 5],
            ['SKU-ELK-002', 'Printer Thermal Label 80mm', $katElk, $satUnt, 3, 5],   // Stok kritis (3 <= 5)
            ['SKU-BBK-001', 'Kertas Thermal Roll 80x80', $katBbk, $satBox, 4, 10],   // Stok kritis (4 <= 10)
            ['SKU-ATK-001', 'Lakban Coklat Gudang 48mm', $katAtk, $satKrt, 18, 6],
            ['SKU-ATK-002', 'Plastik Bubble Wrap Roll', $katAtk, $satPcs, 2, 5],     // Stok kritis (2 <= 5)
        ];

        $stmtBrg = $db->prepare("INSERT INTO barang (sku, nama_barang, kategori_id, satuan_id, stok, minimum_stok) VALUES (?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE nama_barang = VALUES(nama_barang), minimum_stok = VALUES(minimum_stok)");
        foreach ($barangs as $b) {
            $stmtBrg->bind_param('ssiiii', $b[0], $b[1], $b[2], $b[3], $b[4], $b[5]);
            $stmtBrg->execute();
        }
        $stmtBrg->close();

        // 4. Seed Contoh Mutasi Stok Awal (Jika tabel mutasi_stok masih kosong)
        $countMutasi = (int) ($db->query("SELECT COUNT(*) AS total FROM mutasi_stok")->fetch_assoc()['total'] ?? 0);
        if ($countMutasi === 0) {
            $adminId = (int) ($db->query("SELECT id FROM users WHERE role='Admin' LIMIT 1")->fetch_assoc()['id'] ?? 1);
            $petugasId = (int) ($db->query("SELECT id FROM users WHERE role='Petugas' LIMIT 1")->fetch_assoc()['id'] ?? $adminId);
            $brg1 = (int) ($db->query("SELECT id FROM barang WHERE sku='SKU-ELK-001'")->fetch_assoc()['id'] ?? 1);
            $brg2 = (int) ($db->query("SELECT id FROM barang WHERE sku='SKU-ELK-002'")->fetch_assoc()['id'] ?? 1);

            $today = date('Y-m-d');
            $yesterday = date('Y-m-d', strtotime('-1 day'));

            $mutasis = [
                ['TRX-IN-0001', $brg1, $adminId, 'masuk', 30, 0, 30, $yesterday, 'Stok awal pengadaan gudang'],
                ['TRX-OUT-0001', $brg1, $petugasId, 'keluar', 6, 30, 24, $today, 'Distribusi ke cabang toko utama'],
                ['TRX-IN-0002', $brg2, $adminId, 'masuk', 8, 0, 8, $yesterday, 'Penerimaan dari supplier resmi'],
                ['TRX-OUT-0002', $brg2, $petugasId, 'keluar', 4, 8, 4, $today, 'Pemakaian operasional kasir & gudang'],
                ['TRX-OPN-0001', $brg2, $petugasId, 'opname', 1, 4, 3, $today, 'Penyesuaian Stock Opname fisik gudang'],
            ];

            $stmtMut = $db->prepare("INSERT INTO mutasi_stok (kode_transaksi, barang_id, user_id, jenis_mutasi, jumlah, stok_sebelum, stok_sesudah, tanggal, keterangan) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
            foreach ($mutasis as $m) {
                $stmtMut->bind_param('siisiiiss', $m[0], $m[1], $m[2], $m[3], $m[4], $m[5], $m[6], $m[7], $m[8]);
                $stmtMut->execute();
            }
            $stmtMut->close();
        }

        echo "  [OK] InventorySeeder: Kategori, Satuan, Master Barang, & Mutasi Awal berhasil disemai.\n";
    }
}
