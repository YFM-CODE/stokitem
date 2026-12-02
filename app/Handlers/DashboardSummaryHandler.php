<?php
/**
 * Handler Pemantauan Dashboard (Statistik, Grafik Masuk vs Keluar, & Peringatan Stok Kritis)
 * app/Handlers/DashboardSummaryHandler.php
 */

class DashboardSummaryHandler {
    private BarangInterface $barangInterface;
    private KategoriInterface $kategoriInterface;
    private SatuanInterface $satuanInterface;
    private MutasiInterface $mutasiInterface;
    private UserInterface $userInterface;

    public function __construct(
        BarangInterface $barangInterface,
        KategoriInterface $kategoriInterface,
        SatuanInterface $satuanInterface,
        MutasiInterface $mutasiInterface,
        UserInterface $userInterface
    ) {
        $this->barangInterface   = $barangInterface;
        $this->kategoriInterface = $kategoriInterface;
        $this->satuanInterface   = $satuanInterface;
        $this->mutasiInterface   = $mutasiInterface;
        $this->userInterface     = $userInterface;
    }

    public function execute(): array {
        $allBarang     = $this->barangInterface->getAll();
        $stokKritis    = $this->barangInterface->getStokKritis();
        $allKategori   = $this->kategoriInterface->getAll();
        $allSatuan     = $this->satuanInterface->getAll();
        $allUsers      = $this->userInterface->getAll();
        $mutasiSummary = $this->mutasiInterface->getSummaryMutasi();
        $recentMutasi  = array_slice($this->mutasiInterface->getAll(), 0, 5);

        $totalStokFisik = 0;
        foreach ($allBarang as $b) {
            $totalStokFisik += $b['stok'];
        }

        return [
            'stats' => [
                'total_jenis_barang' => count($allBarang),
                'total_stok_fisik'   => $totalStokFisik,
                'total_kategori'     => count($allKategori),
                'total_satuan'       => count($allSatuan),
                'total_pengguna'     => count($allUsers),
                'jumlah_stok_kritis' => count($stokKritis),
                'total_unit_masuk'   => $mutasiSummary['totals']['total_unit_masuk'] ?? 0,
                'total_unit_keluar'  => $mutasiSummary['totals']['total_unit_keluar'] ?? 0,
                'frekuensi_masuk'    => $mutasiSummary['totals']['frekuensi_masuk'] ?? 0,
                'frekuensi_keluar'   => $mutasiSummary['totals']['frekuensi_keluar'] ?? 0,
            ],
            'chart_mutasi'   => $mutasiSummary['chart'] ?? [],
            'stok_kritis'    => $stokKritis,
            'mutasi_terbaru' => $recentMutasi
        ];
    }
}
