<?php
/**
 * MutasiController — Operasional Mutasi Stok & Export
 * app/Http/Controllers/MutasiController.php
 */

class MutasiController extends Controller {
    private MutasiInterface $mutasiInterface;
    private MutasiStokHandler $handler;

    public function __construct(
        MutasiInterface $mutasiInterface,
        MutasiStokHandler $handler
    ) {
        $this->mutasiInterface = $mutasiInterface;
        $this->handler = $handler;
    }

    public function index(Request $request) {
        try {
            $filters = $request->only([
                'search',
                'jenis_mutasi',
                'date_from',
                'date_to',
                'per_page',
                'page',
                'sort_by',
                'sort_direction'
            ]);
            $data = $this->mutasiInterface->getAll($filters);

            return Api::response(
                $data,
                'Berhasil mengambil semua riwayat mutasi stok.',
                Response::HTTP_OK
            );
        } catch (\Exception $e) {
            return Api::response(
                null,
                'Gagal mengambil riwayat mutasi stok: ' . $e->getMessage(),
                Response::HTTP_INTERNAL_SERVER_ERROR
            );
        }
    }

    public function store(MutasiRequest $request) {
        DB::beginTransaction();

        try {
            $mutasi = $this->handler->simpanMutasi($request);

            DB::commit();

            return Api::response(
                $mutasi,
                "Transaksi [{$mutasi['kode_transaksi']}] berhasil disimpan. Stok {$mutasi['nama_barang']}: {$mutasi['stok_sebelum']} -> {$mutasi['stok_sesudah']}.",
                Response::HTTP_OK
            );
        } catch (\Exception $e) {
            DB::rollBack();

            return Api::response(
                null,
                'Gagal menyimpan mutasi stok: ' . $e->getMessage(),
                Response::HTTP_BAD_REQUEST
            );
        }
    }

    public function exportExcel(Request $request) {
        $perPage = $request->get('per_page', 100);
        $filters = $request->all();
        try {
            $this->handler->exportExcel($filters, $perPage);
        } catch (\Exception $e) {
            return Api::response(null, $e->getMessage(), Response::HTTP_BAD_REQUEST);
        }
    }

    public function exportPDF(Request $request) {
        $perPage = $request->get('per_page', 100);
        $filters = $request->all();
        try {
            $this->handler->exportPDF($filters, $perPage);
        } catch (\Exception $e) {
            return Api::response(null, $e->getMessage(), Response::HTTP_BAD_REQUEST);
        }
    }
}
