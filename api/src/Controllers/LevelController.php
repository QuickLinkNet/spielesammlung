<?php

declare(strict_types=1);

namespace Spiele\Controllers;

use Spiele\Core\HttpException;
use Spiele\Core\Request;
use Spiele\Http\Controller;
use Spiele\Repositories\LevelRepository;
use Spiele\Repositories\UserRepository;
use Spiele\Services\AuthService;

/**
 * "Stufe wächst mit": jedes Gerät darf die Stufen der Mitspieler seiner Runde setzen
 * (Kinder spielen oft zu zweit an einem Tablet). Es geht nur um Schwierigkeit, nicht um Rechte.
 */
final class LevelController extends Controller
{
    private const MAX_PLAYERS = 8;

    public function __construct(
        AuthService $auth,
        private readonly LevelRepository $levels,
        private readonly UserRepository $users,
    ) {
        parent::__construct($auth);
    }

    public function index(Request $r): array
    {
        $this->user($r);
        return ['levels' => (object) $this->levels->all()];
    }

    public function save(Request $r): array
    {
        $this->user($r);
        $gameId = $r->param('gameId');
        if (preg_match('/^[a-z0-9-]{1,40}$/', $gameId) !== 1) {
            throw HttpException::badRequest('GAME_INVALID', 'Ungültiges Spiel.');
        }
        $raw = $r->input('levels', []);
        if (!is_array($raw) || $raw === [] || count($raw) > self::MAX_PLAYERS) {
            throw HttpException::badRequest('LEVELS_INVALID', 'Ungültige Stufen.');
        }
        $clean = [];
        foreach ($raw as $userId => $level) {
            if (!ctype_digit((string) $userId) || !is_string($level) || preg_match('/^[a-z0-9-]{1,20}$/', $level) !== 1) {
                throw HttpException::badRequest('LEVELS_INVALID', 'Ungültige Stufen.');
            }
            if ($this->users->find((int) $userId) === null) {
                throw HttpException::notFound('UNKNOWN_USER', 'Dieses Konto gibt es nicht.');
            }
            $clean[(int) $userId] = $level;
        }
        $this->levels->save($gameId, $clean);
        return ['ok' => true];
    }
}
