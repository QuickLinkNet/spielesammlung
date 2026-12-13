<?php

declare(strict_types=1);

namespace Spiele\Services;

use PDO;
use Spiele\Core\Database;
use Spiele\Core\HttpException;
use Spiele\Games\GameRegistry;
use Spiele\Games\SeatLimit;
use Spiele\Games\PersonalView;
use Spiele\Models\User;
use Spiele\Repositories\ResultRepository;
use Spiele\Repositories\RoomRepository;

/**
 * Online-Räume: öffnen, beitreten, starten, Züge, verlassen.
 * Status: waiting → playing → finished (→ playing bei "Nochmal") · closed, wenn jemand geht.
 * Hängende Räume schließt der RoomJanitor von selbst (Zeiten dort).
 */
final class RoomService
{
    public const MAX_PLAYERS = 4;

    public function __construct(
        private readonly PDO $pdo,
        private readonly RoomRepository $rooms,
        private readonly ResultRepository $results,
        private readonly GameRegistry $games,
        private readonly RoomJanitor $janitor,
    ) {
    }

    /** Lobby: vorher aufräumen, damit nie Hängendes erscheint. @return array<int, array<string, mixed>> */
    public function listFor(User $user, ?string $gameId = null): array
    {
        $this->janitor->sweep();
        $codes = $this->rooms->listCodesFor($user->id, time() - RoomJanitor::WAITING_VISIBLE_SECONDS, $gameId);
        return array_map(fn (string $code) => $this->view($code, $user->id), $codes);
    }

    /** @param array<string, mixed> $input */
    public function create(User $host, string $gameId, array $input): array
    {
        $engine = $this->games->get($gameId);
        $options = $engine->normalizeOptions($input);
        return Database::transaction($this->pdo, function () use ($host, $gameId, $options): array {
            $this->rooms->closeOpenOfHost($host->id);
            do {
                $code = (string) random_int(1000, 9999);
            } while ($this->rooms->exists($code));
            $this->rooms->create($code, $gameId, $host->id, $options);
            return $this->view($code, $host->id);
        });
    }

    /** Abfragen; ein fälliger Zeitschritt (Karten umdrehen) wird dabei erledigt. */
    public function show(User $user, string $code): array
    {
        $room = $this->room($code);
        $this->assertCanSee($room, $user);
        if ($room['status'] === 'playing') {
            $state = $this->state($room);
            if ($this->games->get($room['game_id'])->needsTick($state, microtime(true))) {
                Database::transaction($this->pdo, function () use ($code): void {
                    // Mehrere Geräte fragen gleichzeitig: nur wer als Erster die Sperre hat, dreht um.
                    // Die anderen sehen danach den fertigen Zustand statt eines Fehlers.
                    $fresh = $this->room($code);
                    $engine = $this->games->get($fresh['game_id']);
                    if ($fresh['status'] === 'playing' && $engine->needsTick($this->state($fresh), microtime(true))) {
                        $this->mutate($code, static fn () => null);
                    }
                });
            }
        }
        return $this->view($code, $user->id);
    }

    public function join(User $user, string $code): array
    {
        return Database::transaction($this->pdo, function () use ($user, $code): array {
            $room = $this->room($code);
            $players = $this->rooms->playerIds($code);
            if (in_array($user->id, $players, true)) {
                return $this->view($code, $user->id);
            }
            if ($room['status'] !== 'waiting') {
                throw HttpException::conflict('STARTED', 'Das Spiel hat schon angefangen.');
            }
            $engine = $this->games->get($room['game_id']);
            $max = $engine instanceof SeatLimit ? $engine->maxPlayers() : self::MAX_PLAYERS;
            if (count($players) >= $max) {
                throw HttpException::conflict('FULL', 'Der Raum ist voll.');
            }
            $this->rooms->addPlayer($code, $user->id, count($players));
            $this->rooms->touch($code);
            return $this->view($code, $user->id);
        });
    }

    public function start(User $user, string $code): array
    {
        return Database::transaction($this->pdo, function () use ($user, $code): array {
            $room = $this->room($code);
            if ((int) $room['host_id'] !== $user->id) {
                throw HttpException::forbidden('Nur wer das Spiel geöffnet hat, kann starten.');
            }
            $players = $this->rooms->playerIds($code);
            if (!in_array($room['status'], ['waiting', 'finished'], true) || count($players) < 2) {
                throw HttpException::conflict('CANNOT_START', 'Es braucht mindestens zwei Spieler.');
            }
            $engine = $this->games->get($room['game_id']);
            $options = json_decode((string) $room['options'], true);
            $this->rooms->save($code, 'playing', $engine->start($options, $players));
            return $this->view($code, $user->id);
        });
    }

    /** @param array<string, mixed> $action */
    public function act(User $user, string $code, array $action): array
    {
        return Database::transaction($this->pdo, function () use ($user, $code, $action): array {
            $engine = $this->games->get($this->room($code)['game_id']);
            $this->mutate($code, static fn (array &$s) => $engine->act($s, $user->id, $action, microtime(true)));
            return $this->view($code, $user->id);
        });
    }

    public function leave(User $user, string $code): void
    {
        Database::transaction($this->pdo, function () use ($user, $code): void {
            $room = $this->room($code);
            if (!in_array($user->id, $this->rooms->playerIds($code), true)) {
                return;
            }
            if ((int) $room['host_id'] === $user->id || $room['status'] !== 'waiting') {
                // Gastgeber geht, oder jemand verlässt ein laufendes/beendetes Spiel: ohne ihn
                // geht es nicht weiter ("Nochmal" bräuchte zwei) – Raum für alle schließen.
                $this->rooms->setStatus($code, 'closed');
                return;
            }
            $this->rooms->removePlayer($code, $user->id);
            $this->rooms->touch($code);
        });
    }

    public function purge(): void
    {
        $this->janitor->purge();
    }

    /** Verwaltung: alle offenen Räume mit Spielern. @return array<int, array<string, mixed>> */
    public function adminList(): array
    {
        $this->janitor->sweep();
        return array_map(fn (array $r) => [
            'code' => (string) $r['code'],
            'gameId' => (string) $r['game_id'],
            'status' => (string) $r['status'],
            'hostId' => (int) $r['host_id'],
            'playerIds' => $this->rooms->playerIds((string) $r['code']),
            'updatedAt' => (int) $r['updated_at'],
        ], $this->rooms->listOpen());
    }

    public function adminClose(string $code): void
    {
        $this->room($code);
        $this->rooms->setStatus($code, 'closed');
    }

    /** Zustand laden → ändern → Zeitschritt → speichern. Spielende einmalig in die Statistik. */
    private function mutate(string $code, callable $change): void
    {
        $room = $this->room($code);
        if ($room['status'] !== 'playing') {
            throw HttpException::conflict('NOT_PLAYING', 'Das Spiel läuft gerade nicht.');
        }
        $engine = $this->games->get($room['game_id']);
        $state = $this->state($room);
        // Hat jemand sein Konto verloren (gelöscht), kann das Spiel nicht weitergehen.
        if (array_diff($engine->players($state), $this->rooms->playerIds($code)) !== []) {
            $this->rooms->setStatus($code, 'closed');
            return;
        }
        $change($state);
        $engine->tick($state, microtime(true));
        $finished = $engine->isFinished($state);
        if ($finished) {
            $this->results->insertRound($room['game_id'], 'online', $engine->results($state), null);
        }
        $this->rooms->save($code, $finished ? 'finished' : 'playing', $state);
    }

    /** @return array<string, mixed> */
    private function room(string $code): array
    {
        if (preg_match('/^\d{4}$/', $code) !== 1) {
            throw HttpException::notFound('NO_ROOM', 'Diesen Raum gibt es nicht (mehr).');
        }
        return $this->rooms->find($code) ?? throw HttpException::notFound('NO_ROOM', 'Diesen Raum gibt es nicht (mehr).');
    }

    /** @param array<string, mixed> $room @return array<string, mixed> */
    private function state(array $room): array
    {
        return json_decode((string) $room['state'], true) ?: [];
    }

    /** Fremde laufende Spiele bleiben privat; wartende Räume darf jeder sehen (zum Beitreten). */
    private function assertCanSee(array $room, User $user): void
    {
        if ($room['status'] !== 'waiting' && !in_array($user->id, $this->rooms->playerIds($room['code']), true)) {
            throw HttpException::forbidden('Du spielst in diesem Raum nicht mit.');
        }
    }

    /** Spiele mit Geheimnissen (z. B. das ausgedachte Wort) zeigen jedem Gerät seine eigene Sicht. */
    private function gameView(string $gameId, array $state, int $viewerId): array
    {
        $engine = $this->games->get($gameId);
        return $engine instanceof PersonalView ? $engine->viewFor($state, $viewerId) : $engine->view($state);
    }

    /** @return array<string, mixed> */
    private function view(string $code, int $viewerId): array
    {
        $room = $this->room($code);
        $options = json_decode((string) $room['options'], true) ?: [];
        $state = $room['state'] ? $this->state($room) : null;
        return [
            'code' => $room['code'],
            'gameId' => $room['game_id'],
            'status' => $room['status'],
            'hostId' => (int) $room['host_id'],
            'version' => (int) $room['version'],
            'deckLabel' => $options['deckLabel'] ?? '',
            'label' => (string) ($options['label'] ?? $options['deckLabel'] ?? ''),
            'pairs' => (int) ($options['pairs'] ?? 0),
            'playerIds' => $this->rooms->playerIds($code),
            'game' => $state ? $this->gameView($room['game_id'], $state, $viewerId) : null,
        ];
    }
}
