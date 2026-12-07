<?php

declare(strict_types=1);

namespace Spiele\Games;

/** Für Spiele, in denen nicht jeder alles sehen darf (z. B. das geheime Wort beim Schneemann-Raten). */
interface PersonalView
{
    /** Sicht für genau dieses Konto. @param array<string, mixed> $state @return array<string, mixed> */
    public function viewFor(array $state, int $userId): array;
}
