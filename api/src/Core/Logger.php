<?php

declare(strict_types=1);

namespace Spiele\Core;

/** Schreibt Fehler in storage/logs – niemals an den Browser. */
final class Logger
{
    public function __construct(private readonly string $dir)
    {
    }

    public function error(string $message): void
    {
        $this->write('error.log', $message);
    }

    public function security(string $message): void
    {
        $this->write('security.log', $message);
    }

    private function write(string $file, string $message): void
    {
        if (!is_dir($this->dir)) {
            @mkdir($this->dir, 0775, true);
        }
        @file_put_contents($this->dir . '/' . $file, date('c') . ' ' . $message . "\n", FILE_APPEND | LOCK_EX);
    }
}
