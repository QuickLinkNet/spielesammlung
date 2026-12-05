<?php

declare(strict_types=1);

namespace Spiele\Controllers;

use Spiele\Core\Request;
use Spiele\Core\Validator;
use Spiele\Http\Controller;
use Spiele\Models\User;
use Spiele\Repositories\UserRepository;
use Spiele\Services\AccountService;
use Spiele\Services\AuthService;

/** Kontenverwaltung – nur für Eltern (Admins). */
final class AccountController extends Controller
{
    public function __construct(
        AuthService $auth,
        private readonly AccountService $accounts,
        private readonly UserRepository $users,
    ) {
        parent::__construct($auth);
    }

    public function index(Request $r): array
    {
        $this->admin($r);
        $now = time();
        return ['accounts' => array_map(static fn (User $u) => $u->toAdmin($now), $this->users->all())];
    }

    public function store(Request $r): array
    {
        $this->admin($r);
        $user = $this->accounts->create($this->fields($r), (string) Validator::pin($r));
        return ['account' => $user->toAdmin(time())];
    }

    public function update(Request $r): array
    {
        $actor = $this->admin($r);
        $user = $this->accounts->update($actor, Validator::id($r, 'id'), $this->fields($r));
        return ['account' => $user->toAdmin(time())];
    }

    public function setPin(Request $r): array
    {
        $actor = $this->admin($r);
        $user = $this->accounts->setPin($actor, Validator::id($r, 'id'), (string) Validator::pin($r), $r->token);
        return ['account' => $user->toAdmin(time())];
    }

    public function destroy(Request $r): array
    {
        $this->accounts->delete($this->admin($r), Validator::id($r, 'id'));
        return ['ok' => true];
    }

    public function reorder(Request $r): array
    {
        $this->admin($r);
        $ids = $r->input('ids', []);
        $this->accounts->reorder(is_array($ids) ? $ids : []);
        return ['ok' => true];
    }

    /** @return array{name: string, role: string, avatar: string, color: string, age: int|null} */
    private function fields(Request $r): array
    {
        return [
            'name' => Validator::text($r, 'name', 30, 'Bitte einen Namen eingeben.'),
            'role' => Validator::oneOf($r, 'role', [User::ROLE_ADMIN, User::ROLE_KID], User::ROLE_KID),
            'avatar' => Validator::text($r, 'avatar', 8, 'Bitte ein Bild wählen.', false) ?: '🙂',
            'color' => Validator::color($r, 'color', '#5b3cc4'),
            'age' => Validator::int($r, 'age', 1, 120),
        ];
    }
}
