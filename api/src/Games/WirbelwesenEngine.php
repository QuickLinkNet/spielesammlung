<?php

declare(strict_types=1);

namespace Spiele\Games;

use Spiele\Core\HttpException;

/**
 * Wirbelwesen online zu zweit. Der Server rechnet keine Physik: er prüft Sitz, Reihenfolge und Phase
 * (Draft → Würfe → Ende) und speichert, was das werfende Gerät schickt – Wurf, Endstand-Schnappschuss
 * und Prüfsumme. Das andere Gerät spielt den Wurf als Wiederholung nach und übernimmt bei Abweichung den Endstand.
 * Seiten im Schnappschuss = Sitz-Index (Sitz 0 sieht die Arena so, wie sie im Modell steht).
 * Zahlen wie in src/games/wirbelwesen/config (balance.ts, creatures.ts) – dort ändern, hier nachziehen.
 */
final class WirbelwesenEngine implements GameEngine, SeatLimit
{
    /** Die 12 Wesen (config/creatures.ts) */
    public const CREATURES = ['flammo', 'glutkralle', 'blattzahn', 'moosel', 'blubbo', 'wellix',
        'glimmi', 'strahlhorn', 'huschel', 'mondpfote', 'pustel', 'federsaus'];
    public const TEAM_SIZE = 3;
    public const THROWS_PER_SIDE = 9;
    /** Kampf-Platten zum Sofort-Sieg; Platten insgesamt (Boccia-Finale zählt nur freie) */
    public const PLATES_TO_WIN = 3;
    public const PLATES = 5;
    /** Gleichstand im Boccia-Finale: mehr Herzen · letzten Kampf gewonnen · hat nicht angefangen */
    private const TIES = ['hearts', 'last', 'start'];
    public const MAX_POWER = 1.25;
    /** Draft im Wechsel: A1, B1, B2, A2, A3, B3 (A = wer zuerst wählt) */
    private const DRAFT = ['A', 'B', 'B', 'A', 'A', 'B'];
    private const MAX_SNAP_BYTES = 12000;

    public function id(): string
    {
        return 'wirbelwesen';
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
        $first = random_int(0, 1);
        return [
            'order' => array_values(array_map('intval', array_slice($order, 0, 2))),
            'phase' => 'draft',
            'first' => $first,
            // Wer zuletzt wählt, wirft zuerst.
            'starter' => 1 - $first,
            'picks' => [[], []],
            'modes' => [null, null],
            'turn' => $first,
            'moves' => 0,
            'thrown' => [0, 0],
            'score' => [0, 0],
            'throwsLeft' => [self::THROWS_PER_SIDE, self::THROWS_PER_SIDE],
            'last' => null,
            'snap' => null,
            'winner' => null,
            'reason' => null,
            'finished' => false,
        ];
    }

    public function act(array &$state, int $userId, array $action, float $now): void
    {
        if ($state['finished']) {
            throw HttpException::conflict('FINISHED', 'Das Spiel ist schon vorbei.');
        }
        $seat = array_search($userId, $state['order'], true);
        if ($seat === false) {
            throw HttpException::conflict('NOT_IN_GAME', 'Du spielst hier nicht mit.');
        }
        $type = $action['type'] ?? '';
        if ($type === 'pick' && $state['phase'] === 'draft') {
            $this->assertTurn($state, $seat);
            $this->pick($state, $seat, $action);
        } elseif ($type === 'throw' && $state['phase'] === 'play') {
            $this->assertTurn($state, $seat);
            $this->throw($state, $seat, $action);
        } elseif ($type === 'pick' || $type === 'throw') {
            throw HttpException::conflict('WRONG_PHASE', 'Das geht gerade nicht.');
        } else {
            throw HttpException::badRequest('INVALID_ACTION', 'Diesen Zug gibt es nicht.');
        }
        $state['moves']++;
    }

    /** @param array<string, mixed> $state */
    private function assertTurn(array $state, int $seat): void
    {
        if ($state['turn'] !== $seat) {
            throw HttpException::conflict('NOT_YOUR_TURN', 'Du bist gerade nicht dran.');
        }
    }

    /** Ein Wesen wählen (das erste ist der Anführer). @param array<string, mixed> $state @param array<string, mixed> $action */
    private function pick(array &$state, int $seat, array $action): void
    {
        $id = $action['id'] ?? null;
        if (!is_string($id) || !in_array($id, self::CREATURES, true)) {
            throw HttpException::badRequest('INVALID_MOVE', 'Dieses Wesen gibt es nicht.');
        }
        if (in_array($id, $state['picks'][0], true) || in_array($id, $state['picks'][1], true)) {
            throw HttpException::conflict('TAKEN', 'Dieses Wesen ist schon vergeben.');
        }
        $state['picks'][$seat][] = $id;
        $state['modes'][$seat] ??= ($action['mode'] ?? '') === 'normal' ? 'normal' : 'leicht';
        $done = count($state['picks'][0]) + count($state['picks'][1]);
        if ($done >= 2 * self::TEAM_SIZE) {
            $state['phase'] = 'play';
            $state['turn'] = $state['starter'];
            return;
        }
        $state['turn'] = self::DRAFT[$done] === 'A' ? $state['first'] : 1 - $state['first'];
    }

    /** Wurf + Endstand vom werfenden Gerät übernehmen, wenn er plausibel ist. @param array<string, mixed> $state @param array<string, mixed> $action */
    private function throw(array &$state, int $seat, array $action): void
    {
        $t = self::throwInput($action['throw'] ?? null);
        $snap = $action['snap'] ?? null;
        $sum = $action['sum'] ?? null;
        if (!is_array($snap) || strlen((string) json_encode($snap)) > self::MAX_SNAP_BYTES || !is_string($sum) || strlen($sum) > 16) {
            throw HttpException::badRequest('INVALID_MOVE', 'Der Endstand fehlt.');
        }
        if ($state['thrown'][$seat] >= self::THROWS_PER_SIDE) {
            throw HttpException::conflict('NO_THROWS', 'Keine Würfe mehr übrig.');
        }
        $score = self::pair($snap['score'] ?? null, 0, self::PLATES_TO_WIN);
        $left = self::pair($snap['throwsLeft'] ?? null, 0, self::THROWS_PER_SIDE);
        $over = ($snap['phase'] ?? '') === 'over';
        $turn = $snap['turn'] ?? null;
        $ok = $score !== null && $left !== null && in_array($turn, [0, 1], true) && ($over || ($snap['phase'] ?? '') === 'aim')
            && $score[0] >= $state['score'][0] && $score[1] >= $state['score'][1]
            && $left[$seat] === $state['throwsLeft'][$seat] - 1 && $left[1 - $seat] === $state['throwsLeft'][1 - $seat];
        $winner = $snap['winner'] ?? null;
        $reason = is_array($snap['reason'] ?? null) ? $snap['reason'] : null;
        if ($ok && $over) {
            $kind = $reason['kind'] ?? '';
            $ok = in_array($winner, [0, 1], true)
                && (($kind === 'plates' && $score[$winner] === self::PLATES_TO_WIN)
                    || ($kind === 'gong' && $left === [0, 0] && self::finaleOk($reason, $score, $winner))
                    || $kind === 'out');
        } elseif ($ok) {
            $ok = max($score) < self::PLATES_TO_WIN && $left[$turn] > 0;
        }
        if (!$ok) {
            throw HttpException::badRequest('INVALID_MOVE', 'Dieser Spielstand passt nicht.');
        }
        $state['thrown'][$seat]++;
        $state['score'] = $score;
        $state['throwsLeft'] = $left;
        $state['snap'] = $snap;
        $state['last'] = ['n' => $state['moves'] + 1, 'seat' => $seat, 'throw' => $t, 'sum' => $sum];
        if ($over) {
            $state['phase'] = 'over';
            if (($reason['kind'] ?? '') === 'gong') {
                $state['final'] = [$score[0] + $reason['counted'][0], $score[1] + $reason['counted'][1]];
            }
            $state['winner'] = $winner;
            $state['reason'] = $reason;
            $state['turn'] = null;
            $state['finished'] = true;
        } else {
            $state['turn'] = $turn;
        }
    }

    /**
     * Boccia-Finale plausibel? battles = Kampf-Platten (= Punkte), counted = gezählte freie Platten (zusammen höchstens 5),
     * Sieger hat mehr – oder bei Gleichstand nennt der Grund eine Gleichstand-Regel.
     * @param array<string, mixed> $reason @param array{0: int, 1: int} $score
     */
    private static function finaleOk(array $reason, array $score, int $winner): bool
    {
        $counted = self::pair($reason['counted'] ?? null, 0, self::PLATES);
        if (self::pair($reason['battles'] ?? null, 0, self::PLATES_TO_WIN) !== $score || $counted === null
            || $score[0] + $score[1] + $counted[0] + $counted[1] > self::PLATES) {
            return false;
        }
        $total = [$score[0] + $counted[0], $score[1] + $counted[1]];
        $tie = $reason['tie'] ?? null;
        if ($total[0] === $total[1]) {
            return in_array($tie, self::TIES, true);
        }
        return $tie === null && $total[$winner] > $total[1 - $winner];
    }

    /** @return array{slot: int, power: float, angle: float, spin: float, start: int, plopp: int} */
    private static function throwInput(mixed $t): array
    {
        $num = static fn (mixed $v, float $min, float $max): bool => (is_int($v) || is_float($v)) && is_finite((float) $v) && $v >= $min && $v <= $max;
        $grade = static fn (mixed $v): bool => in_array($v, [0, 1, 2], true);
        if (!is_array($t) || !in_array($t['slot'] ?? null, range(0, self::TEAM_SIZE - 1), true)
            || !$num($t['power'] ?? null, 0, self::MAX_POWER) || !$num($t['angle'] ?? null, -10, 10)
            || !$num($t['spin'] ?? null, -1, 1) || !$grade($t['start'] ?? null) || !$grade($t['plopp'] ?? null)) {
            throw HttpException::badRequest('INVALID_MOVE', 'Diesen Wurf gibt es nicht.');
        }
        return ['slot' => $t['slot'], 'power' => (float) $t['power'], 'angle' => (float) $t['angle'],
            'spin' => (float) $t['spin'], 'start' => $t['start'], 'plopp' => $t['plopp']];
    }

    /** Zwei Ganzzahlen in [min, max] oder null. @return array{0: int, 1: int}|null */
    private static function pair(mixed $v, int $min, int $max): ?array
    {
        if (!is_array($v) || array_keys($v) !== [0, 1]) {
            return null;
        }
        foreach ($v as $x) {
            if (!is_int($x) || $x < $min || $x > $max) {
                return null;
            }
        }
        return [$v[0], $v[1]];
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
            // Boccia-Finale: Kampf-Platten + gezählte Platten
            'score' => ($state['final'] ?? $state['score'])[$i],
            'won' => $state['winner'] === $i,
        ], [0, 1]);
    }

    public function view(array $state): array
    {
        $id = static fn (?int $seat) => $seat === null ? null : $state['order'][$seat];
        return [
            'order' => $state['order'],
            'phase' => $state['phase'],
            'turnId' => $state['finished'] ? null : $id($state['turn']),
            'moves' => $state['moves'],
            'winnerId' => $id($state['winner']),
            'finished' => $state['finished'],
            'starter' => $state['starter'],
            'picks' => $state['picks'],
            'modes' => $state['modes'],
            'score' => $state['score'],
            'last' => $state['last'],
            'snap' => $state['snap'],
            'reason' => $state['reason'],
        ];
    }
}
