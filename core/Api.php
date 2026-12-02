<?php
/**
 * Standardized API Response Helper (Setara App\Helpers\Api)
 * core/Api.php
 */

class Api {
    public static function response(
        mixed $data,
        string $message,
        int $statusCode = Response::HTTP_OK,
        array $meta = [],
        ?string $status = null
    ): void {
        $status ??= $statusCode >= 400 ? 'error' : 'success';

        header('Content-Type: application/json');
        http_response_code($statusCode);

        echo json_encode([
            'meta' => array_merge([
                'code'    => $statusCode,
                'status'  => $status,
                'message' => $message,
            ], $meta),
            'data'    => $data,
            'message' => $message,
        ]);
        exit;
    }
}
