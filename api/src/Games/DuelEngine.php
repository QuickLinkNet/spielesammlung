<?php

declare(strict_types=1);

namespace Spiele\Games;

use Spiele\Core\HttpException;

/**
 * Lern-Duell online (Rechen-Rakete, Buchstaben-Zoo, Muster-Meister, Uhr-Profi): jeder löst am eigenen
 * Gerät Aufgaben auf SEINER Stufe – wer zuerst das Ziel erreicht, gewinnt. So spielen Geschwister
 * verschiedenen Alters fair gegeneinander. Die Aufgaben kommen vom Gerät, der Server zählt mit.
 */
final class DuelEngine implements GameEngine, SeatLimit
{
    private const GOALS = [5, 10, 15];
    /** Schneller kann kein Kind antworten (das Gerät zeigt jedes Ergebnis über eine Sekunde lang) */
    private const MIN_GAP_SECONDS = 0.3;

    public function __construct(private readonly string $gameId)
    {
    }

    public function id(): string
    {
        return $this->gameId;
    }

    public function maxPlayers(): int
    {
        return 4;
    }

    public function normalizeOptions(array $input): array
    {
        $goal = in_array($input['goal'] ?? null, self::GOALS, true) ? $input['goal'] : 10;
        return ['goal' => $goal, 'label' => "{$goal} Aufgaben"];
    }

    public function start(array $options, array $order): array
    {
        $order = array_values(array_map('intval', $order));
        return [
            'order' => $order,
            'goal' => in_array($options['goal'] ?? null, self::GOALS, true) ? $options['goal'] : 10,
            // Neue Partie = neue Zahl: daran beginnen die Geräte eine frische Runde.
            'seed' => random_int(1, PHP_INT_MAX),
            'solved' => array_fill(0, count($order), 0),
            'mistakes' => array_fill(0, count($order), 0),
            'lastAt' => array_fill(0, count($order), 0.0),
            'moves' => 0,
            'winner' => null,
            'finished' => false,
        ];
    }

    public function act(array &$state, int $userId, array $action, float $now): void
    {
        if ($state['finished']) {
            throw HttpException::conflict('FINISHED', 'Das Spiel ist schon vorbei.');
        }
        $player = array_search($userId, $state['order'], true);
        if ($player === false) {
            throw HttpException::forbidden('Du spielst in diesem Raum nicht mit.');
        }
        $correct = $action['correct'] ?? null;
        if (($action['type'] ?? '') !== 'answer' || !is_bool($correct)) {
            throw HttpException::badRequest('INVALID_ACTION', 'Diesen Zug gibt es nicht.');
        }
        if ($now - $state['lastAt'][$player] < self::MIN_GAP_SECONDS) {
            throw HttpException::conflict('TOO_FAST', 'Langsam – eine Aufgabe nach der anderen.');
        }
        $state['lastAt'][$player] = $now;
        $state['moves']++;
        if (!$correct) {
            $state['mistakes'][$player]++;
            return;
        }
        $state['solved'][$player]++;
        if ($state['solved'][$player] >= $state['goal']) {
            $state['winner'] = $player;
            $state['finished'] = true;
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
        return array_map(static fn (int $userId, int $i) => [
            'userId' => $userId,
            'score' => $state['solved'][$i],
            'won' => $state['winner'] === $i,
        ], $state['order'], array_keys($state['order']));
    }

    public function view(array $state): array
    {
        return [
            'order' => $state['order'],
            'goal' => $state['goal'],
            'seed' => $state['seed'],
            'solved' => $state['solved'],
            'mistakes' => $state['mistakes'],
            'turnId' => null,
            'moves' => $state['moves'],
            'winnerId' => $state['winner'] === null ? null : $state['order'][$state['winner']],
            'finished' => $state['finished'],
        ];
    }
}
