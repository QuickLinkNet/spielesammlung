<?php

declare(strict_types=1);

namespace Spiele\Http;

use Spiele\Core\Request;
use Spiele\Models\User;
use Spiele\Services\AuthService;

/** Basis für alle Controller: Zugriff auf den angemeldeten Nutzer. */
abstract class Controller
{
    public function __construct(protected readonly AuthService $auth)
    {
    }

    protected function user(Request $request): User
    {
        return $this->auth->requireUser($request);
    }

    protected function admin(Request $request): User
    {
        return $this->auth->requireAdmin($request);
    }
}
