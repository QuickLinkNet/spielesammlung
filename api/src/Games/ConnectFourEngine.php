<?php

declare(strict_types=1);

namespace Spiele\Games;

use Spiele\Core\HttpException;

/** Vier in einer Reihe online: 7 Spalten × 6 Reihen, Index = Reihe * 7 + Spalte (Reihe 0 = oben). */
final class ConnectFourEngine extends TwoPlayerBoard
{
    private const COLS = 7;
    private const ROWS = 6;

    public function id(): string
    {
        return 'vierreihe';
    }

    protected function emptyBoard(): array
    {
        return array_fill(0, self::COLS * self::ROWS, null);
    }

    protected function place(array &$board, array $action, int $player): int
    {
        $col = self::index($action, 'col', self::COLS);
        for ($row = self::ROWS - 1; $row >= 0; $row--) {
            $i = $row * self::COLS + $col;
            if ($board[$i] === null) {
                $board[$i] = $player;
                return $i;
            }
        }
        throw HttpException::conflict('COLUMN_FULL', 'Die Spalte ist voll.');
    }

    protected function winner(array $board): ?array
    {
        foreach ([[0, 1], [1, 0], [1, 1], [1, -1]] as [$dr, $dc]) {
            for ($r = 0; $r < self::ROWS; $r++) {
                for ($c = 0; $c < self::COLS; $c++) {
                    $line = [];
                    for ($k = 0; $k < 4; $k++) {
                        $rr = $r + $dr * $k;
                        $cc = $c + $dc * $k;
                        if ($rr < 0 || $rr >= self::ROWS || $cc < 0 || $cc >= self::COLS) {
                            continue 2;
                        }
                        $line[] = $rr * self::COLS + $cc;
                    }
                    $v = $board[$line[0]];
                    if ($v !== null && $board[$line[1]] === $v && $board[$line[2]] === $v && $board[$line[3]] === $v) {
                        return ['player' => $v, 'line' => $line];
                    }
                }
            }
        }
        return null;
    }
}
