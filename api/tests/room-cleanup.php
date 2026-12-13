<?php

declare(strict_types=1);

// Aufräum-Regeln der Online-Räume (RoomJanitor). Wird von run.php eingebunden:
// nutzt $t, $app, $tmp, $kidToken, $kidBToken, $omaToken.

use Spiele\Core\Request;
use Spiele\Services\RoomJanitor as J;

$t->section('Räume räumen sich selbst auf');

$db = new PDO('sqlite:' . $tmp . '/test.sqlite');
$db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$ago = static fn (string $code, int $seconds) => $db->prepare('UPDATE rooms SET updated_at = ? WHERE code = ?')->execute([time() - $seconds, $code]);
$setStatus = static fn (string $code, string $status) => $db->prepare('UPDATE rooms SET status = ? WHERE code = ?')->execute([$status, $code]);
$statusOf = static function (string $code) use ($db): ?string {
    $s = $db->prepare('SELECT status FROM rooms WHERE code = ?');
    $s->execute([$code]);
    return $s->fetchColumn() ?: null;
};
$listed = static fn (string $code, string $token) => in_array($code, array_column($t->call('GET', 'rooms', null, $token)['rooms'], 'code'), true);
$open = static fn (string $token) => $t->call('POST', 'rooms', ['gameId' => 'dreigewinnt'], $token)['room']['code'];
$duo = static function () use ($t, $open, $kidToken, $kidBToken): string {
    $c = $open($kidToken);
    $t->call('POST', "rooms/{$c}/join", null, $kidBToken);
    $t->call('POST', "rooms/{$c}/start", null, $kidToken);
    return $c;
};

// Wartend
$w = $open($kidToken);
$t->expect('frischer Warteraum für andere sichtbar', $listed($w, $kidBToken));
$ago($w, J::WAITING_VISIBLE_SECONDS + 60);
$t->expect('ruhiger Warteraum nicht mehr für andere', !$listed($w, $kidBToken));
$t->expect('… aber für den Gastgeber noch da', $listed($w, $kidToken));
$ago($w, J::WAITING_IDLE_SECONDS + 60);
$t->expect('Warteraum nach 2 h ohne Aktivität weg', !$listed($w, $kidToken) && $statusOf($w) === 'closed');

// Laufend: über Nacht ok, nach 36 h zu
$p = $duo();
$ago($p, 20 * 3600);
$t->expect('Partie über Nacht bleibt für beide', $listed($p, $kidToken) && $listed($p, $kidBToken));
$app->housekeeping();
$t->expect('… und wird von der Haushaltsrunde nicht gelöscht', $statusOf($p) === 'playing');
$ago($p, J::PLAYING_IDLE_SECONDS + 60);
$t->expect('Partie ohne Zug seit 36 h beendet', !$listed($p, $kidToken) && $statusOf($p) === 'closed');
$t->expect('geschlossener Raum zeigt "beendet"', $t->call('GET', "rooms/{$p}", null, $kidBToken)['room']['status'] === 'closed');

// Beendet: nie in der Lobby, nach 30 min zu
$f = $duo();
$setStatus($f, 'finished');
$t->expect('beendete Partie nicht in der Lobby', !$listed($f, $kidToken) && !$listed($f, $kidBToken));
$t->expect('… "Nochmal" geht aber noch', $t->call('POST', "rooms/{$f}/start", null, $kidToken)['room']['status'] === 'playing');
$setStatus($f, 'finished');
$ago($f, J::FINISHED_IDLE_SECONDS + 60);
$t->call('GET', 'rooms', null, $kidToken);
$t->expect('liegengelassenes Ergebnis nach 30 min zu', $statusOf($f) === 'closed');

$f2 = $duo();
$setStatus($f2, 'finished');
$t->call('POST', "rooms/{$f2}/leave", null, $kidBToken);
$t->expect('Gast verlässt Ergebnis → Raum zu', $statusOf($f2) === 'closed');

$f3 = $duo();
$setStatus($f3, 'finished');
$n = $open($kidToken);
$t->expect('neuer Raum schließt eigenes altes Ergebnis', $statusOf($f3) === 'closed' && $statusOf($n) === 'waiting');

// Verlassen
$t->call('POST', "rooms/{$n}/join", null, $kidBToken);
$t->call('POST', "rooms/{$n}/leave", null, $kidBToken);
$room = $t->call('GET', "rooms/{$n}", null, $kidToken)['room'];
$t->expect('Gast verlässt Warteraum: nur er ist raus', $room['status'] === 'waiting' && $room['playerIds'] === [$kidA]);
$t->call('POST', "rooms/{$n}/leave", null, $kidToken);
$t->expect('Gastgeber verlässt: Raum zu + aus der Lobby', $statusOf($n) === 'closed' && !$listed($n, $kidToken));

$q = $duo();
$t->call('POST', "rooms/{$q}/leave", null, $kidBToken);
$t->expect('Verlassen einer laufenden Partie: bei keinem mehr gelistet', !$listed($q, $kidToken) && !$listed($q, $kidBToken));

$gone = $duo();
$db->prepare('DELETE FROM room_players WHERE room_code = ? AND user_id = ?')->execute([$gone, $kidB]);
$t->call('GET', 'rooms', null, $kidToken);
$t->expect('Partie ohne Partner wird geschlossen', $statusOf($gone) === 'closed');

// Bestandsräume (wie auf dem Live-Server): viele alte Räume werden beim nächsten Laden aufgeräumt
$ins = $db->prepare("INSERT INTO rooms (code, game_id, host_id, status, options, created_at, updated_at) VALUES (?, 'dreigewinnt', ?, ?, '{}', ?, ?)");
$seat = $db->prepare('INSERT INTO room_players (room_code, user_id, seat) VALUES (?, ?, ?)');
$old = [];
foreach (['waiting' => 3 * 3600, 'playing' => 3 * 86400, 'finished' => 7200] as $status => $age) {
    for ($i = 0; $i < 5; $i++) {
        $code = sprintf('%04d', count($old));
        $ins->execute([$code, $kidA, $status, time() - $age, time() - $age]);
        $seat->execute([$code, $kidA, 0]);
        $seat->execute([$code, $kidB, 1]);
        $old[] = $code;
    }
}
$mine = array_column($t->call('GET', 'rooms', null, $kidToken)['rooms'], 'code');
$t->expect('alte Bestandsräume verschwinden aus der Lobby', array_intersect($old, $mine) === []);
$t->expect('… und sind geschlossen', count(array_filter($old, fn ($c) => $statusOf($c) === 'closed')) === 15);
$ago($old[0], J::CLOSED_KEEP_SECONDS + 60);
$app->housekeeping();
$t->expect('geschlossene Räume nach 1 Tag gelöscht', $statusOf($old[0]) === null && $statusOf($old[1]) === 'closed');

// Lobby nur für ein Spiel
$w2 = $open($kidBToken);
$res = $app->handle(new Request('GET', 'rooms', [], ['game' => 'vierinareihe'], $kidToken));
$t->expect('Lobby-Filter je Spiel', !in_array($w2, array_column(json_decode(json_encode($res->data), true)['rooms'], 'code'), true));

// Verwaltung
$t->expectError('Kind sieht keine Raum-Verwaltung', 403, fn () => $t->call('GET', 'admin/rooms', null, $kidToken));
$adm = $t->call('GET', 'admin/rooms', null, $omaToken)['rooms'];
$t->expect('Verwaltung listet offene Räume', in_array($w2, array_column($adm, 'code'), true) && !in_array($n, array_column($adm, 'code'), true));
$t->call('POST', "admin/rooms/{$w2}/close", null, $omaToken);
$t->expect('Verwaltung schließt Raum', $statusOf($w2) === 'closed');
unset($db, $ago, $setStatus, $statusOf, $listed, $ins, $seat);
