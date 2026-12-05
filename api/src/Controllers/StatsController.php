<?php

declare(strict_types=1);

namespace Spiele\Controllers;

use Spiele\Core\HttpException;
use Spiele\Core\Request;
use Spiele\Core\Validator;
use Spiele\Http\Controller;
use Spiele\Repositories\ResultRepository;
use Spiele\Repositories\SettingRepository;
use Spiele\Services\AuthService;

/** Spielergebnisse (dauerhaft) + App-Einstellungen. */
final class StatsController extends Controller
{
    private const MAX_PLAYERS = 8;

    public function __construct(
        AuthService $auth,
        private readonly ResultRepository $results,
        private readonly SettingRepository $settings,
    ) {
        parent::__construct($auth);
    }

    /** Öffentlich lesbar: der Anmeldebildschirm zeigt die Sterne schon vor dem Login. */
    public function index(): array
    {
        return ['stats' => (object) $this->results->summary()];
    }

    /** Ergebnis eines Spiels am selben Gerät. Online-Spiele schreibt der Server selbst. */
    public function store(Request $r): array
    {
        $this->user($r);
        $gameId = Validator::text($r, 'gameId', 40, 'gameId fehlt.');
        if (preg_match('/^[a-z0-9-]+$/', $gameId) !== 1) {
            throw HttpException::badRequest('GAME_INVALID', 'Ungültiges Spiel.');
        }
        $raw = $r->input('results', []);
        if (!is_array($raw) || $raw === [] || count($raw) > self::MAX_PLAYERS) {
            throw HttpException::badRequest('RESULTS_INVALID', 'Ungültige Ergebnisse.');
        }
        $results = [];
        foreach ($raw as $row) {
            $userId = is_array($row) && is_numeric($row['userId'] ?? null) ? (int) $row['userId'] : 0;
            if ($userId <= 0 || isset($results[$userId])) {
                throw HttpException::badRequest('RESULTS_INVALID', 'Ungültige Ergebnisse.');
            }
            $results[$userId] = [
                'userId' => $userId,
                'score' => max(0, min(1000, (int) ($row['score'] ?? 0))),
                'won' => !empty($row['won']),
            ];
        }
        $effort = Validator::int($r, 'effort', 0, 100000);
        $this->results->insertRound($gameId, 'lokal', array_values($results), $effort);
        return ['ok' => true];
    }

    public function destroy(Request $r): array
    {
        $this->admin($r);
        $userId = $r->query['userId'] ?? null;
        $this->results->deleteAll($userId !== null && ctype_digit($userId) ? (int) $userId : null);
        return ['ok' => true];
    }

    public function settings(Request $r): array
    {
        $this->user($r);
        return ['disabledGames' => $this->settings->get('disabled_games', [])];
    }

    public function saveSettings(Request $r): array
    {
        $this->admin($r);
        $games = Validator::stringList($r, 'disabledGames', 100, 40);
        $games = array_values(array_filter($games, static fn ($g) => preg_match('/^[a-z0-9-]+$/', $g) === 1));
        $this->settings->set('disabled_games', $games);
        return ['disabledGames' => $games];
    }
}
