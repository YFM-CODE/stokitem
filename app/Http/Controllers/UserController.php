<?php
/**
 * UserController — Manajemen Pengguna & Hak Akses
 * app/Http/Controllers/UserController.php
 */

class UserController extends Controller {
    private UserInterface $userInterface;
    private UserHandler $handler;

    public function __construct(
        UserInterface $userInterface,
        UserHandler $handler
    ) {
        $this->userInterface = $userInterface;
        $this->handler = $handler;
    }

    public function index(Request $request) {
        try {
            $filters = $request->only([
                'search',
                'role',
                'per_page',
                'page',
                'sort_by',
                'sort_direction'
            ]);
            $data = $this->userInterface->getAll($filters);

            return Api::response(
                $data,
                'Berhasil mengambil semua data pengguna.',
                Response::HTTP_OK
            );
        } catch (\Exception $e) {
            return Api::response(
                null,
                'Gagal mengambil data pengguna: ' . $e->getMessage(),
                Response::HTTP_INTERNAL_SERVER_ERROR
            );
        }
    }

    public function store(UserRequest $request) {
        DB::beginTransaction();

        try {
            $user = $this->handler->createUser($request);

            DB::commit();

            return Api::response(
                $user,
                'Berhasil menyimpan akun pengguna.',
                Response::HTTP_OK
            );
        } catch (\Exception $e) {
            DB::rollBack();

            return Api::response(
                null,
                'Gagal menyimpan akun pengguna: ' . $e->getMessage(),
                Response::HTTP_BAD_REQUEST
            );
        }
    }

    public function update(UserRequest $request) {
        DB::beginTransaction();

        try {
            $user = $this->handler->updateUser($request);

            DB::commit();

            return Api::response(
                $user,
                'Berhasil memperbarui akun pengguna.',
                Response::HTTP_OK
            );
        } catch (\Exception $e) {
            DB::rollBack();

            return Api::response(
                null,
                'Gagal memperbarui akun pengguna: ' . $e->getMessage(),
                Response::HTTP_BAD_REQUEST
            );
        }
    }

    public function destroy(Request $request) {
        DB::beginTransaction();

        try {
            $this->userInterface->delete($request->get('id', 0));

            DB::commit();

            return Api::response(
                null,
                'Berhasil menghapus akun pengguna.',
                Response::HTTP_OK
            );
        } catch (\Exception $e) {
            DB::rollBack();

            return Api::response(
                null,
                'Gagal menghapus akun pengguna: ' . $e->getMessage(),
                Response::HTTP_BAD_REQUEST
            );
        }
    }
}
