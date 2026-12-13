<?php

declare(strict_types=1);

namespace Spiele\Core;

use PDO;
use Spiele\Controllers\AccountController;
use Spiele\Controllers\AuthController;
use Spiele\Controllers\LevelController;
use Spiele\Controllers\StickerController;
use Spiele\Controllers\RoomController;
use Spiele\Controllers\StatsController;
use Spiele\Database\AccountSeeder;
use Spiele\Games\GameRegistry;
use Spiele\Repositories\LevelRepository;
use Spiele\Repositories\StickerRepository;
use Spiele\Repositories\LoginAttemptRepository;
use Spiele\Repositories\ResultRepository;
use Spiele\Repositories\RoomRepository;
use Spiele\Repositories\SessionRepository;
use Spiele\Repositories\SettingRepository;
use Spiele\Repositories\UserRepository;
use Spiele\Services\AccountService;
use Spiele\Services\AuthService;
use Spiele\Services\RoomJanitor;
use Spiele\Services\RoomService;
use Throwable;

/**
 * Kernel: verdrahtet Dienste, installiert/migriert die Datenbank selbst
 * und macht aus einem Request eine Response (testbar ohne Webserver).
 */
final class App
{
    public readonly Container $container;
    private readonly Router $router;
    private bool $booted = false;

    public function __construct(private readonly Config $config)
    {
        $this->container = new Container();
        $this->router = new Router();
        (require $config->string('api_dir') . '/config/routes.php')($this->router);
        $this->register();
    }

    public function run(): void
    {
        try {
            $request = Request::fromGlobals();
        } catch (HttpException $e) {
            Response::error($e->status, $e->errorCode, $e->getMessage())->send();
            return;
        }
        $this->handle($request)->send();
    }

    public function handle(Request $request): Response
    {
        try {
            $this->boot();
            [[$class, $method], $request] = $this->router->match($request);
            return new Response($this->container->get($class)->$method($request));
        } catch (HttpException $e) {
            return Response::error($e->status, $e->errorCode, $e->getMessage());
        } catch (Throwable $e) {
            $this->container->get(Logger::class)->error(
                get_class($e) . ': ' . $e->getMessage() . ' @ ' . $e->getFile() . ':' . $e->getLine()
            );
            $message = $this->config->bool('debug') ? $e->getMessage() : 'Da ist etwas schiefgelaufen.';
            return Response::error(500, 'INTERNAL_ERROR', $message);
        }
    }

    /** Selbstinstallation: DB anlegen, Migrationen nachziehen, Erst-Konten, gelegentlich aufräumen. */
    private function boot(): void
    {
        if ($this->booted) {
            return;
        }
        $pdo = $this->container->get(PDO::class);
        Database::migrate($pdo, $this->config->string('api_dir') . '/database/migrations');
        $this->container->get(AccountSeeder::class)->seedIfEmpty();
        if (random_int(1, 50) === 1) {
            $this->housekeeping();
        }
        $this->booted = true;
    }

    public function housekeeping(): void
    {
        $now = time();
        $this->container->get(SessionRepository::class)->purgeOlderThan($now - $this->config->int('session_days') * 86400);
        $this->container->get(LoginAttemptRepository::class)->purgeOlderThan($now - AuthService::IP_WINDOW_SECONDS);
        $this->container->get(RoomService::class)->purge();
    }

    private function register(): void
    {
        $c = $this->container;
        $cfg = $this->config;

        $c->set(Logger::class, static fn () => new Logger($cfg->string('log_dir')));
        $c->set(PDO::class, static fn () => Database::connect($cfg->string('db_path')));
        $c->set(GameRegistry::class, static fn () => GameRegistry::default());

        foreach ([UserRepository::class, SessionRepository::class, LoginAttemptRepository::class,
            ResultRepository::class, SettingRepository::class, RoomRepository::class, LevelRepository::class,
            StickerRepository::class] as $repo) {
            $c->set($repo, static fn (Container $c) => new $repo($c->get(PDO::class)));
        }

        $c->set(AccountSeeder::class, static fn (Container $c) => new AccountSeeder($c->get(UserRepository::class), $cfg->string('accounts_file')));
        $c->set(AuthService::class, static fn (Container $c) => new AuthService(
            $c->get(UserRepository::class), $c->get(SessionRepository::class),
            $c->get(LoginAttemptRepository::class), $cfg->int('session_days'),
        ));
        $c->set(AccountService::class, static fn (Container $c) => new AccountService(
            $c->get(PDO::class), $c->get(UserRepository::class), $c->get(SessionRepository::class),
        ));
        $c->set(RoomService::class, static fn (Container $c) => new RoomService(
            $c->get(PDO::class), $c->get(RoomRepository::class), $c->get(ResultRepository::class), $c->get(GameRegistry::class),
            new RoomJanitor($c->get(RoomRepository::class)),
        ));

        $c->set(AuthController::class, static fn (Container $c) => new AuthController($c->get(AuthService::class), $c->get(UserRepository::class)));
        $c->set(AccountController::class, static fn (Container $c) => new AccountController(
            $c->get(AuthService::class), $c->get(AccountService::class), $c->get(UserRepository::class),
        ));
        $c->set(StatsController::class, static fn (Container $c) => new StatsController(
            $c->get(AuthService::class), $c->get(ResultRepository::class), $c->get(SettingRepository::class),
        ));
        $c->set(LevelController::class, static fn (Container $c) => new LevelController(
            $c->get(AuthService::class), $c->get(LevelRepository::class), $c->get(UserRepository::class),
        ));
        $c->set(StickerController::class, static fn (Container $c) => new StickerController(
            $c->get(AuthService::class), $c->get(StickerRepository::class), $c->get(UserRepository::class),
        ));
        $c->set(RoomController::class, static fn (Container $c) => new RoomController($c->get(AuthService::class), $c->get(RoomService::class)));
    }
}
