<?php

declare(strict_types=1);

namespace Spiele\Models;

/** Ein Konto (Kind oder Eltern). PIN-Daten verlassen das Model nie über toPublic(). */
final class User
{
    public const ROLE_ADMIN = 'admin';
    public const ROLE_KID = 'kind';

    public function __construct(
        public readonly int $id,
        public readonly string $name,
        public readonly string $role,
        public readonly string $avatar,
        public readonly string $color,
        public readonly ?int $age,
        public readonly string $pinHash = '',
        public readonly int $failedAttempts = 0,
        public readonly int $lockedUntil = 0,
        public readonly int $lockLevel = 0,
    ) {
    }

    /** @param array<string, mixed> $row */
    public static function fromRow(array $row): self
    {
        return new self(
            (int) $row['id'],
            (string) $row['name'],
            (string) $row['role'],
            (string) $row['avatar'],
            (string) $row['color'],
            $row['age'] === null ? null : (int) $row['age'],
            (string) ($row['pin_hash'] ?? ''),
            (int) ($row['failed_attempts'] ?? 0),
            (int) ($row['locked_until'] ?? 0),
            (int) ($row['lock_level'] ?? 0),
        );
    }

    public function isAdmin(): bool
    {
        return $this->role === self::ROLE_ADMIN;
    }

    /** @return array{id: int, name: string, role: string, avatar: string, color: string, age: int|null} */
    public function toPublic(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'role' => $this->role,
            'avatar' => $this->avatar,
            'color' => $this->color,
            'age' => $this->age,
        ];
    }

    /** Für die Verwaltung: zusätzlich, ob das Konto gerade gesperrt ist. */
    public function toAdmin(int $now): array
    {
        return [...$this->toPublic(), 'locked' => $this->lockedUntil > $now];
    }
}
