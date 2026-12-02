<?php
/**
 * UserHandler — Logika Bisnis Manajemen Pengguna & Hak Akses
 * app/Handlers/UserHandler.php
 */

class UserHandler {
    private UserInterface $userInterface;

    public function __construct(UserInterface $userInterface) {
        $this->userInterface = $userInterface;
    }

    public function createUser(UserRequest $request): bool {
        $data = $request->validated();

        if (empty($data['password'])) {
            throw new InvalidArgumentException("Password wajib diisi untuk akun baru.");
        }

        if (!in_array($data['role'], UserRole::values(), true)) {
            throw new InvalidArgumentException("Peran/Role pengguna tidak valid.");
        }

        $data['password'] = password_hash($data['password'], PASSWORD_BCRYPT);
        return $this->userInterface->create($data);
    }

    public function updateUser(UserRequest $request): bool {
        $data = $request->validated();

        if (!empty($data['password'])) {
            $data['password'] = password_hash($data['password'], PASSWORD_BCRYPT);
        } else {
            unset($data['password']);
        }

        return $this->userInterface->update($request->get('id', 0), $data);
    }
}
