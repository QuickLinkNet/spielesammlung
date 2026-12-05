<?php

declare(strict_types=1);

namespace Spiele\Controllers;

use Spiele\Core\Request;
use Spiele\Core\Validator;
use Spiele\Http\Controller;
use Spiele\Models\User;
use Spiele\Repositories\UserRepository;
use Spiele\Services\AuthService;

/** Status, öffentliche Kontenliste für den Anmeldebildschirm, PIN-Login. */
final class AuthController extends Controller
{
    public function __construct(AuthService $auth, private readonly UserRepository $users)
    {
        parent::__construct($auth);
    }

    public function status(): array
    {
        return ['ready' => $this->users->count() > 0];
    }

    public function accounts(): array
    {
        return ['accounts' => array_map(static fn (User $u) => $u->toPublic(), $this->users->all())];
    }

    public function login(Request $r): array
    {
        $userId = Validator::int($r, 'userId', 1, PHP_INT_MAX) ?? 0;
        $result = $this->auth->login($userId, (string) Validator::pin($r), $r->ip);
        return ['token' => $result['token'], 'user' => $result['user']->toPublic()];
    }

    public function logout(Request $r): array
    {
        $this->auth->logout($r);
        return ['ok' => true];
    }

    public function me(Request $r): array
    {
        return ['user' => $this->user($r)->toPublic()];
    }
}
