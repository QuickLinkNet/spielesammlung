<?php

declare(strict_types=1);

namespace Spiele\Core;

use RuntimeException;

/** Winziger DI-Container: Fabriken registrieren, Instanzen werden einmalig (lazy) erzeugt. */
final class Container
{
    /** @var array<string, callable(self): object> */
    private array $factories = [];

    /** @var array<string, object> */
    private array $instances = [];

    /** @param callable(self): object $factory */
    public function set(string $id, callable $factory): void
    {
        $this->factories[$id] = $factory;
        unset($this->instances[$id]);
    }

    /**
     * @template T of object
     * @param class-string<T> $id
     * @return T
     */
    public function get(string $id): object
    {
        if (!isset($this->instances[$id])) {
            $factory = $this->factories[$id] ?? throw new RuntimeException("Kein Dienst registriert: {$id}");
            $this->instances[$id] = $factory($this);
        }
        /** @var T */
        return $this->instances[$id];
    }
}
