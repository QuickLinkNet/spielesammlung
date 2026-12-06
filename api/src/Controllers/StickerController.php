<?php

declare(strict_types=1);

namespace Spiele\Controllers;

use Spiele\Core\HttpException;
use Spiele\Core\Request;
use Spiele\Http\Controller;
use Spiele\Repositories\StickerRepository;
use Spiele\Repositories\UserRepository;
use Spiele\Services\AuthService;

/** Sticker-Album: nach jeder Runde bekommt jedes Kind der Runde Sticker. */
final class StickerController extends Controller
{
    private const MAX_PLAYERS = 8;
    private const MAX_PER_PLAYER = 4;

    public function __construct(
        AuthService $auth,
        private readonly StickerRepository $stickers,
        private readonly UserRepository $users,
    ) {
        parent::__construct($auth);
    }

    public function index(Request $r): array
    {
        $this->user($r);
        return ['stickers' => (object) $this->stickers->all()];
    }

    public function store(Request $r): array
    {
        $this->user($r);
        $raw = $r->input('gifts', []);
        if (!is_array($raw) || $raw === [] || count($raw) > self::MAX_PLAYERS) {
            throw HttpException::badRequest('STICKERS_INVALID', 'Ungültige Sticker.');
        }
        $clean = [];
        foreach ($raw as $userId => $ids) {
            if (!ctype_digit((string) $userId) || !is_array($ids) || $ids === [] || count($ids) > self::MAX_PER_PLAYER) {
                throw HttpException::badRequest('STICKERS_INVALID', 'Ungültige Sticker.');
            }
            foreach ($ids as $id) {
                if (!is_string($id) || preg_match('/^[a-z0-9-]{1,30}$/', $id) !== 1) {
                    throw HttpException::badRequest('STICKERS_INVALID', 'Ungültige Sticker.');
                }
            }
            if ($this->users->find((int) $userId) === null) {
                throw HttpException::notFound('UNKNOWN_USER', 'Dieses Konto gibt es nicht.');
            }
            $clean[(int) $userId] = array_values($ids);
        }
        $this->stickers->add($clean);
        return ['ok' => true];
    }
}
