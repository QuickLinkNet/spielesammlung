<?php

declare(strict_types=1);

namespace Spiele\Games;

use Closure;
use Spiele\Core\HttpException;

/**
 * Würfel-Wettlauf online (2–4 Spieler, jeder am eigenen Gerät). Der Server würfelt – keiner kann schummeln.
 * Regeln wie am Gerät (src/games/wuerfel/model/race.ts): Schlangenstrecke 0–29, Stern oder 6 = nochmal,
 * wer auf einer fremden Figur landet, schickt sie zum Start (Start und Ziel sind sicher).
 */
final class RaceEngine implements GameEngine
{
    public const GOAL = 29;
    public const STARS = [4, 10, 15, 20, 25];

    private Closure $dice;

    /** @param (Closure(): int)|null $dice nur für Tests – sonst echter Zufall */
    public function __construct(?Closure $dice = null)
    {
        $this->dice = $dice ?? static fn (): int => random_int(1, 6);
    }

    public function id(): string
    {
        return 'wuerfel';
    }

    public function normalizeOptions(array $input): array
    {
        $figures = ($input['figures'] ?? 2) === 1 ? 1 : 2;
        return ['figures' => $figures, 'label' => $figures === 1 ? '1 Figur' : '2 Figuren'];
    }

    public function start(array $options, array $order): array
    {
        $order = array_values(array_map('intval', $order));
        $figures = ($options['figures'] ?? 2) === 1 ? 1 : 2;
        return [
            'order' => $order,
            'figures' => $figures,
            'pos' => array_fill(0, count($order), array_fill(0, $figures, 0)),
            'turn' => random_int(0, count($order) - 1),
            'phase' => 'roll',
            'roll' => null,
            'rolls' => 0,
            'moves' => 0,
            'last' => null,
            'winner' => null,
            'finished' => false,
        ];
    }

    public function act(array &$state, int $userId, array $action, float $now): void
    {
        if ($state['finished']) {
            throw HttpException::conflict('FINISHED', 'Das Spiel ist schon vorbei.');
        }
        if ($state['order'][$state['turn']] !== $userId) {
            throw HttpException::conflict('NOT_YOUR_TURN', 'Du bist gerade nicht dran.');
        }
        $type = $action['type'] ?? '';
        if ($type === 'roll') {
            if ($state['phase'] !== 'roll') {
                throw HttpException::conflict('CHOOSE_FIRST', 'Erst eine Figur ziehen.');
            }
            $state['roll'] = ($this->dice)();
            $state['rolls']++;
            $options = self::movable($state['pos'][$state['turn']]);
            // Nur eine Wahl? Dann läuft die Figur gleich los.
            if (count($options) === 1) {
                self::move($state, $options[0]);
            } else {
                $state['phase'] = 'choose';
            }
            return;
        }
        if ($type === 'move') {
            if ($state['phase'] !== 'choose') {
                throw HttpException::conflict('ROLL_FIRST', 'Erst würfeln.');
            }
            $fig = ActionInput::index($action, 'fig', $state['figures'], 'Diese Figur gibt es nicht.');
            if (!in_array($fig, self::movable($state['pos'][$state['turn']]), true)) {
                throw HttpException::badRequest('INVALID_MOVE', 'Diese Figur kann nicht laufen.');
            }
            self::move($state, $fig);
            return;
        }
        throw HttpException::badRequest('INVALID_ACTION', 'Diesen Zug gibt es nicht.');
    }

    /** Figuren, die laufen können – zwei auf demselben Feld sind dieselbe Wahl. @param int[] $figs @return int[] */
    public static function movable(array $figs): array
    {
        $seen = [];
        $out = [];
        foreach ($figs as $i => $field) {
            if ($field < self::GOAL && !in_array($field, $seen, true)) {
                $seen[] = $field;
                $out[] = $i;
            }
        }
        return $out;
    }

    private static function move(array &$state, int $fig): void
    {
        $player = $state['turn'];
        $roll = $state['roll'];
        $from = $state['pos'][$player][$fig];
        $to = min($from + $roll, self::GOAL);
        $state['pos'][$player][$fig] = $to;
        $hits = [];
        if ($to !== 0 && $to !== self::GOAL) {
            foreach ($state['pos'] as $p => $figs) {
                foreach ($figs as $i => $field) {
                    if ($p !== $player && $field === $to) {
                        $state['pos'][$p][$i] = 0;
                        $hits[] = [$p, $i];
                    }
                }
            }
        }
        $won = count(array_filter($state['pos'][$player], static fn (int $f) => $f !== self::GOAL)) === 0;
        $again = !$won && ($roll === 6 || in_array($to, self::STARS, true));
        $state['last'] = ['player' => $player, 'fig' => $fig, 'from' => $from, 'to' => $to, 'roll' => $roll, 'hits' => $hits, 'again' => $again];
        $state['moves']++;
        $state['phase'] = 'roll';
        if ($won) {
            $state['winner'] = $player;
            $state['finished'] = true;
        } elseif (!$again) {
            $state['turn'] = ($player + 1) % count($state['order']);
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
            'score' => $state['winner'] === $i ? 1 : 0,
            'won' => $state['winner'] === $i,
        ], $state['order'], array_keys($state['order']));
    }

    public function view(array $state): array
    {
        return [
            'order' => $state['order'],
            'figures' => $state['figures'],
            'pos' => $state['pos'],
            'turnId' => $state['finished'] ? null : $state['order'][$state['turn']],
            'phase' => $state['phase'],
            'roll' => $state['roll'],
            'rolls' => $state['rolls'],
            'moves' => $state['moves'],
            'last' => $state['last'],
            'winnerId' => $state['winner'] === null ? null : $state['order'][$state['winner']],
            'finished' => $state['finished'],
        ];
    }
}
