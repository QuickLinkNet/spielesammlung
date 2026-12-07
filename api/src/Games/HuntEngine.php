<?php

declare(strict_types=1);

namespace Spiele\Games;

use Spiele\Core\HttpException;

/**
 * Schatzsuche online zu zweit: beide verstecken gleichzeitig 4 Schätze (geheim, am eigenen Gerät),
 * dann wird abwechselnd auf der Karte des anderen gesucht. Der Metalldetektor zählt Schätze rundherum.
 * Kein Gerät sieht fremde Verstecke, bevor das Spiel vorbei ist (PersonalView).
 */
final class HuntEngine implements GameEngine, PersonalView, SeatLimit
{
    public const SIZE = 5;
    public const TREASURES = 4;

    public function id(): string
    {
        return 'schatzsuche';
    }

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
        return [
            'order' => array_values(array_map('intval', array_slice($order, 0, 2))),
            'treasures' => [null, null],
            'shots' => [[], []],
            'phase' => 'hide',
            'turn' => random_int(0, 1),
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
        $player = array_search($userId, $state['order'], true);
        if ($player === false) {
            throw HttpException::forbidden('Du spielst in diesem Raum nicht mit.');
        }
        $type = $action['type'] ?? '';
        if ($type === 'hide') {
            if ($state['phase'] !== 'hide' || $state['treasures'][$player] !== null) {
                throw HttpException::conflict('ALREADY_HIDDEN', 'Deine Schätze sind schon versteckt.');
            }
            $state['treasures'][$player] = ActionInput::distinct($action, 'cells', self::TREASURES, self::SIZE ** 2, 'Versteck genau 4 Schätze auf verschiedenen Feldern.');
            if (!in_array(null, $state['treasures'], true)) {
                $state['phase'] = 'hunt';
            }
            return;
        }
        if ($type !== 'shoot') {
            throw HttpException::badRequest('INVALID_ACTION', 'Diesen Zug gibt es nicht.');
        }
        if ($state['phase'] !== 'hunt') {
            throw HttpException::conflict('STILL_HIDING', 'Noch versteckt jemand seine Schätze.');
        }
        if ($state['turn'] !== $player) {
            throw HttpException::conflict('NOT_YOUR_TURN', 'Du bist gerade nicht dran.');
        }
        $cell = ActionInput::index($action, 'cell', self::SIZE ** 2);
        if (in_array($cell, array_column($state['shots'][$player], 'cell'), true)) {
            throw HttpException::conflict('TAKEN', 'Dort hast du schon gesucht.');
        }
        $targets = $state['treasures'][1 - $player];
        $hit = in_array($cell, $targets, true);
        $near = $hit ? 0 : count(array_intersect(self::neighbors($cell), $targets));
        $state['shots'][$player][] = ['cell' => $cell, 'hit' => $hit, 'near' => $near];
        $state['last'] = ['player' => $player, 'cell' => $cell, 'hit' => $hit, 'near' => $near];
        $state['moves']++;
        if (self::found($state['shots'][$player]) >= self::TREASURES) {
            $state['winner'] = $player;
            $state['finished'] = true;
        } else {
            $state['turn'] = 1 - $player;
        }
    }

    /** @return int[] */
    public static function neighbors(int $cell): array
    {
        $r = intdiv($cell, self::SIZE);
        $c = $cell % self::SIZE;
        $out = [];
        for ($dr = -1; $dr <= 1; $dr++) {
            for ($dc = -1; $dc <= 1; $dc++) {
                $rr = $r + $dr;
                $cc = $c + $dc;
                if (($dr || $dc) && $rr >= 0 && $rr < self::SIZE && $cc >= 0 && $cc < self::SIZE) {
                    $out[] = $rr * self::SIZE + $cc;
                }
            }
        }
        return $out;
    }

    /** @param array<int, array{hit: bool}> $shots */
    private static function found(array $shots): int
    {
        return count(array_filter($shots, static fn (array $s) => $s['hit']));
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
            'score' => self::found($state['shots'][$i]),
            'won' => $state['winner'] === $i,
        ], [0, 1]);
    }

    public function view(array $state): array
    {
        return $this->viewFor($state, 0);
    }

    public function viewFor(array $state, int $userId): array
    {
        $me = array_search($userId, $state['order'], true);
        return [
            'order' => $state['order'],
            'phase' => $state['phase'],
            'ready' => array_map(static fn (?array $t) => $t !== null, $state['treasures']),
            // Nur die eigenen Verstecke – fremde erst, wenn das Spiel vorbei ist.
            'mine' => $me === false ? null : $state['treasures'][$me],
            'revealed' => $state['finished'] ? $state['treasures'] : null,
            'shots' => $state['shots'],
            'turnId' => $state['phase'] === 'hunt' && !$state['finished'] ? $state['order'][$state['turn']] : null,
            'moves' => $state['moves'],
            'last' => $state['last'],
            'winnerId' => $state['winner'] === null ? null : $state['order'][$state['winner']],
            'finished' => $state['finished'],
        ];
    }
}
