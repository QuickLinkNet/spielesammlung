<?php

declare(strict_types=1);

namespace Spiele\Games;

/** Optional: Spiele mit fester Höchstzahl an Plätzen (z. B. Brettspiele zu zweit). */
interface SeatLimit
{
    public function maxPlayers(): int;
}
