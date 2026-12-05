<?php

declare(strict_types=1);

namespace Spiele\Services;

use PDO;
use Spiele\Core\Database;
use Spiele\Core\HttpException;
use Spiele\Models\User;
use Spiele\Repositories\SessionRepository;
use Spiele\Repositories\UserRepository;

/**
 * Kontenverwaltung mit Schutzregeln:
 *  - es bleibt immer mindestens ein Eltern-Konto
 *  - niemand löscht sich selbst oder nimmt sich selbst die Eltern-Rechte
 *  - neue PIN meldet das Konto auf allen anderen Geräten ab
 */
final class AccountService
{
    public function __construct(
        private readonly PDO $pdo,
        private readonly UserRepository $users,
        private readonly SessionRepository $sessions,
    ) {
    }

    /** @param array{name: string, role: string, avatar: string, color: string, age: int|null} $fields */
    public function create(array $fields, string $pin): User
    {
        return Database::transaction($this->pdo, function () use ($fields, $pin): User {
            $this->assertNameFree($fields['name']);
            $id = $this->users->create($fields, password_hash($pin, PASSWORD_DEFAULT));
            return $this->get($id);
        });
    }

    /** @param array{name: string, role: string, avatar: string, color: string, age: int|null} $fields */
    public function update(User $actor, int $id, array $fields): User
    {
        return Database::transaction($this->pdo, function () use ($actor, $id, $fields): User {
            $target = $this->get($id);
            $this->assertNameFree($fields['name'], $id);
            if ($target->isAdmin() && $fields['role'] !== User::ROLE_ADMIN) {
                if ($actor->id === $id) {
                    throw HttpException::badRequest('SELF_DEMOTE', 'Du kannst dir die Eltern-Rechte nicht selbst nehmen.');
                }
                $this->assertNotLastAdmin();
            }
            $this->users->update($id, $fields);
            return $this->get($id);
        });
    }

    public function setPin(User $actor, int $id, string $pin, ?string $actorToken): User
    {
        return Database::transaction($this->pdo, function () use ($actor, $id, $pin, $actorToken): User {
            $this->get($id);
            $this->users->setPin($id, password_hash($pin, PASSWORD_DEFAULT));
            // Alle anderen Geräte dieses Kontos abmelden; die eigene Sitzung bleibt erhalten.
            $this->sessions->deleteForUser($id, $actor->id === $id ? $actorToken : null);
            return $this->get($id);
        });
    }

    public function delete(User $actor, int $id): void
    {
        Database::transaction($this->pdo, function () use ($actor, $id): void {
            $target = $this->get($id);
            if ($actor->id === $id) {
                throw HttpException::badRequest('SELF_DELETE', 'Du kannst dein eigenes Konto nicht löschen.');
            }
            if ($target->isAdmin()) {
                $this->assertNotLastAdmin();
            }
            // Sitzungen, Ergebnisse und Raumplätze verschwinden per ON DELETE CASCADE.
            $this->users->delete($id);
        });
    }

    /** @param int[] $orderedIds */
    public function reorder(array $orderedIds): void
    {
        $known = array_map(static fn (User $u) => $u->id, $this->users->all());
        $ids = array_values(array_intersect(array_map('intval', $orderedIds), $known));
        Database::transaction($this->pdo, fn () => $this->users->reorder($ids));
    }

    public function get(int $id): User
    {
        return $this->users->find($id) ?? throw HttpException::notFound('UNKNOWN_USER', 'Dieses Konto gibt es nicht.');
    }

    private function assertNameFree(string $name, int $exceptId = 0): void
    {
        if ($this->users->nameTaken($name, $exceptId)) {
            throw HttpException::badRequest('NAME_TAKEN', 'Diesen Namen gibt es schon.');
        }
    }

    private function assertNotLastAdmin(): void
    {
        if ($this->users->countAdmins() <= 1) {
            throw HttpException::badRequest('LAST_ADMIN', 'Es muss immer mindestens ein Eltern-Konto geben.');
        }
    }
}
