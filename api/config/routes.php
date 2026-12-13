<?php

declare(strict_types=1);

use Spiele\Controllers\AccountController;
use Spiele\Controllers\AuthController;
use Spiele\Controllers\LevelController;
use Spiele\Controllers\RoomController;
use Spiele\Controllers\StickerController;
use Spiele\Controllers\StatsController;
use Spiele\Core\Router;

// Alle Routen der API (relativ zu …/api/).
return static function (Router $r): void {
    // Öffentlich
    $r->add('GET', 'status', [AuthController::class, 'status']);
    $r->add('GET', 'accounts', [AuthController::class, 'accounts']);
    $r->add('GET', 'stats', [StatsController::class, 'index']);
    $r->add('POST', 'auth/login', [AuthController::class, 'login']);

    // Angemeldet
    $r->add('POST', 'auth/logout', [AuthController::class, 'logout']);
    $r->add('GET', 'auth/me', [AuthController::class, 'me']);
    $r->add('POST', 'results', [StatsController::class, 'store']);
    $r->add('GET', 'settings', [StatsController::class, 'settings']);
    $r->add('GET', 'levels', [LevelController::class, 'index']);
    $r->add('PUT', 'levels/{gameId}', [LevelController::class, 'save']);
    $r->add('GET', 'stickers', [StickerController::class, 'index']);
    $r->add('POST', 'stickers', [StickerController::class, 'store']);

    $r->add('GET', 'rooms', [RoomController::class, 'index']);
    $r->add('POST', 'rooms', [RoomController::class, 'store']);
    $r->add('GET', 'rooms/{code}', [RoomController::class, 'show']);
    $r->add('POST', 'rooms/{code}/join', [RoomController::class, 'join']);
    $r->add('POST', 'rooms/{code}/start', [RoomController::class, 'start']);
    $r->add('POST', 'rooms/{code}/act', [RoomController::class, 'act']);
    $r->add('POST', 'rooms/{code}/leave', [RoomController::class, 'leave']);

    // Nur Eltern (Admins)
    $r->add('GET', 'admin/accounts', [AccountController::class, 'index']);
    $r->add('GET', 'admin/rooms', [RoomController::class, 'adminIndex']);
    $r->add('POST', 'admin/rooms/{code}/close', [RoomController::class, 'adminClose']);
    $r->add('POST', 'admin/accounts', [AccountController::class, 'store']);
    $r->add('PUT', 'admin/accounts/order', [AccountController::class, 'reorder']);
    $r->add('PUT', 'admin/accounts/{id}', [AccountController::class, 'update']);
    $r->add('PUT', 'admin/accounts/{id}/pin', [AccountController::class, 'setPin']);
    $r->add('DELETE', 'admin/accounts/{id}', [AccountController::class, 'destroy']);
    $r->add('DELETE', 'admin/stats', [StatsController::class, 'destroy']);
    $r->add('PUT', 'admin/settings', [StatsController::class, 'saveSettings']);
};
