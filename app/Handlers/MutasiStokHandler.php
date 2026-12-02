<?php
/**
 * MutasiStokHandler — Logika Bisnis & Export Transaksi Mutasi Stok (Menggunakan MutasiExport, Excel, & Pdf)
 * app/Handlers/MutasiStokHandler.php
 */

class MutasiStokHandler {
    private BarangInterface $barangInterface;
    private MutasiInterface $mutasiInterface;

    public function __construct(
        BarangInterface $barangInterface,
        MutasiInterface $mutasiInterface
    ) {
        $this->barangInterface = $barangInterface;
        $this->mutasiInterface = $mutasiInterface;
    }

    public function simpanMutasi(MutasiRequest $request): array {
        $data = $request->validated();

        $userId   = $_SESSION['user']['id'] ?? 0;
        $barangId = $data['barang_id'];
        $jenisRaw = strtolower($data['jenis_mutasi']);
        $inputVal = $data['jumlah'];
        $tanggal  = $data['tanggal'] ?: date('Y-m-d');
        $ket      = $data['keterangan'] ?? '';

        if ($barangId <= 0) {
            throw new InvalidArgumentException("Barang wajib dipilih.");
        }

        if (!in_array($jenisRaw, JenisMutasi::values(), true)) {
            throw new InvalidArgumentException("Jenis mutasi tidak valid (harus 'masuk', 'keluar', atau 'opname').");
        }

        if ($jenisRaw === JenisMutasi::OPNAME->value) {
            if ($inputVal < 0) {
                throw new InvalidArgumentException("Stok fisik aktual pada Stock Opname tidak boleh negatif.");
            }
        } elseif ($inputVal <= 0) {
            throw new InvalidArgumentException("Jumlah unit mutasi harus lebih besar dari 0.");
        }

        $barang = $this->barangInterface->findById($barangId);
        if (!$barang) {
            throw new RuntimeException("Data barang tidak ditemukan.");
        }

        $stokSebelum = $barang['stok'];

        if ($jenisRaw === JenisMutasi::MASUK->value) {
            $stokSesudah = $stokSebelum + $inputVal;
            $jumlahTercatat = $inputVal;
            $prefix = 'TRX-IN-';
        } elseif ($jenisRaw === JenisMutasi::KELUAR->value) {
            if ($inputVal > $stokSebelum) {
                throw new RuntimeException("Stok barang [{$barang['nama_barang']}] tidak mencukupi! Stok tersedia saat ini: {$stokSebelum}.");
            }
            $stokSesudah = $stokSebelum - $inputVal;
            $jumlahTercatat = $inputVal;
            $prefix = 'TRX-OUT-';
        } else {
            // Penyesuaian Stok (Stock Opname): $inputVal adalah stok fisik aktual di gudang
            $stokSesudah = $inputVal;
            $jumlahTercatat = abs($stokSesudah - $stokSebelum);
            $prefix = 'TRX-OPN-';
        }

        $kodeTransaksi = $prefix . date('ymdHis') . '-' . random_int(10, 99);

        // 1. Update stok barang
        $this->barangInterface->updateStok($barangId, $stokSesudah);

        // 2. Simpan riwayat transaksi & Audit Trail (user_id)
        $this->mutasiInterface->create([
            'kode_transaksi' => $kodeTransaksi,
            'barang_id'      => $barangId,
            'user_id'        => $userId,
            'jenis_mutasi'   => $jenisRaw,
            'jumlah'         => $jumlahTercatat,
            'stok_sebelum'   => $stokSebelum,
            'stok_sesudah'   => $stokSesudah,
            'tanggal'        => $tanggal,
            'keterangan'     => $ket
        ]);

        return [
            'kode_transaksi' => $kodeTransaksi,
            'nama_barang'    => $barang['nama_barang'],
            'jenis_mutasi'   => $jenisRaw,
            'jumlah'         => $jumlahTercatat,
            'stok_sebelum'   => $stokSebelum,
            'stok_sesudah'   => $stokSesudah
        ];
    }

    public function exportExcel(array $filters = [], int $perPage = 100): void {
        $data = $this->mutasiInterface->getAll($filters);

        Excel::download(
            new MutasiExport($data),
            date('Ymd_His') . '_mutasi_stok.xls'
        );
    }

    public function exportPDF(array $filters = [], int $perPage = 100): void {
        $data = $this->mutasiInterface->getAll($filters);

        Pdf::download(
            new MutasiExport($data),
            date('Ymd_His') . '_mutasi_stok.pdf'
        );
    }
}
