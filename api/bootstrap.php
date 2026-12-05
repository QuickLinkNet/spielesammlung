<?php

declare(strict_types=1);

// Kleiner PSR-4-Autoloader: kein Composer nötig, das Repo läuft direkt nach dem Klonen.
spl_autoload_register(static function (string $class): void {
    $prefix = 'Spiele\\';
    if (!str_starts_with($class, $prefix)) {
        return;
    }
    $file = __DIR__ . '/src/' . str_replace('\\', '/', substr($class, strlen($prefix))) . '.php';
    if (is_file($file)) {
        require $file;
    }
});

// Http.php bündelt Request/Json/Router/HttpError (kleine Klassen, eine Datei).
require __DIR__ . '/src/Support/Http.php';

return Spiele\Support\Config::load(__DIR__);
