<?php

declare(strict_types=1);

use Spiele\Controllers\AccountsController;
use Spiele\Controllers\RoomsController;
use Spiele\Controllers\StatsController;
use Spiele\Database\AccountSeeder;
use Spiele\Database\Database;
use Spiele\Services\Auth;
use Spiele\Support\HttpError;
use Spiele\Support\Json;
use Spiele\Support\Request;
use Spiele\Support\Router;

$config = require __DIR__ . '/bootstrap.php';
date_default_timezone_set($config['timezone']);
ini_set('display_errors', '0');

set_exception_handler(static function (Throwable $e) use ($config): void {
    if ($e instanceof HttpError) {
        Json::error($e->status, $e->errorCode, $e->getMessage());
        return;
    }
    if (!is_dir($config['log_dir'])) {
        @mkdir($config['log_dir'], 0775, true);
    }
    @file_put_contents(
        $config['log_dir'] . '/error.log',
        date('c') . ' ' . get_class($e) . ': ' . $e->getMessage() . ' @ ' . $e->getFile() . ':' . $e->getLine() . "\n",
        FILE_APPEND,
    );
    Json::error(500, 'INTERNAL_ERROR', $config['debug'] ? $e->getMessage() : 'Da ist etwas schiefgelaufen.');
});

// Selbstinstallation: Datenbank anlegen, Migrationen nachziehen, Erst-Konten aus accounts.json.
$pdo = Database::connect($config['db_path']);
Database::migrate($pdo, __DIR__ . '/database/migrations');
(new AccountSeeder($pdo, $config['accounts_file']))->seedIfEmpty();

$auth = new Auth($pdo, $config['session_days']);
$accounts = new AccountsController($pdo, $auth);
$stats = new StatsController($pdo, $auth);
$rooms = new RoomsController($pdo, $auth);

$router = new Router();
$router->add('GET', 'status', fn () => $accounts->status());
$router->add('GET', 'accounts', fn () => $accounts->list());
$router->add('POST', 'auth/login', fn (Request $r) => $accounts->login($r));
$router->add('POST', 'auth/logout', fn (Request $r) => $accounts->logout($r));
$router->add('GET', 'auth/me', fn (Request $r) => $accounts->me($r));
$router->add('POST', 'accounts', fn (Request $r) => $accounts->create($r));
$router->add('PUT', 'accounts/{id}', fn (Request $r, array $p) => $accounts->update($r, $p));
$router->add('DELETE', 'accounts/{id}', fn (Request $r, array $p) => $accounts->delete($r, $p));

$router->add('GET', 'stats', fn () => $stats->stats());
$router->add('POST', 'results', fn (Request $r) => $stats->record($r));
$router->add('DELETE', 'stats', fn (Request $r) => $stats->resetStats($r));
$router->add('GET', 'settings', fn (Request $r) => $stats->settings($r));
$router->add('PUT', 'settings', fn (Request $r) => $stats->saveSettings($r));

$router->add('GET', 'rooms', fn (Request $r) => $rooms->open($r));
$router->add('POST', 'rooms', fn (Request $r) => $rooms->create($r));
$router->add('GET', 'rooms/{code}', fn (Request $r, array $p) => $rooms->show($r, $p));
$router->add('POST', 'rooms/{code}/join', fn (Request $r, array $p) => $rooms->join($r, $p));
$router->add('POST', 'rooms/{code}/leave', fn (Request $r, array $p) => $rooms->leave($r, $p));
$router->add('POST', 'rooms/{code}/start', fn (Request $r, array $p) => $rooms->start($r, $p));
$router->add('POST', 'rooms/{code}/flip', fn (Request $r, array $p) => $rooms->flip($r, $p));

$router->dispatch(Request::fromGlobals());
