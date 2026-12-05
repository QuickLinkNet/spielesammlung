<?php

declare(strict_types=1);

namespace Spiele\Games;

/**
 * Vertrag für Online-Spiele. Der Server ist die Wahrheit: er hält den Zustand,
 * prüft jede Aktion und zeigt den Geräten nur, was sie sehen dürfen.
 * Neues Online-Spiel = Klasse, die dieses Interface umsetzt + Eintrag in GameRegistry.
 */
interface GameEngine
{
    public function id(): string;

    /** Raum-Optionen aus der Anfrage prüfen und bereinigen. @param array<string, mixed> $input @return array<string, mixed> */
    public function normalizeOptions(array $input): array;

    /** Neues Spiel. @param array<string, mixed> $options @param int[] $order Sitzreihenfolge @return array<string, mixed> */
    public function start(array $options, array $order): array;

    /** Aktion eines Spielers anwenden (wirft HttpException bei ungültigen Zügen). @param array<string, mixed> $state @param array<string, mixed> $action */
    public function act(array &$state, int $userId, array $action, float $now): void;

    /** Zeitgesteuerte Schritte (z. B. Karten wieder umdrehen). Liefert true, wenn sich etwas geändert hat. @param array<string, mixed> $state */
    public function tick(array &$state, float $now): bool;

    /** Steht ein zeitgesteuerter Schritt an? (vermeidet unnötige Schreibsperren beim Abfragen) @param array<string, mixed> $state */
    public function needsTick(array $state, float $now): bool;

    /** @param array<string, mixed> $state */
    public function isFinished(array $state): bool;

    /** @param array<string, mixed> $state @return array<int, array{userId: int, score: int, won: bool}> */
    public function results(array $state): array;

    /** Sicht für die Geräte. @param array<string, mixed> $state @return array<string, mixed> */
    public function view(array $state): array;

    /** Spieler sitzen in dieser Reihenfolge. @param array<string, mixed> $state @return int[] */
    public function players(array $state): array;
}
