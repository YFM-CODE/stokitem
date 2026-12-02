<?php
/**
 * Repository Manajemen Pengguna (Menggunakan Model User & Mengimplementasikan UserInterface)
 * app/Repositories/UserRepository.php
 */

class UserRepository implements UserInterface {
    private User $model;

    public function __construct(User $model) {
        $this->model = $model;
    }

    public function getAll(array $filters = []): array {
        $users = $this->model->all('id ASC');
        return !empty($filters) ? UserFilter::apply($users, $filters) : $users;
    }

    public function findByIdentifier(string $identifier): ?array {
        $db = $this->model->getConnection();
        $table = $this->model->getTable();
        $stmt = $db->prepare("SELECT id, name, username, email, password, role FROM {$table} WHERE email = ? OR username = ? LIMIT 1");
        $stmt->bind_param('ss', $identifier, $identifier);
        $stmt->execute();
        $res = $stmt->get_result();
        $row = $res ? $res->fetch_assoc() : null;
        $stmt->close();
        return $row ?: null;
    }

    public function findById(int $id): ?array {
        return $this->model->find($id);
    }

    public function create(array $data): bool {
        return $this->model->create($data);
    }

    public function update(int $id, array $data): bool {
        return $this->model->update($id, $data);
    }

    public function delete(int $id): bool {
        return $this->model->delete($id);
    }
}
