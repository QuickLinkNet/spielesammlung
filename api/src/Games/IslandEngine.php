<?php

declare(strict_types=1);

namespace Spiele\Games;

use Spiele\Core\HttpException;

/**
 * Wunderinsel online: alle bauen gleichzeitig an EINER Insel, jeder am eigenen Gerät.
 * Keine Züge, keine Reihenfolge – der Server prüft nur Feld + Werkzeug und merkt sich, wer was gebaut hat.
 * Welche Tiere einziehen, rechnen die Geräte selbst aus den Feldern aus (gleiche Regeln überall).
 */
final class IslandEngine implements GameEngine
{
    public const SIZE = 8;
    private const GROUNDS = ['gras', 'sand', 'wasser'];
    private const ITEMS = ['baum', 'tanne', 'blume', 'pilz', 'moehre', 'haus', 'laterne', 'stein'];

    public function id(): string
    {
        return 'insel';
    }

    public function normalizeOptions(array $input): array
    {
        return ['label' => 'Wunderinsel'];
    }

    public function start(array $options, array $order): array
    {
        $tiles = array_fill(0, self::SIZE * self::SIZE, ['g' => 'gras', 'i' => null]);
        // gleiche kleine Startinsel wie allein (src/games/insel/model/island.ts)
        $tiles[1 * self::SIZE + 1] = ['g' => 'gras', 'i' => 'baum'];
        $tiles[2 * self::SIZE + 6] = ['g' => 'gras', 'i' => 'tanne'];
        $tiles[5 * self::SIZE + 2] = ['g' => 'gras', 'i' => 'blume'];
        $tiles[6 * self::SIZE + 5] = ['g' => 'sand', 'i' => null];
        $tiles[6 * self::SIZE + 6] = ['g' => 'sand', 'i' => null];
        $tiles[3 * self::SIZE + 4] = ['g' => 'wasser', 'i' => null];
        $order = array_values(array_map('intval', $order));
        return [
            'tiles' => $tiles,
            'order' => $order,
            'builds' => array_fill_keys($order, 0),
            'last' => null,
            'finished' => false,
        ];
    }

    public function act(array &$state, int $userId, array $action, float $now): void
    {
        if ($state['finished']) {
            throw HttpException::conflict('FINISHED', 'Die Insel ist schon fertig.');
        }
        if (($action['type'] ?? 'place') === 'done') {
            $state['finished'] = true;
            return;
        }
        $index = is_numeric($action['index'] ?? null) ? (int) $action['index'] : -1;
        $tool = is_string($action['tool'] ?? null) ? $action['tool'] : '';
        if (!isset($state['tiles'][$index]) || !self::validTool($tool)) {
            throw HttpException::badRequest('INVALID_BUILD', 'Das geht hier nicht.');
        }
        $state['tiles'][$index] = self::apply($state['tiles'][$index], $tool);
        $state['builds'][$userId] = ($state['builds'][$userId] ?? 0) + 1;
        $n = ($state['last']['n'] ?? 0) + 1;
        $state['last'] = ['index' => $index, 'by' => $userId, 'n' => $n];
    }

    private static function validTool(string $tool): bool
    {
        return $tool === 'schaufel' || in_array($tool, self::GROUNDS, true) || in_array($tool, self::ITEMS, true);
    }

    /** Gleiche freundliche Regeln wie applyTool() im Frontend. @param array{g: string, i: ?string} $tile */
    public static function apply(array $tile, string $tool): array
    {
        if ($tool === 'schaufel') {
            return $tile['i'] !== null ? ['g' => $tile['g'], 'i' => null] : ['g' => 'gras', 'i' => null];
        }
        if ($tool === 'wasser') {
            return ['g' => 'wasser', 'i' => null];
        }
        if (in_array($tool, self::GROUNDS, true)) {
            return ['g' => $tool, 'i' => $tile['g'] === 'wasser' ? null : $tile['i']];
        }
        return ['g' => $tile['g'] === 'wasser' ? 'gras' : $tile['g'], 'i' => $tool];
    }

    public function needsTick(array $state, float $now): bool
    {
        return false;
    }

    public function tick(array &$state, float $now): bool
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

    /** Gemeinsam gebaut = alle haben gewonnen; Punkte = eigene Bau-Schritte. */
    public function results(array $state): array
    {
        return array_map(
            static fn (int $id) => ['userId' => $id, 'score' => (int) ($state['builds'][$id] ?? 0), 'won' => true],
            $state['order'],
        );
    }

    public function view(array $state): array
    {
        return [
            'tiles' => $state['tiles'],
            'last' => $state['last'],
            'builds' => (object) $state['builds'],
            'finished' => $state['finished'],
        ];
    }
}
