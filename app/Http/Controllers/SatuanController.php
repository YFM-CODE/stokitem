<?php
/**
 * SatuanController — Master Klasifikasi Satuan Hitung
 * app/Http/Controllers/SatuanController.php
 */

class SatuanController extends Controller {
    private SatuanInterface $satuanInterface;

    public function __construct(SatuanInterface $satuanInterface) {
        $this->satuanInterface = $satuanInterface;
    }

    public function index(Request $request) {
        try {
            $filters = $request->only(['search']);
            $data = $this->satuanInterface->getAll($filters);

            return Api::response(
                $data,
                'Berhasil mengambil semua satuan hitung.',
                Response::HTTP_OK
            );
        } catch (\Exception $e) {
            return Api::response(
                null,
                'Gagal mengambil satuan hitung: ' . $e->getMessage(),
                Response::HTTP_INTERNAL_SERVER_ERROR
            );
        }
    }

    public function store(SatuanRequest $request) {
        DB::beginTransaction();

        try {
            $satuan = $this->satuanInterface->create($request->validated());

            DB::commit();

            return Api::response(
                $satuan,
                'Berhasil menyimpan satuan hitung.',
                Response::HTTP_OK
            );
        } catch (\Exception $e) {
            DB::rollBack();

            return Api::response(
                null,
                'Gagal menyimpan satuan hitung: ' . $e->getMessage(),
                Response::HTTP_BAD_REQUEST
            );
        }
    }

    public function update(SatuanRequest $request) {
        DB::beginTransaction();

        try {
            $satuan = $this->satuanInterface->update($request->get('id', 0), $request->validated());

            DB::commit();

            return Api::response(
                $satuan,
                'Berhasil memperbarui satuan hitung.',
                Response::HTTP_OK
            );
        } catch (\Exception $e) {
            DB::rollBack();

            return Api::response(
                null,
                'Gagal memperbarui satuan hitung: ' . $e->getMessage(),
                Response::HTTP_BAD_REQUEST
            );
        }
    }

    public function destroy(Request $request) {
        DB::beginTransaction();

        try {
            $this->satuanInterface->delete($request->get('id', 0));

            DB::commit();

            return Api::response(
                null,
                'Berhasil menghapus satuan hitung.',
                Response::HTTP_OK
            );
        } catch (\Exception $e) {
            DB::rollBack();

            return Api::response(
                null,
                'Gagal menghapus satuan hitung: ' . $e->getMessage(),
                Response::HTTP_BAD_REQUEST
            );
        }
    }
}
