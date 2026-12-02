<?php
/**
 * BarangController — Master Data Barang & Export
 * app/Http/Controllers/BarangController.php
 */

class BarangController extends Controller {
    private BarangInterface $barangInterface;
    private BarangHandler $handler;

    public function __construct(
        BarangInterface $barangInterface,
        BarangHandler $handler
    ) {
        $this->barangInterface = $barangInterface;
        $this->handler = $handler;
    }

    public function index(Request $request) {
        try {
            $filters = $request->only([
                'search',
                'kategori_id',
                'stok_kritis',
                'stok_aman',
                'per_page',
                'page',
                'sort_by',
                'sort_direction'
            ]);
            $data = $this->barangInterface->getAll($filters);

            return Api::response(
                $data,
                'Berhasil mengambil semua master barang.',
                Response::HTTP_OK
            );
        } catch (\Exception $e) {
            return Api::response(
                null,
                'Gagal mengambil master barang: ' . $e->getMessage(),
                Response::HTTP_INTERNAL_SERVER_ERROR
            );
        }
    }

    public function store(BarangRequest $request) {
        DB::beginTransaction();

        try {
            $barang = $this->barangInterface->create($request->validated());

            DB::commit();

            return Api::response(
                $barang,
                'Berhasil menyimpan master barang.',
                Response::HTTP_OK
            );
        } catch (\Exception $e) {
            DB::rollBack();

            return Api::response(
                null,
                'Gagal menyimpan master barang: ' . $e->getMessage(),
                Response::HTTP_BAD_REQUEST
            );
        }
    }

    public function update(BarangRequest $request) {
        DB::beginTransaction();

        try {
            $barang = $this->barangInterface->update($request->get('id', 0), $request->validated());

            DB::commit();

            return Api::response(
                $barang,
                'Berhasil memperbarui master barang.',
                Response::HTTP_OK
            );
        } catch (\Exception $e) {
            DB::rollBack();

            return Api::response(
                null,
                'Gagal memperbarui master barang: ' . $e->getMessage(),
                Response::HTTP_BAD_REQUEST
            );
        }
    }

    public function destroy(Request $request) {
        DB::beginTransaction();

        try {
            $this->barangInterface->delete($request->get('id', 0));

            DB::commit();

            return Api::response(
                null,
                'Berhasil menghapus master barang.',
                Response::HTTP_OK
            );
        } catch (\Exception $e) {
            DB::rollBack();

            return Api::response(
                null,
                'Gagal menghapus master barang: ' . $e->getMessage(),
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
