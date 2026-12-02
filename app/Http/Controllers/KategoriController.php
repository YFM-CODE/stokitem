<?php
/**
 * KategoriController — Master Klasifikasi Kategori
 * app/Http/Controllers/KategoriController.php
 */

class KategoriController extends Controller {
    private KategoriInterface $kategoriInterface;

    public function __construct(KategoriInterface $kategoriInterface) {
        $this->kategoriInterface = $kategoriInterface;
    }

    public function index(Request $request) {
        try {
            $filters = $request->only(['search']);
            $data = $this->kategoriInterface->getAll($filters);

            return Api::response(
                $data,
                'Berhasil mengambil semua kategori.',
                Response::HTTP_OK
            );
        } catch (\Exception $e) {
            return Api::response(
                null,
                'Gagal mengambil kategori: ' . $e->getMessage(),
                Response::HTTP_INTERNAL_SERVER_ERROR
            );
        }
    }

    public function store(KategoriRequest $request) {
        DB::beginTransaction();

        try {
            $kategori = $this->kategoriInterface->create($request->validated());

            DB::commit();

            return Api::response(
                $kategori,
                'Berhasil menyimpan kategori.',
                Response::HTTP_OK
            );
        } catch (\Exception $e) {
            DB::rollBack();

            return Api::response(
                null,
                'Gagal menyimpan kategori: ' . $e->getMessage(),
                Response::HTTP_BAD_REQUEST
            );
        }
    }

    public function update(KategoriRequest $request) {
        DB::beginTransaction();

        try {
            $kategori = $this->kategoriInterface->update($request->get('id', 0), $request->validated());

            DB::commit();

            return Api::response(
                $kategori,
                'Berhasil memperbarui kategori.',
                Response::HTTP_OK
            );
        } catch (\Exception $e) {
            DB::rollBack();

            return Api::response(
                null,
                'Gagal memperbarui kategori: ' . $e->getMessage(),
                Response::HTTP_BAD_REQUEST
            );
        }
    }

    public function destroy(Request $request) {
        DB::beginTransaction();

        try {
            $this->kategoriInterface->delete($request->get('id', 0));

            DB::commit();

            return Api::response(
                null,
                'Berhasil menghapus kategori.',
                Response::HTTP_OK
            );
        } catch (\Exception $e) {
            DB::rollBack();

            return Api::response(
                null,
                'Gagal menghapus kategori: ' . $e->getMessage(),
                Response::HTTP_BAD_REQUEST
            );
        }
    }
}
