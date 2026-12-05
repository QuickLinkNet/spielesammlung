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

if (PHP_VERSION_ID < 80100) {
    http_response_code(500);
    exit('Spielewelt braucht PHP 8.1 oder neuer.');
}

$config = Spiele\Core\Config::load(__DIR__);
date_default_timezone_set($config->string('timezone'));

return $config;
