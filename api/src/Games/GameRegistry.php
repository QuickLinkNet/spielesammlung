<?php

declare(strict_types=1);

namespace Spiele\Games;

use Spiele\Core\HttpException;

/** Alle Online-fähigen Spiele. Neues Spiel hier eintragen. */
final class GameRegistry
{
    /** @var array<string, GameEngine> */
    private array $engines = [];

    public function __construct(GameEngine ...$engines)
    {
        foreach ($engines as $engine) {
            $this->engines[$engine->id()] = $engine;
        }
    }

    public static function default(): self
    {
        return new self(
            new MemoryEngine(), new IslandEngine(), new SnowmanEngine(),
            new TicTacToeEngine(), new ConnectFourEngine(), new RaceEngine(), new HuntEngine(),
            new DuelEngine('rechnen'), new DuelEngine('buchstaben'), new DuelEngine('muster'), new DuelEngine('uhr'), new WirbelwesenEngine(), new KakaoEngine(),
        );
    }

    public function get(string $id): GameEngine
    {
        return $this->engines[$id] ?? throw HttpException::badRequest('UNKNOWN_GAME', 'Dieses Spiel gibt es nicht online.');
    }
}
