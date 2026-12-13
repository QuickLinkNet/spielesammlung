<?php

declare(strict_types=1);

// Schneller Rundum-Test der API ohne Webserver und ohne PHPUnit:
//   php api/tests/run.php
// Nutzt eine frische Temp-Datenbank – echte Daten werden nie angefasst.

use Spiele\Core\App;
use Spiele\Core\Request;

$config = require __DIR__ . '/../bootstrap.php';
require __DIR__ . '/TestKit.php';

$tmp = sys_get_temp_dir() . '/spiele-test-' . bin2hex(random_bytes(4));
mkdir($tmp);
file_put_contents($tmp . '/accounts.json', json_encode(['accounts' => [
    ['name' => 'Mama', 'role' => 'admin', 'pin' => '1111', 'avatar' => '👩', 'color' => '#9b6bff'],
    ['name' => 'Kind A', 'role' => 'kind', 'pin' => '2222', 'age' => 7],
    ['name' => 'Kind B', 'role' => 'kind', 'pin' => '3333', 'age' => 5],
]]));

$app = new App($config->with([
    'db_path' => $tmp . '/test.sqlite',
    'log_dir' => $tmp . '/logs',
    'accounts_file' => $tmp . '/accounts.json',
]));
$t = new TestKit($app);

$t->section('SQLite-3.7-Kompatibilität');
$t->sqlCompat([__DIR__ . '/../src', __DIR__ . '/../database/migrations']);

$t->section('Installation + öffentliche Daten');
$t->expect('status ready', $t->call('GET', 'status')['ready'] === true);
$accounts = $t->call('GET', 'accounts')['accounts'];
$t->expect('3 Konten angelegt', count($accounts) === 3);
$t->expect('keine PIN-Daten öffentlich', !str_contains(json_encode($accounts), 'pin'));
[$mama, $kidA, $kidB] = array_column($accounts, 'id');

$t->section('Anmeldung + Sperren');
$t->expectError('falsche PIN', 401, fn () => $t->call('POST', 'auth/login', ['userId' => $kidB, 'pin' => '0000']));
$t->expectError('PIN-Format', 422, fn () => $t->call('POST', 'auth/login', ['userId' => $kidB, 'pin' => '12']));
for ($i = 0; $i < 4; $i++) {
    $t->raw('POST', 'auth/login', ['userId' => $kidB, 'pin' => '0000']);
}
$t->expectError('nach 5 Fehlern gesperrt', 429, fn () => $t->call('POST', 'auth/login', ['userId' => $kidB, 'pin' => '3333']));
$mamaToken = $t->call('POST', 'auth/login', ['userId' => $mama, 'pin' => '1111'])['token'];
$kidToken = $t->call('POST', 'auth/login', ['userId' => $kidA, 'pin' => '2222'])['token'];
$t->expect('auth/me', $t->call('GET', 'auth/me', null, $kidToken)['user']['name'] === 'Kind A');
$t->expectError('ohne Token', 401, fn () => $t->call('GET', 'auth/me'));
$t->expectError('kaputtes Token', 401, fn () => $t->call('GET', 'auth/me', null, 'abc'));

$t->section('Verwaltung: Rechte + Regeln');
$t->expectError('Kind darf nicht verwalten', 403, fn () => $t->call('GET', 'admin/accounts', null, $kidToken));
$list = $t->call('GET', 'admin/accounts', null, $mamaToken)['accounts'];
$t->expect('Sperre sichtbar', $list[2]['locked'] === true);
$t->call('PUT', "admin/accounts/{$kidB}/pin", ['pin' => '4444'], $mamaToken);
$t->expect('neue PIN hebt Sperre auf', $t->call('POST', 'auth/login', ['userId' => $kidB, 'pin' => '4444'])['token'] !== '');
$new = $t->call('POST', 'admin/accounts', ['name' => 'Oma', 'role' => 'kind', 'pin' => '5555', 'avatar' => '👵'], $mamaToken)['account'];
$t->expect('Konto angelegt', $new['name'] === 'Oma');
$t->expectError('Name doppelt', 422, fn () => $t->call('POST', 'admin/accounts', ['name' => 'oma', 'pin' => '5555'], $mamaToken));
$t->expectError('PIN fehlt', 422, fn () => $t->call('POST', 'admin/accounts', ['name' => 'Opa'], $mamaToken));
$t->expectError('Name leer', 422, fn () => $t->call('PUT', "admin/accounts/{$new['id']}", ['name' => ' '], $mamaToken));
$t->expectError('sich selbst degradieren', 422, fn () => $t->call('PUT', "admin/accounts/{$mama}", ['name' => 'Mama', 'role' => 'kind'], $mamaToken));
$t->expectError('sich selbst löschen', 422, fn () => $t->call('DELETE', "admin/accounts/{$mama}", null, $mamaToken));
$t->call('PUT', "admin/accounts/{$new['id']}", ['name' => 'Oma', 'role' => 'admin'], $mamaToken);
$omaToken = $t->call('POST', 'auth/login', ['userId' => $new['id'], 'pin' => '5555'])['token'];
$t->call('PUT', "admin/accounts/{$new['id']}/pin", ['pin' => '6666'], $mamaToken);
$t->expectError('neue PIN meldet andere Geräte ab', 401, fn () => $t->call('GET', 'auth/me', null, $omaToken));
$omaToken = $t->call('POST', 'auth/login', ['userId' => $new['id'], 'pin' => '6666'])['token'];
$t->call('DELETE', "admin/accounts/{$mama}", null, $omaToken);
$t->expectError('gelöschtes Konto ist abgemeldet', 401, fn () => $t->call('GET', 'auth/me', null, $mamaToken));
$t->expectError('letztes Eltern-Konto bleibt', 422, fn () => $t->call('PUT', "admin/accounts/{$new['id']}", ['name' => 'Oma', 'role' => 'kind'], $omaToken));
$t->expectError('unbekanntes Konto', 404, fn () => $t->call('PUT', 'admin/accounts/999/pin', ['pin' => '1234'], $omaToken));

$t->section('Ergebnisse + Einstellungen');
$t->call('POST', 'results', ['gameId' => 'memory', 'results' => [['userId' => $kidA, 'score' => 6, 'won' => true]], 'effort' => 9], $kidToken);
$stats = $t->call('GET', 'stats')['stats'];
$t->expect('Rekord gespeichert', $stats[(string) $kidA]['memory']['bestEffort'] === 9);
$t->expectError('doppelte Spieler', 422, fn () => $t->call('POST', 'results', ['gameId' => 'memory', 'results' => [['userId' => $kidA], ['userId' => $kidA]]], $kidToken));
$t->expectError('kaputte gameId', 422, fn () => $t->call('POST', 'results', ['gameId' => '../x', 'results' => [['userId' => $kidA]]], $kidToken));
$t->expectError('Kind darf Spiele nicht ausblenden', 403, fn () => $t->call('PUT', 'admin/settings', ['disabledGames' => ['memory']], $kidToken));
$t->call('PUT', 'admin/settings', ['disabledGames' => ['rechnen', '<b>']], $omaToken);
$t->expect('Einstellungen bereinigt', $t->call('GET', 'settings', null, $kidToken)['disabledGames'] === ['rechnen']);

$t->section('Stufe wächst mit');
$t->call('PUT', 'levels/rechnen', ['levels' => [(string) $kidA => 'plusminus20', (string) $kidB => 'plus10']], $kidToken);
$t->call('PUT', 'levels/rechnen', ['levels' => [(string) $kidA => 'mal']], $kidToken);
$lv = $t->call('GET', 'levels', null, $kidToken)['levels'];
$t->expect('Stufen gespeichert + überschrieben', $lv[(string) $kidA]['rechnen'] === 'mal' && $lv[(string) $kidB]['rechnen'] === 'plus10');
$t->expectError('Stufen nur angemeldet', 401, fn () => $t->call('GET', 'levels'));
$t->expectError('kaputte Stufe', 422, fn () => $t->call('PUT', 'levels/rechnen', ['levels' => [(string) $kidA => '<b>']], $kidToken));
$t->expectError('unbekanntes Kind', 404, fn () => $t->call('PUT', 'levels/rechnen', ['levels' => ['999' => 'mal']], $kidToken));

$t->section('Sticker-Album');
$t->call('POST', 'stickers', ['gifts' => [(string) $kidA => ['rakete-mond', 'glitzer-krone'], (string) $kidB => ['zoo-panda']]], $kidToken);
$t->call('POST', 'stickers', ['gifts' => [(string) $kidA => ['rakete-mond']]], $kidToken);
$st = $t->call('GET', 'stickers', null, $kidToken)['stickers'];
$t->expect('Sticker gesammelt + doppelte gezählt', $st[(string) $kidA]['rakete-mond'] === 2 && $st[(string) $kidA]['glitzer-krone'] === 1
    && $st[(string) $kidB]['zoo-panda'] === 1);
$t->expectError('Sticker nur angemeldet', 401, fn () => $t->call('GET', 'stickers'));
$t->expectError('kaputte Sticker-ID', 422, fn () => $t->call('POST', 'stickers', ['gifts' => [(string) $kidA => ['<b>']]], $kidToken));
$t->expectError('zu viele Sticker auf einmal', 422, fn () => $t->call('POST', 'stickers', ['gifts' => [(string) $kidA => ['a', 'b', 'c', 'd', 'e']]], $kidToken));
$t->expectError('Sticker für unbekanntes Kind', 404, fn () => $t->call('POST', 'stickers', ['gifts' => ['999' => ['a']]], $kidToken));

$t->section('Online-Memory');
$kidBToken = $t->call('POST', 'auth/login', ['userId' => $kidB, 'pin' => '4444'])['token'];
$t->expectError('ungültige Optionen', 422, fn () => $t->call('POST', 'rooms', ['faces' => ['a'], 'pairs' => 5], $kidToken));
$room = $t->call('POST', 'rooms', ['faces' => ['🐶', '🐱', '🦁'], 'pairs' => 3, 'deckLabel' => 'Tiere'], $kidToken)['room'];
$code = $room['code'];
$t->expectError('allein starten geht nicht', 409, fn () => $t->call('POST', "rooms/{$code}/start", null, $kidToken));
$t->call('POST', "rooms/{$code}/join", null, $kidBToken);
$t->expectError('nur Gastgeber startet', 403, fn () => $t->call('POST', "rooms/{$code}/start", null, $kidBToken));
$t->call('POST', "rooms/{$code}/start", null, $kidToken);
$t->expectError('Fremde sehen laufendes Spiel nicht', 403, fn () => $t->call('GET', "rooms/{$code}", null, $omaToken));
$t->expectError('nicht dran', 409, fn () => $t->call('POST', "rooms/{$code}/act", ['index' => 0], $kidBToken));
$final = $t->playMemory($code, [$kidA => $kidToken, $kidB => $kidBToken], $tmp . '/test.sqlite');
$t->expect('Spiel beendet', $final['status'] === 'finished');
$t->expect('Kartenbilder erst nach Aufdecken sichtbar', $room['game'] === null);
$stats = $t->call('GET', 'stats')['stats'];
$t->expect('Online-Ergebnis für beide gespeichert', ($stats[(string) $kidB]['memory']['played'] ?? 0) === 1);
$t->call('POST', "rooms/{$code}/leave", null, $kidBToken);
$t->expect('Verlassen schließt Raum', $t->call('GET', "rooms/{$code}", null, $kidToken)['room']['status'] === 'finished'
    || $t->call('GET', "rooms/{$code}", null, $kidToken)['room']['status'] === 'closed');

$t->section('Wunderinsel online');
$isle = $t->call('POST', 'rooms', ['gameId' => 'insel'], $kidToken)['room'];
$ic = $isle['code'];
$t->expect('Insel-Raum hat Lobby-Text', $isle['label'] === 'Wunderinsel');
$t->call('POST', "rooms/{$ic}/join", null, $kidBToken);
$t->call('POST', "rooms/{$ic}/start", null, $kidToken);
$g = $t->call('POST', "rooms/{$ic}/act", ['type' => 'place', 'index' => 0, 'tool' => 'moehre'], $kidBToken)['room']['game'];
$t->expect('Bauen ohne Reihenfolge, Feld gesetzt', $g['tiles'][0] === ['g' => 'gras', 'i' => 'moehre'] && $g['last']['by'] === $kidB);
$g = $t->call('POST', "rooms/{$ic}/act", ['type' => 'place', 'index' => 0, 'tool' => 'wasser'], $kidToken)['room']['game'];
$t->expect('Wasser spült das Ding weg', $g['tiles'][0] === ['g' => 'wasser', 'i' => null]);
$t->expectError('unbekanntes Werkzeug', 422, fn () => $t->call('POST', "rooms/{$ic}/act", ['index' => 1, 'tool' => 'lava'], $kidToken));
$t->expectError('Feld außerhalb', 422, fn () => $t->call('POST', "rooms/{$ic}/act", ['index' => 64, 'tool' => 'baum'], $kidToken));
$done = $t->call('POST', "rooms/{$ic}/act", ['type' => 'done'], $kidBToken)['room'];
$t->expect('Fertig beendet die Insel', $done['status'] === 'finished');
$stats = $t->call('GET', 'stats')['stats'];
$t->expect('Insel zählt für beide als gewonnen', ($stats[(string) $kidA]['insel']['won'] ?? 0) === 1 && ($stats[(string) $kidB]['insel']['won'] ?? 0) === 1);
$t->call('POST', "rooms/{$ic}/leave", null, $kidToken);

$t->section('Schneemann-Raten online');
$sr = $t->call('POST', 'rooms', ['gameId' => 'schneemann', 'level' => 'bild'], $kidToken)['room'];
$sc = $sr['code'];
$t->call('POST', "rooms/{$sc}/join", null, $kidBToken);
$t->call('POST', "rooms/{$sc}/start", null, $kidToken);
$t->expectError('Ratende denken sich kein Wort aus', 409, fn () => $t->call('POST', "rooms/{$sc}/act", ['type' => 'choose', 'word' => 'EIS', 'emoji' => '🍦'], $kidBToken));
$t->expectError('kaputtes Wort', 422, fn () => $t->call('POST', "rooms/{$sc}/act", ['type' => 'choose', 'word' => 'eis<b>', 'emoji' => '🍦'], $kidToken));
$mine = $t->call('POST', "rooms/{$sc}/act", ['type' => 'choose', 'word' => 'BÄR', 'emoji' => '🐻'], $kidToken)['room']['game'];
$t->expect('Ausdenker sieht sein Wort', $mine['word'] === 'BÄR');
$theirs = $t->call('GET', "rooms/{$sc}", null, $kidBToken)['room']['game'];
$t->expect('Ratende sehen das Wort nicht, nur Lücken (+ Bild bei "Mit Bild")', $theirs['word'] === null && $theirs['slots'] === [null, null, null] && $theirs['emoji'] === '🐻');
$t->expectError('Ausdenker rät nicht mit', 409, fn () => $t->call('POST', "rooms/{$sc}/act", ['type' => 'guess', 'letter' => 'B'], $kidToken));
$t->expectError('unbekannter Buchstabe', 422, fn () => $t->call('POST', "rooms/{$sc}/act", ['type' => 'guess', 'letter' => '1'], $kidBToken));
$t->call('POST', "rooms/{$sc}/act", ['type' => 'guess', 'letter' => 'A'], $kidBToken);
$g = $t->call('POST', "rooms/{$sc}/act", ['type' => 'guess', 'letter' => 'Ä'], $kidBToken)['room']['game'];
$t->expect('Umlaut eigener Buchstabe, falscher zählt', $g['slots'] === [null, 'Ä', null] && $g['wrong'] === 1);
$t->call('POST', "rooms/{$sc}/act", ['type' => 'guess', 'letter' => 'B'], $kidBToken);
$g = $t->call('POST', "rooms/{$sc}/act", ['type' => 'guess', 'letter' => 'R'], $kidBToken)['room']['game'];
$t->expect('Wort geschafft: Auflösung für alle, Punkt für Ratende', $g['phase'] === 'reveal' && $g['word'] === 'BÄR' && $g['scores'][(string) $kidB] === 1);
$t->call('POST', "rooms/{$sc}/leave", null, $kidToken);

$t->section('Brettspiele zu zweit online');
$tok = [$kidA => $kidToken, $kidB => $kidBToken];
$tc = $t->call('POST', 'rooms', ['gameId' => 'dreigewinnt'], $kidToken)['room']['code'];
$t->call('POST', "rooms/{$tc}/join", null, $kidBToken);
$t->expectError('Drei gewinnt: dritter Platz gibt es nicht', 409, fn () => $t->call('POST', "rooms/{$tc}/join", null, $omaToken));
$g = $t->call('POST', "rooms/{$tc}/start", null, $kidToken)['room']['game'];
$first = $g['turnId'];
$second = $first === $kidA ? $kidB : $kidA;
$t->expect('Anfang ist einer der beiden, Brett leer', in_array($first, [$kidA, $kidB], true) && $g['board'] === array_fill(0, 9, null));
$place = fn (int $who, int $i) => $t->call('POST', "rooms/{$tc}/act", ['type' => 'place', 'index' => $i], $tok[$who])['room']['game'];
$t->expectError('wer nicht dran ist, darf nicht setzen', 409, fn () => $place($second, 0));
$t->expectError('Feld außerhalb', 422, fn () => $place($first, 9));
$place($first, 0);
$t->expectError('besetztes Feld', 409, fn () => $place($second, 0));
$place($second, 3);
$place($first, 1);
$place($second, 4);
$g = $place($first, 2);
$t->expect('drei in einer Reihe gewinnt', $g['finished'] === true && $g['winnerId'] === $first && $g['line'] === [0, 1, 2] && $g['turnId'] === null);
$t->expectError('nach dem Sieg kein Zug mehr', 409, fn () => $place($second, 5));
$room = $t->call('GET', "rooms/{$tc}", null, $kidBToken)['room'];
$t->expect('Raum ist beendet', $room['status'] === 'finished');
$g = $t->call('POST', "rooms/{$tc}/start", null, $kidToken)['room']['game'];
$t->expect('Nochmal: frisches Brett', $g['moves'] === 0 && $g['finished'] === false);
$t->call('POST', "rooms/{$tc}/leave", null, $kidToken);

$cc = $t->call('POST', 'rooms', ['gameId' => 'vierreihe'], $kidToken)['room']['code'];
$t->call('POST', "rooms/{$cc}/join", null, $kidBToken);
$g = $t->call('POST', "rooms/{$cc}/start", null, $kidToken)['room']['game'];
$first = $g['turnId'];
$second = $first === $kidA ? $kidB : $kidA;
$drop = fn (int $who, mixed $col) => $t->call('POST', "rooms/{$cc}/act", ['type' => 'place', 'col' => $col], $tok[$who])['room']['game'];
$t->expectError('Spalte muss eine Zahl sein', 422, fn () => $drop($first, 'x'));
for ($k = 0; $k < 3; $k++) {
    $drop($first, 6);
    $drop($second, 6);
}
$t->expectError('volle Spalte', 409, fn () => $drop($first, 6));
for ($k = 0; $k < 3; $k++) {
    $g = $drop($first, 0);
    $t->expect("Chip fällt nach unten ({$k})", $g['last'] === (5 - $k) * 7);
    $drop($second, 1);
}
$g = $drop($first, 0);
$t->expect('vier senkrecht gewinnt', $g['finished'] === true && $g['winnerId'] === $first && $g['line'] === [14, 21, 28, 35]);
$t->call('POST', "rooms/{$cc}/leave", null, $kidToken);

$t->section('Würfel-Wettlauf + Schatzsuche online');
// Regeln direkt an der Engine – mit festem Würfel.
$dice = [];
$race = new Spiele\Games\RaceEngine(static function () use (&$dice): int { return array_shift($dice) ?? 1; });
$s = $race->start(['figures' => 2], [11, 22]);
$s['turn'] = 0;
$s['pos'] = [[2, 0], [5, 0]];
$dice = [3];
$race->act($s, 11, ['type' => 'roll'], 0.0);
$t->expect('zwei Figuren auf verschiedenen Feldern: wählen', $s['phase'] === 'choose' && $s['roll'] === 3);
$t->expectError('erst wählen, nicht nochmal würfeln', 409, fn () => $race->act($s, 11, ['type' => 'roll'], 0.0));
$t->expectError('Figur gibt es nicht', 422, fn () => $race->act($s, 11, ['type' => 'move', 'fig' => 2], 0.0));
$race->act($s, 11, ['type' => 'move', 'fig' => 0], 0.0);
$t->expect('auf fremder Figur landen wirft raus', $s['pos'] === [[5, 0], [0, 0]] && $s['last']['hits'] === [[1, 0]] && $s['turn'] === 1);
$s['pos'] = [[5, 0], [0, 0]];
$dice = [4];
$race->act($s, 22, ['type' => 'roll'], 0.0);
$t->expect('beide am Start = eine Wahl, Stern = nochmal', $s['pos'][1] === [4, 0] && $s['last']['again'] === true && $s['turn'] === 1);
$s['pos'] = [[28, 29], [4, 0]];
$s['turn'] = 0;
$dice = [6];
$race->act($s, 11, ['type' => 'roll'], 0.0);
$t->expect('alle im Ziel gewinnt (6 = Ziel, kein Nochmal)', $s['finished'] === true && $s['winner'] === 0 && $s['last']['again'] === false);

$rr = $t->call('POST', 'rooms', ['gameId' => 'wuerfel', 'figures' => 1], $kidToken)['room'];
$t->expect('Würfel-Raum: Option im Label', $rr['label'] === '1 Figur');
$omaId = $t->call('GET', 'auth/me', null, $omaToken)['user']['id'];
$tok3 = [$kidA => $kidToken, $kidB => $kidBToken, $omaId => $omaToken];
$t->call('POST', "rooms/{$rr['code']}/join", null, $kidBToken);
$t->call('POST', "rooms/{$rr['code']}/join", null, $omaToken);
$g = $t->call('POST', "rooms/{$rr['code']}/start", null, $kidToken)['room']['game'];
$t->expect('drei Spieler am Start', count($g['order']) === 3 && $g['pos'] === [[0], [0], [0]] && $g['phase'] === 'roll');
$idle = array_values(array_diff($g['order'], [$g['turnId']]))[0];
$t->expectError('wer nicht dran ist, würfelt nicht', 409, fn () => $t->call('POST', "rooms/{$rr['code']}/act", ['type' => 'roll'], $tok3[$idle]));
for ($i = 0; $i < 400 && !$g['finished']; $i++) {
    $g = $t->call('POST', "rooms/{$rr['code']}/act", ['type' => 'roll'], $tok3[$g['turnId']])['room']['game'];
}
$t->expect('Partie läuft bis ins Ziel (Server würfelt)', $g['finished'] && in_array([29], $g['pos'], true) && $g['winnerId'] !== null);
$t->call('POST', "rooms/{$rr['code']}/leave", null, $kidToken);

$hc = $t->call('POST', 'rooms', ['gameId' => 'schatzsuche'], $kidToken)['room']['code'];
$t->call('POST', "rooms/{$hc}/join", null, $kidBToken);
$t->expectError('Schatzsuche: nur zu zweit', 409, fn () => $t->call('POST', "rooms/{$hc}/join", null, $omaToken));
$t->call('POST', "rooms/{$hc}/start", null, $kidToken);
$hunt = fn (int $who, array $action) => $t->call('POST', "rooms/{$hc}/act", $action, $tok[$who])['room']['game'];
$t->expectError('zu wenige Schätze', 422, fn () => $hunt($kidA, ['type' => 'hide', 'cells' => [0, 1, 2]]));
$t->expectError('doppeltes Versteck', 422, fn () => $hunt($kidA, ['type' => 'hide', 'cells' => [0, 1, 2, 2]]));
$t->expectError('Feld außerhalb', 422, fn () => $hunt($kidA, ['type' => 'hide', 'cells' => [0, 1, 2, 25]]));
$g = $hunt($kidA, ['type' => 'hide', 'cells' => [24, 0, 6, 12]]);
$t->expect('eigene Verstecke sichtbar, sortiert', $g['mine'] === [0, 6, 12, 24] && $g['ready'] === [true, false]);
$t->expectError('suchen, bevor alle versteckt haben', 409, fn () => $hunt($kidA, ['type' => 'shoot', 'cell' => 1]));
$g = $hunt($kidB, ['type' => 'hide', 'cells' => [1, 2, 3, 4]]);
$t->expect('fremde Verstecke bleiben geheim', $g['mine'] === [1, 2, 3, 4] && $g['revealed'] === null && !str_contains(json_encode($g), '24'));
$t->expect('beide versteckt: Suche beginnt', $g['phase'] === 'hunt' && in_array($g['turnId'], [$kidA, $kidB], true));
if ($g['turnId'] === $kidB) {
    $hunt($kidB, ['type' => 'shoot', 'cell' => 20]);
}
$t->expectError('Kind B ist nicht dran', 409, fn () => $hunt($kidB, ['type' => 'shoot', 'cell' => 21]));
$g = $hunt($kidA, ['type' => 'shoot', 'cell' => 7]);
$t->expect('Detektor zählt Schätze rundherum', $g['last'] === ['player' => 0, 'cell' => 7, 'hit' => false, 'near' => 3]);
$hunt($kidB, ['type' => 'shoot', 'cell' => 22]);
$t->expectError('dasselbe Feld nochmal', 409, fn () => $hunt($kidA, ['type' => 'shoot', 'cell' => 7]));
foreach ([1, 2, 3] as $k => $cell) {
    $hunt($kidA, ['type' => 'shoot', 'cell' => $cell]);
    $hunt($kidB, ['type' => 'shoot', 'cell' => 10 + $k]);
}
$g = $hunt($kidA, ['type' => 'shoot', 'cell' => 4]);
$t->expect('alle 4 gefunden gewinnt, Verstecke aufgedeckt', $g['finished'] && $g['winnerId'] === $kidA && $g['revealed'] === [[0, 6, 12, 24], [1, 2, 3, 4]]);
$t->call('POST', "rooms/{$hc}/leave", null, $kidToken);

$t->section('Kakao-Kessel online');
// Regeln direkt an der Engine – Mischen = umdrehen, damit der Stapel vorhersagbar ist.
$kk = new Spiele\Games\KakaoEngine(static fn (array $cards): array => array_reverse($cards));
$t->expect('Kakao: Kater-Anteil ¼–⅓', count(array_keys(Spiele\Games\KakaoEngine::deck(), 'kater')) / count(Spiele\Games\KakaoEngine::deck()) >= 0.25);
$s = $kk->start([], [11, 22]);
$s['turn'] = 0;
$s['stack'] = ['kater', 'kakao', 'milch', 'milch'];
$t->expectError('Kessel ohne Karte', 409, fn () => $kk->act($s, 11, ['type' => 'bank'], 0.0));
$t->expectError('Kakao: nicht dran', 409, fn () => $kk->act($s, 22, ['type' => 'draw'], 0.0));
$kk->act($s, 11, ['type' => 'draw'], 0.0);
$kk->act($s, 11, ['type' => 'draw'], 0.0);
$t->expect('zweite Milch ist doppelt', $s['last']['kind'] === 'doppelt' && $s['bowl'] === ['milch', 'milch']);
$kk->act($s, 11, ['type' => 'bank'], 0.0);
$t->expect('ab in den Kessel: Neues bleibt, Doppelte auf die Ablage', $s['kettles'][0] === ['milch'] && $s['discard'] === ['milch', 'milch'] && $s['turn'] === 1);
$kk->act($s, 22, ['type' => 'draw'], 0.0);
$kk->act($s, 22, ['type' => 'draw'], 0.0);
$t->expect('Kleckskater: Schüssel weg, Zug vorbei', $s['last']['kind'] === 'kater' && $s['last']['lost'] === ['kakao'] && $s['bowl'] === [] && $s['turn'] === 0 && $s['kettles'][1] === []);
$kk->act($s, 11, ['type' => 'draw'], 0.0);
$t->expect('leerer Stapel: Ablage wird gemischt', $s['last']['shuffled'] === true && $s['discard'] === []);
$s['kettles'][0] = ['milch', 'zucker', 'kakao', 'vanille'];
$s['bowl'] = [];
$s['stack'] = ['nuss'];
$kk->act($s, 11, ['type' => 'draw'], 0.0);
$t->expect('fünfte Zutat gewinnt sofort', $s['finished'] && $s['winner'] === 0 && $s['last']['kind'] === 'sieg' && $s['last']['card'] === 'nuss');
$t->expectError('nach dem Sieg kein Zug', 409, fn () => $kk->act($s, 22, ['type' => 'draw'], 0.0));

$kr = $t->call('POST', 'rooms', ['gameId' => 'kakao'], $kidToken)['room'];
$t->call('POST', "rooms/{$kr['code']}/join", null, $kidBToken);
$t->call('POST', "rooms/{$kr['code']}/join", null, $omaToken);
$g = $t->call('POST', "rooms/{$kr['code']}/start", null, $kidToken)['room']['game'];
$t->expect('Kakao: drei Kessel, Stapel verdeckt', count($g['kettles']) === 3 && $g['stackCount'] === 44 && !isset($g['stack']));
for ($i = 0; $i < 600 && !$g['finished']; $i++) {
    $act = $g['bowl'] !== [] && count($g['bowl']) >= 2 ? 'bank' : 'draw';
    $g = $t->call('POST', "rooms/{$kr['code']}/act", ['type' => $act], $tok3[$g['turnId']])['room']['game'];
}
$t->expect('Kakao: Partie läuft bis zum Sieg (Server zieht)', $g['finished'] && $g['winnerId'] !== null && in_array(['milch', 'zucker', 'kakao', 'vanille', 'nuss'], $g['kettles'], true));
$t->call('POST', "rooms/{$kr['code']}/leave", null, $kidToken);

$t->section('Lern-Duell online');
$duel = new Spiele\Games\DuelEngine('rechnen');
$s = $duel->start(['goal' => 5], [11, 22]);
$duel->act($s, 11, ['type' => 'answer', 'correct' => true], 100.0);
$t->expectError('zu schnell hintereinander', 409, fn () => $duel->act($s, 11, ['type' => 'answer', 'correct' => true], 100.1));
$duel->act($s, 22, ['type' => 'answer', 'correct' => false], 100.1);
$t->expect('jeder zählt für sich (richtig/falsch)', $s['solved'] === [1, 0] && $s['mistakes'] === [0, 1]);
for ($k = 1; $k <= 4; $k++) {
    $duel->act($s, 11, ['type' => 'answer', 'correct' => true], 100.0 + $k);
}
$t->expect('wer zuerst am Ziel ist, gewinnt', $s['finished'] && $s['winner'] === 0 && $duel->results($s)[0]['won'] && $duel->results($s)[1]['score'] === 0);
$t->expectError('danach keine Antwort mehr', 409, fn () => $duel->act($s, 22, ['type' => 'answer', 'correct' => true], 200.0));

$dr = $t->call('POST', 'rooms', ['gameId' => 'buchstaben', 'goal' => 15], $kidToken)['room'];
$t->expect('Duell-Raum mit Ziel im Label', $dr['label'] === '15 Aufgaben');
$t->call('POST', "rooms/{$dr['code']}/join", null, $kidBToken);
$t->call('POST', "rooms/{$dr['code']}/join", null, $omaToken);
$g = $t->call('POST', "rooms/{$dr['code']}/start", null, $kidToken)['room']['game'];
$t->expect('drei im Duell, keiner ist "dran"', $g['solved'] === [0, 0, 0] && $g['turnId'] === null && $g['goal'] === 15);
$t->expectError('Antwort ohne richtig/falsch', 422, fn () => $t->call('POST', "rooms/{$dr['code']}/act", ['type' => 'answer'], $kidBToken));
$g = $t->call('POST', "rooms/{$dr['code']}/act", ['type' => 'answer', 'correct' => true], $kidBToken)['room']['game'];
$t->expect('Antwort zählt beim richtigen Kind', $g['solved'][array_search($kidB, $g['order'], true)] === 1 && $g['moves'] === 1);
$t->call('POST', "rooms/{$dr['code']}/leave", null, $kidToken);
$t->expect('Duell gibt es für alle 4 Lernspiele', count(array_filter(['rechnen', 'buchstaben', 'muster', 'uhr'],
    fn (string $id) => $t->call('POST', 'rooms', ['gameId' => $id], $kidBToken)['room']['label'] === '10 Aufgaben')) === 4);

$t->section('Wirbelwesen online');
$ww = new Spiele\Games\WirbelwesenEngine();
$s = $ww->start([], [11, 22]);
$s['first'] = 0;
$s['starter'] = 1;
$s['turn'] = 0;
$pick = function (int $who, string $id, string $mode = 'leicht') use (&$s, $ww): void { $ww->act($s, $who, ['type' => 'pick', 'id' => $id, 'mode' => $mode], 0.0); };
$t->expectError('Wurf erst nach dem Draft', 409, fn () => $ww->act($s, 11, ['type' => 'throw'], 0.0));
$t->expectError('B wählt nicht zuerst', 409, fn () => $pick(22, 'flammo'));
$t->expectError('unbekanntes Wesen', 422, fn () => $pick(11, 'drache'));
$pick(11, 'flammo', 'normal');
$t->expectError('vergebenes Wesen', 409, fn () => $pick(22, 'flammo'));
$pick(22, 'blubbo');
$pick(22, 'moosel');
$t->expectError('nach B2 ist A dran', 409, fn () => $pick(22, 'glimmi'));
$pick(11, 'glimmi');
$pick(11, 'pustel');
$pick(22, 'huschel');
$t->expect('Draft A1 B1 B2 A2 A3 B3, Anführer = erster Pick', $s['picks'] === [['flammo', 'glimmi', 'pustel'], ['blubbo', 'moosel', 'huschel']]
    && $s['phase'] === 'play' && $s['turn'] === 1 && $s['modes'] === ['normal', 'leicht']);
$throw = ['slot' => 0, 'power' => 1, 'angle' => -1.5, 'spin' => 0.5, 'start' => 2, 'plopp' => 1];
$snap = fn (array $score, array $left, int $turn, array $extra = []) => $extra + ['phase' => 'aim', 'turn' => $turn, 'score' => $score, 'throwsLeft' => $left];
$send = function (int $who, array $sn, array $th = []) use (&$s, $ww, $throw): void { $ww->act($s, $who, ['type' => 'throw', 'throw' => $th + $throw, 'snap' => $sn, 'sum' => 'abc123'], 0.0); };
$t->expectError('A wirft nicht zuerst', 409, fn () => $send(11, $snap([0, 0], [8, 9], 1)));
$t->expectError('Wurf ohne Endstand', 422, fn () => $ww->act($s, 22, ['type' => 'throw', 'throw' => $throw], 0.0));
$t->expectError('Stärke zu groß', 422, fn () => $send(22, $snap([0, 0], [9, 8], 0), ['power' => 3]));
$t->expectError('Güte gibt es nicht', 422, fn () => $send(22, $snap([0, 0], [9, 8], 0), ['plopp' => 3]));
$t->expectError('Wurf-Zähler muss genau um 1 sinken', 422, fn () => $send(22, $snap([0, 0], [9, 7], 0)));
$send(22, $snap([0, 1], [9, 8], 0, ['units' => [[1, 2], [3]]]));
$t->expect('Wurf + Endstand gespeichert, dann ist A dran', $s['turn'] === 0 && $s['score'] === [0, 1] && $s['last']['seat'] === 1
    && $s['last']['throw']['spin'] === 0.5 && $s['snap']['units'] === [[1, 2], [3]] && $ww->view($s)['turnId'] === 11);
$t->expectError('Punkte nur steigend', 422, fn () => $send(11, $snap([0, 0], [8, 8], 1)));
$t->expectError('3 Platten ohne Spielende', 422, fn () => $send(11, $snap([3, 1], [8, 8], 1)));
$t->expectError('Ende mit falschem Grund', 422, fn () => $send(11, $snap([1, 1], [8, 8], 1, ['phase' => 'over', 'winner' => 0, 'reason' => ['kind' => 'plates']])));
$send(11, $snap([3, 1], [8, 8], 1, ['phase' => 'over', 'winner' => 0, 'reason' => ['kind' => 'plates']]));
$t->expect('3 Platten: Sieg vom werfenden Gerät', $s['finished'] && $ww->view($s)['winnerId'] === 11 && $ww->results($s)[0]['won'] && $ww->results($s)[0]['score'] === 3);
$t->expectError('danach kein Wurf mehr', 409, fn () => $send(22, $snap([3, 1], [8, 7], 0)));

// Boccia-Finale beim Schlussgong: Kampf-Platten + gezählte Platten, Gleichstand braucht eine Regel
$gong = function (array $battles, array $counted, int $winner, ?string $tie) use ($ww, $snap, $send, &$s): void {
    $s = $ww->start([], [11, 22]);
    $s['turn'] = $s['starter'] = 0;
    $s['phase'] = 'play';
    $s['thrown'] = [8, 9];
    $s['throwsLeft'] = [1, 0];
    $send(11, $snap($battles, [0, 0], 0, ['phase' => 'over', 'winner' => $winner,
        'reason' => ['kind' => 'gong', 'battles' => $battles, 'counted' => $counted, 'tie' => $tie]]));
};
$gong([1, 0], [1, 1], 0, null);
$t->expect('Boccia-Finale 2 : 1 – Ergebnis zählt Kampf- und gezählte Platten', $s['finished'] && $ww->results($s)[0]['score'] === 2
    && $ww->results($s)[1]['score'] === 1 && $ww->results($s)[0]['won']);
$gong([0, 0], [1, 1], 1, 'start');
$t->expect('Boccia-Finale Gleichstand mit Regel', $s['finished'] && $ww->view($s)['winnerId'] === 22);
$t->expectError('Finale: Verlierer als Sieger', 422, fn () => $gong([1, 0], [1, 1], 1, null));
$t->expectError('Finale: Gleichstand ohne Regel', 422, fn () => $gong([0, 0], [1, 1], 0, null));
$s = $ww->start([], [11, 22]);
$s['turn'] = $s['starter'] = 0;
$s['phase'] = 'play';
$s['thrown'] = [8, 9];
$s['throwsLeft'] = [1, 0];
$t->expectError('Finale: Kampf-Platten passen nicht zum Stand', 422, fn () => $send(11, $snap([1, 0], [0, 0], 0, ['phase' => 'over',
    'winner' => 0, 'reason' => ['kind' => 'gong', 'battles' => [0, 0], 'counted' => [1, 0], 'tie' => null]])));
$t->expectError('Finale: mehr als 5 Platten', 422, fn () => $gong([2, 1], [2, 1], 0, null));

$s = $ww->start([], [11, 22]);
$s['turn'] = $s['starter'] = 0;
$s['phase'] = 'play';
$s['thrown'] = [9, 8];
$t->expectError('höchstens 9 Würfe je Seite', 409, fn () => $send(11, $snap([0, 0], [8, 9], 1)));

$wr = $t->call('POST', 'rooms', ['gameId' => 'wirbelwesen'], $kidToken)['room'];
$t->call('POST', "rooms/{$wr['code']}/join", null, $kidBToken);
$g = $t->call('POST', "rooms/{$wr['code']}/start", null, $kidToken)['room']['game'];
$t->expect('Wirbelwesen-Raum startet im Draft', $g['phase'] === 'draft' && $g['picks'] === [[], []] && in_array($g['turnId'], [$kidA, $kidB], true));
$g = $t->call('POST', "rooms/{$wr['code']}/act", ['type' => 'pick', 'id' => 'wellix'], $tok[$g['turnId']])['room']['game'];
$t->expect('Pick über den Raum', $g['moves'] === 1 && in_array('wellix', array_merge(...$g['picks']), true));
$t->call('POST', "rooms/{$wr['code']}/leave", null, $kidToken);

require __DIR__ . '/room-cleanup.php';

$t->section('IP-Drossel');
for ($i = 0; $i < 30; $i++) {
    $t->raw('POST', 'auth/login', ['userId' => $kidA, 'pin' => '9999'], null, '10.0.0.9');
}
$t->expectError('zu viele Versuche je IP', 429, fn () => $t->call('POST', 'auth/login', ['userId' => $kidA, 'pin' => '2222'], null, '10.0.0.9'));

$t->section('Router');
$t->expectError('unbekannter Endpunkt', 404, fn () => $t->call('GET', 'gibtsnicht'));
$t->expectError('falsche Methode', 405, fn () => $t->call('DELETE', 'status'));

unset($app, $t);
gc_collect_cycles();
exit(TestKit::finish($tmp));
