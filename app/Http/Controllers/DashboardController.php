<?php
/**
 * DashboardController — Rekapitulasi & Pemantauan Dashboard
 * app/Http/Controllers/DashboardController.php
 */

class DashboardController extends Controller {
    private DashboardSummaryHandler $handler;

    public function __construct(DashboardSummaryHandler $handler) {
        $this->handler = $handler;
    }

    public function index(Request $request) {
        try {
            $data = $this->handler->execute();

            return Api::response(
                $data,
                'Rekap dashboard berhasil diambil.',
                Response::HTTP_OK
            );
        } catch (\Exception $e) {
            return Api::response(
                null,
                'Gagal mengambil rekap dashboard: ' . $e->getMessage(),
                Response::HTTP_INTERNAL_SERVER_ERROR
            );
        }
    }
}
