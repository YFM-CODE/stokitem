<?php
/**
 * AuthController — Autentikasi Login (Dilengkapi RateLimiter Anti Brute-Force & Session Fixation Protection)
 * app/Http/Controllers/AuthController.php
 */

class AuthController extends Controller {
    private UserInterface $userInterface;

    public function __construct(UserInterface $userInterface) {
        $this->userInterface = $userInterface;
    }

    public function login(Request $request) {
        $identifier = (string) ($request->get('identifier') ?: $request->get('email') ?: $request->get('username') ?: '');
        $password   = (string) ($request->get('password') ?: '');

        if ($identifier === '' || $password === '') {
            return Api::response(
                null,
                'Username/Email dan password wajib diisi.',
                Response::HTTP_UNPROCESSABLE_ENTITY
            );
        }

        // 1. Cek RateLimiter Login (Maksimal 5 percobaan gagal dalam 5 menit / 300 detik)
        $throttleKey = RateLimiter::for('login', $identifier);
        if (RateLimiter::tooManyAttempts($throttleKey, 5)) {
            $seconds = RateLimiter::availableIn($throttleKey);
            return Api::response(
                null,
                "Terlalu banyak percobaan login gagal. Silakan coba lagi dalam {$seconds} detik.",
                Response::HTTP_TOO_MANY_REQUESTS
            );
        }

        try {
            $user = $this->userInterface->findByIdentifier($identifier);

            if (!$user || !password_verify($password, $user['password'])) {
                RateLimiter::hit($throttleKey, 300);
                $sisa = RateLimiter::remaining($throttleKey, 5);
                return Api::response(
                    null,
                    "Username/Email atau password salah. (Sisa kesempatan sebelum dikunci: {$sisa}x)",
                    Response::HTTP_UNAUTHORIZED
                );
            }

            // 2. Login berhasil: Reset RateLimiter & Regenerasi Session ID
            RateLimiter::clear($throttleKey);
            Security::regenerateSession();

            unset($user['password']);
            $_SESSION['user'] = $user;

            return Api::response(
                ['user' => $user],
                'Login berhasil.',
                Response::HTTP_OK
            );
        } catch (\Exception $e) {
            return Api::response(
                null,
                'Gagal melakukan autentikasi: ' . $e->getMessage(),
                Response::HTTP_INTERNAL_SERVER_ERROR
            );
        }
    }

    public function me() {
        return Api::response(
            ['user' => $_SESSION['user'] ?? null],
            'Data sesi pengguna aktif.',
            Response::HTTP_OK
        );
    }

    public function logout() {
        session_unset();
        session_destroy();

        return Api::response(
            null,
            'Logout berhasil.',
            Response::HTTP_OK
        );
    }
}
