<?php

declare(strict_types=1);

namespace Spiele\Games;

use Spiele\Core\HttpException;

/** Drei gewinnt online: 9 Felder, wer zuerst drei in einer Reihe hat. */
final class TicTacToeEngine extends TwoPlayerBoard
{
    private const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];

    public function id(): string
    {
        return 'dreigewinnt';
    }

    protected function emptyBoard(): array
    {
        return array_fill(0, 9, null);
    }

    protected function place(array &$board, array $action, int $player): int
    {
        $i = self::index($action, 'index', 9);
        if ($board[$i] !== null) {
            throw HttpException::conflict('TAKEN', 'Das Feld ist schon besetzt.');
        }
        $board[$i] = $player;
        return $i;
    }

    protected function winner(array $board): ?array
    {
        foreach (self::LINES as $line) {
            [$a, $b, $c] = $line;
            if ($board[$a] !== null && $board[$a] === $board[$b] && $board[$a] === $board[$c]) {
                return ['player' => $board[$a], 'line' => $line];
            }
        }
        return null;
    }
}
