<?php

declare(strict_types=1);

namespace Spiele\Games;

use Closure;
use Spiele\Core\HttpException;

/**
 * Kakao-Kessel online (2–4 Spieler, jeder am eigenen Gerät): Zieh-oder-Stopp mit 5 Zutaten.
 * Der Server mischt und zieht – keiner kann in den Stapel schauen. Regeln wie am Gerät
 * (src/games/kakao/model/rules.ts, Zahlen aus src/games/kakao/config/deck.ts).
 */
final class KakaoEngine implements GameEngine
{
    public const INGREDIENTS = ['milch', 'zucker', 'kakao', 'vanille', 'nuss'];
    public const COPIES = 6;
    public const KATERS = 14;

    private Closure $shuffle;

    /** @param (Closure(array): array)|null $shuffle nur für Tests – sonst echter Zufall */
    public function __construct(?Closure $shuffle = null)
    {
        $this->shuffle = $shuffle ?? static function (array $cards): array {
            shuffle($cards);
            return $cards;
        };
    }

    public function id(): string
    {
        return 'kakao';
    }

    public function normalizeOptions(array $input): array
    {
        return ['label' => 'Zauber-Kakao'];
    }

    /** @return string[] */
    public static function deck(): array
    {
        $cards = [];
        foreach (self::INGREDIENTS as $id) {
            array_push($cards, ...array_fill(0, self::COPIES, $id));
        }
        return [...$cards, ...array_fill(0, self::KATERS, 'kater')];
    }

    public function start(array $options, array $order): array
    {
        $order = array_values(array_map('intval', $order));
        return [
            'order' => $order,
            'stack' => ($this->shuffle)(self::deck()),
            'discard' => [],
            'kettles' => array_fill(0, count($order), []),
            'bowl' => [],
            'turn' => random_int(0, count($order) - 1),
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
        if ($type === 'draw') {
            $this->draw($state);
        } elseif ($type === 'bank') {
            if ($state['bowl'] === []) {
                throw HttpException::conflict('EMPTY_BOWL', 'Zieh zuerst eine Karte.');
            }
            self::bank($state);
        } else {
            throw HttpException::badRequest('INVALID_ACTION', 'Diesen Zug gibt es nicht.');
        }
    }

    /** @param array<string, mixed> $state */
    private function draw(array &$state): void
    {
        $shuffled = false;
        if ($state['stack'] === []) {
            if ($state['discard'] === []) {
                self::bank($state);
                return;
            }
            $state['stack'] = ($this->shuffle)($state['discard']);
            $state['discard'] = [];
            $shuffled = true;
        }
        $card = array_pop($state['stack']);
        $seat = $state['turn'];
        $state['moves']++;
        if ($card === 'kater') {
            $lost = $state['bowl'];
            array_push($state['discard'], ...$lost, ...[$card]);
            $state['bowl'] = [];
            $state['turn'] = ($seat + 1) % count($state['order']);
            $state['last'] = ['seat' => $seat, 'kind' => 'kater', 'card' => $card, 'lost' => $lost, 'shuffled' => $shuffled];
            return;
        }
        $fresh = !in_array($card, $state['kettles'][$seat], true) && !in_array($card, $state['bowl'], true);
        $state['bowl'][] = $card;
        $state['last'] = ['seat' => $seat, 'kind' => $fresh ? 'neu' : 'doppelt', 'card' => $card, 'shuffled' => $shuffled];
        $have = array_unique([...$state['kettles'][$seat], ...$state['bowl']]);
        if (count(array_intersect(self::INGREDIENTS, $have)) === count(self::INGREDIENTS)) {
            self::bank($state);
            $state['moves']--;
            $state['last']['card'] = $card;
            $state['last']['shuffled'] = $shuffled;
        }
    }

    /** "Ab in den Kessel!" – Neues bleibt fest, Doppelte gehen auf die Ablage. @param array<string, mixed> $state */
    private static function bank(array &$state): void
    {
        $seat = $state['turn'];
        $kettle = $state['kettles'][$seat];
        $added = array_values(array_filter(self::INGREDIENTS, static fn (string $id) => in_array($id, $state['bowl'], true) && !in_array($id, $kettle, true)));
        $state['kettles'][$seat] = array_values(array_filter(self::INGREDIENTS, static fn (string $id) => in_array($id, $kettle, true) || in_array($id, $added, true)));
        array_push($state['discard'], ...$state['bowl']);
        $state['bowl'] = [];
        $state['moves']++;
        $won = count($state['kettles'][$seat]) === count(self::INGREDIENTS);
        $state['last'] = ['seat' => $seat, 'kind' => $won ? 'sieg' : 'kessel', 'card' => null, 'added' => $added];
        if ($won) {
            $state['winner'] = $seat;
            $state['finished'] = true;
        } else {
            $state['turn'] = ($seat + 1) % count($state['order']);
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
            'score' => count($state['kettles'][$i]),
            'won' => $state['winner'] === $i,
        ], $state['order'], array_keys($state['order']));
    }

    public function view(array $state): array
    {
        // Der Stapel bleibt verdeckt: nur wie viele Karten (und Kater) noch drin sind.
        return [
            'order' => $state['order'],
            'kettles' => $state['kettles'],
            'bowl' => $state['bowl'],
            'stackCount' => count($state['stack']),
            'discardCount' => count($state['discard']),
            'turnId' => $state['finished'] ? null : $state['order'][$state['turn']],
            'moves' => $state['moves'],
            'last' => $state['last'],
            'winnerId' => $state['winner'] === null ? null : $state['order'][$state['winner']],
            'finished' => $state['finished'],
        ];
    }
}
