<?php

declare(strict_types=1);

namespace Spiele\Games;

use Spiele\Core\HttpException;

/**
 * Grundlage für Brettspiele zu zweit (Drei gewinnt, Vier in einer Reihe): abwechselnd ziehen,
 * der Server prüft, wer dran ist und ob der Zug geht. Brett = flache Liste, Wert = Spieler-Index 0/1 oder null.
 * Wer anfängt, entscheidet der Zufall – bei "Nochmal" also nicht immer derselbe.
 */
abstract class TwoPlayerBoard implements GameEngine, SeatLimit
{
    /** @return array<int, int|null> */
    abstract protected function emptyBoard(): array;

    /**
     * Zug anwenden; wirft HttpException bei ungültigem Zug.
     * @param array<int, int|null> $board @param array<string, mixed> $action
     * @return int Index des gesetzten Feldes
     */
    abstract protected function place(array &$board, array $action, int $player): int;

    /** @param array<int, int|null> $board @return array{player: int, line: int[]}|null */
    abstract protected function winner(array $board): ?array;

    public function maxPlayers(): int
    {
        return 2;
    }

    public function normalizeOptions(array $input): array
    {
        return ['label' => 'zu zweit'];
    }

    public function start(array $options, array $order): array
    {
        $order = array_values(array_map('intval', array_slice($order, 0, 2)));
        return [
            'order' => $order,
            'board' => $this->emptyBoard(),
            'turn' => random_int(0, 1),
            'moves' => 0,
            'last' => null,
            'winner' => null,
            'line' => null,
            'finished' => false,
        ];
    }

    public function act(array &$state, int $userId, array $action, float $now): void
    {
        if ($state['finished']) {
            throw HttpException::conflict('FINISHED', 'Das Spiel ist schon vorbei.');
        }
        if (($action['type'] ?? '') !== 'place') {
            throw HttpException::badRequest('INVALID_ACTION', 'Diesen Zug gibt es nicht.');
        }
        $player = $state['turn'];
        if ($state['order'][$player] !== $userId) {
            throw HttpException::conflict('NOT_YOUR_TURN', 'Du bist gerade nicht dran.');
        }
        $board = $state['board'];
        $state['last'] = $this->place($board, $action, $player);
        $state['board'] = $board;
        $state['moves']++;
        $win = $this->winner($board);
        if ($win !== null) {
            $state['winner'] = $win['player'];
            $state['line'] = $win['line'];
            $state['finished'] = true;
        } elseif (!in_array(null, $board, true)) {
            $state['finished'] = true; // unentschieden
        } else {
            $state['turn'] = 1 - $player;
        }
    }

    public function tick(array &$state, float $now): bool
    {
        return false;
    }

    public function needsTick(array $state, float $now): bool
    {
        return false;
    }

    public function isFinished(array $state): bool
    {
        return (bool) $state['finished'];
    }

    public function players(array $state): array
    {
        return $state['order'];
    }

    public function results(array $state): array
    {
        return array_map(static fn (int $i) => [
            'userId' => $state['order'][$i],
            'score' => $state['winner'] === $i ? 1 : 0,
            'won' => $state['winner'] === $i,
        ], [0, 1]);
    }

    public function view(array $state): array
    {
        return [
            'order' => $state['order'],
            'board' => $state['board'],
            'turnId' => $state['finished'] ? null : $state['order'][$state['turn']],
            'moves' => $state['moves'],
            'last' => $state['last'],
            'winnerId' => $state['winner'] === null ? null : $state['order'][$state['winner']],
            'line' => $state['line'],
            'finished' => $state['finished'],
        ];
    }

    /** Ganzzahl aus der Anfrage in [0, max) – sonst ungültiger Zug. */
    protected static function index(array $action, string $key, int $max): int
    {
        $value = $action[$key] ?? null;
        if (!is_int($value) || $value < 0 || $value >= $max) {
            throw HttpException::badRequest('INVALID_MOVE', 'Dieses Feld gibt es nicht.');
        }
        return $value;
    }
}
