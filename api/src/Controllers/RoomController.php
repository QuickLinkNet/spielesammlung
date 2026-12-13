<?php

declare(strict_types=1);

namespace Spiele\Controllers;

use Spiele\Core\Request;
use Spiele\Core\Validator;
use Spiele\Http\Controller;
use Spiele\Services\AuthService;
use Spiele\Services\RoomService;

/** Online-Räume: jedes Kind spielt am eigenen Tablet, die Geräte fragen den Stand regelmäßig ab. */
final class RoomController extends Controller
{
    public function __construct(AuthService $auth, private readonly RoomService $rooms)
    {
        parent::__construct($auth);
    }

    public function index(Request $r): array
    {
        $game = $r->query['game'] ?? '';
        $gameId = preg_match('/^[a-z0-9-]{1,40}$/', $game) === 1 ? $game : null;
        return ['rooms' => $this->rooms->listFor($this->user($r), $gameId)];
    }

    /** Verwaltung: offene Räume sehen … */
    public function adminIndex(Request $r): array
    {
        $this->admin($r);
        return ['rooms' => $this->rooms->adminList()];
    }

    /** … und von Hand schließen. */
    public function adminClose(Request $r): array
    {
        $this->admin($r);
        $this->rooms->adminClose($r->param('code'));
        return ['ok' => true];
    }

    public function store(Request $r): array
    {
        $user = $this->user($r);
        $gameId = Validator::text($r, 'gameId', 40, 'Spiel fehlt.', false) ?: 'memory';
        return ['room' => $this->rooms->create($user, $gameId, $r->body)];
    }

    public function show(Request $r): array
    {
        return ['room' => $this->rooms->show($this->user($r), $r->param('code'))];
    }

    public function join(Request $r): array
    {
        return ['room' => $this->rooms->join($this->user($r), $r->param('code'))];
    }

    public function start(Request $r): array
    {
        return ['room' => $this->rooms->start($this->user($r), $r->param('code'))];
    }

    /** Spielaktion, bei Memory: {"index": 3} */
    public function act(Request $r): array
    {
        return ['room' => $this->rooms->act($this->user($r), $r->param('code'), $r->body)];
    }

    public function leave(Request $r): array
    {
        $this->rooms->leave($this->user($r), $r->param('code'));
        return ['ok' => true];
    }
}
