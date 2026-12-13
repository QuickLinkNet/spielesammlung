// Sticker-Katalog: eine Seite pro Spiel + eine Glitzer-Seite für Level-Ups. Rein, ohne Imports (Node-Tests).

export type Rarity = 'normal' | 'selten' | 'glitzer'

export interface Sticker {
  id: string
  emoji: string
  name: string
  rarity: Rarity
}

export interface AlbumPage {
  id: string
  title: string
  icon: string
  /** Spiel, dessen Runden diese Seite füllen (Glitzer: alle Level-Ups) */
  gameId: string | null
  stickers: Sticker[]
}

type Row = [slug: string, emoji: string, name: string]

function page(id: string, title: string, icon: string, gameId: string | null, normal: Row[], rare: Row[], rarity: Rarity = 'selten'): AlbumPage {
  const make = (r: Rarity) => ([slug, emoji, name]: Row): Sticker => ({ id: `${id}-${slug}`, emoji, name, rarity: r })
  return { id, title, icon, gameId, stickers: [...normal.map(make('normal')), ...rare.map(make(rarity))] }
}

export const PAGES: AlbumPage[] = [
  page('rakete', 'Weltall', '🚀', 'rechnen', [
    ['mond', '🌙', 'Mond'], ['stern', '⭐', 'Stern'], ['planet', '🪐', 'Planet'], ['komet', '☄️', 'Komet'],
    ['ufo', '🛸', 'Ufo'], ['alien', '👽', 'Alien'], ['erde', '🌍', 'Erde'], ['satellit', '🛰️', 'Satellit'], ['fernrohr', '🔭', 'Fernrohr'],
  ], [['astronautin', '👩‍🚀', 'Astronautin'], ['milchstrasse', '🌌', 'Milchstraße'], ['rakete', '🚀', 'Rakete']]),
  page('zoo', 'Zoo', '🦁', 'buchstaben', [
    ['panda', '🐼', 'Panda'], ['giraffe', '🦒', 'Giraffe'], ['elefant', '🐘', 'Elefant'], ['zebra', '🦓', 'Zebra'],
    ['affe', '🐒', 'Affe'], ['nilpferd', '🦛', 'Nilpferd'], ['krokodil', '🐊', 'Krokodil'], ['papagei', '🦜', 'Papagei'], ['pinguin', '🐧', 'Pinguin'],
  ], [['einhorn', '🦄', 'Einhorn'], ['drache', '🐉', 'Drache'], ['dino', '🦖', 'Dino']]),
  page('schatz', 'Schatzkiste', '💎', 'muster', [
    ['diamant', '💎', 'Diamant'], ['kugel', '🔮', 'Zauberkugel'], ['muschel', '🐚', 'Muschel'], ['muenze', '🪙', 'Goldmünze'],
    ['schluessel', '🗝️', 'Schlüssel'], ['kompass', '🧭', 'Kompass'], ['schleife', '🎀', 'Schleife'], ['puzzle', '🧩', 'Puzzle'], ['regenbogen', '🌈', 'Regenbogen'],
  ], [['pokal', '🏆', 'Pokal'], ['karte', '🗺️', 'Schatzkarte'], ['pfau', '🦚', 'Pfau']]),
  page('meer', 'Meer', '🌊', 'memory', [
    ['fisch', '🐠', 'Fisch'], ['krake', '🐙', 'Krake'], ['krebs', '🦀', 'Krebs'], ['schildkroete', '🐢', 'Schildkröte'],
    ['delfin', '🐬', 'Delfin'], ['robbe', '🦭', 'Robbe'], ['kugelfisch', '🐡', 'Kugelfisch'], ['tintenfisch', '🦑', 'Tintenfisch'], ['anker', '⚓', 'Anker'],
  ], [['wal', '🐳', 'Wal'], ['hai', '🦈', 'Hai'], ['meerjungfrau', '🧜‍♀️', 'Meerjungfrau']]),
  page('hof', 'Bauernhof', '🐮', 'dreigewinnt', [
    ['kuh', '🐮', 'Kuh'], ['schwein', '🐷', 'Schwein'], ['schaf', '🐑', 'Schaf'], ['huhn', '🐔', 'Huhn'],
    ['pferd', '🐴', 'Pferd'], ['ziege', '🐐', 'Ziege'], ['ente', '🦆', 'Ente'], ['traktor', '🚜', 'Traktor'], ['katze', '🐱', 'Katze'],
  ], [['hahn', '🐓', 'Hahn'], ['kueken', '🐣', 'Küken'], ['hase', '🐰', 'Hase']]),
  page('suess', 'Naschwerk', '🍭', 'vierreihe', [
    ['lolli', '🍭', 'Lolli'], ['bonbon', '🍬', 'Bonbon'], ['keks', '🍪', 'Keks'], ['donut', '🍩', 'Donut'],
    ['eis', '🍦', 'Eis'], ['muffin', '🧁', 'Muffin'], ['schoko', '🍫', 'Schokolade'], ['brezel', '🥨', 'Brezel'], ['erdbeere', '🍓', 'Erdbeere'],
  ], [['torte', '🎂', 'Torte'], ['popcorn', '🍿', 'Popcorn'], ['waffel', '🧇', 'Waffel']]),
  page('spielzeug', 'Spielzeug', '🧸', 'wuerfel', [
    ['teddy', '🧸', 'Teddy'], ['ball', '⚽', 'Ball'], ['drachen', '🪁', 'Drachen'], ['kreisel', '🪀', 'Jo-Jo'],
    ['auto', '🚗', 'Auto'], ['puppe', '🪆', 'Matroschka'], ['ballon', '🎈', 'Ballon'], ['trommel', '🥁', 'Trommel'], ['bausteine', '🧱', 'Bausteine'],
  ], [['roboter', '🤖', 'Roboter'], ['zug', '🚂', 'Eisenbahn'], ['zauberhut', '🎩', 'Zauberhut']]),
  page('piraten', 'Piraten', '🏴‍☠️', 'schatzsuche', [
    ['flagge', '🏴‍☠️', 'Piratenflagge'], ['schiff', '⛵', 'Segelschiff'], ['insel', '🏝️', 'Insel'], ['papagei', '🦜', 'Papagei'],
    ['fernglas', '🔭', 'Fernglas'], ['kanone', '💣', 'Kanonenkugel'], ['schwert', '🗡️', 'Säbel'], ['truhe', '🧰', 'Truhe'], ['flaschenpost', '🍾', 'Flaschenpost'],
  ], [['krake', '🦑', 'Riesenkrake'], ['geist', '👻', 'Geisterschiff'], ['gold', '💰', 'Goldschatz']]),
  page('wirbel', 'Wirbelwesen', '🌀', 'wirbelwesen', [
    ['flamme', '🔥', 'Flamme'], ['blatt', '🍃', 'Blatt'], ['tropfen', '💧', 'Tropfen'], ['kugel', '🔮', 'Wirbelkugel'],
    ['schild', '🛡️', 'Schild'], ['blitz', '⚡', 'Blitz'], ['wirbel', '🌀', 'Wirbel'], ['funke', '✨', 'Funke'], ['arena', '🏟️', 'Arena'],
  ], [['pokal', '🏆', 'Arena-Pokal'], ['drache', '🐲', 'Wirbeldrache'], ['komet', '☄️', 'Feuerkomet']]),
  // Wunderinsel: jedes Tier, das einzieht, klebt sich ins Album.
  page('insel', 'Wunderinsel', '🏝️', 'insel', [
    ['hase', '🐰', 'Hase'], ['biene', '🐝', 'Biene'], ['ente', '🦆', 'Ente'], ['katze', '🐱', 'Katze'],
    ['eichhoernchen', '🐿️', 'Eichhörnchen'], ['igel', '🦔', 'Igel'], ['frosch', '🐸', 'Frosch'], ['schildkroete', '🐢', 'Schildkröte'],
    ['eule', '🦉', 'Eule'], ['hund', '🐶', 'Hund'], ['marienkaefer', '🐞', 'Marienkäfer'], ['schmetterling', '🦋', 'Schmetterling'],
    ['krabbe', '🦀', 'Krabbe'],
  ], [['fisch', '🐟', 'Fisch'], ['baer', '🐻', 'Bär'], ['einhorn', '🦄', 'Einhorn']]),
  page('winter', 'Winter', '⛄', 'schneemann', [
    ['schneemann', '⛄', 'Schneemann'], ['flocke', '❄️', 'Schneeflocke'], ['handschuh', '🧤', 'Handschuhe'], ['schal', '🧣', 'Schal'],
    ['schlitten', '🛷', 'Schlitten'], ['eiswuerfel', '🧊', 'Eiswürfel'], ['ski', '🎿', 'Ski'], ['berg', '🏔️', 'Schneeberg'], ['kakao', '☕', 'Kakao'],
  ], [['eisbaer', '🐻‍❄️', 'Eisbär'], ['rentier', '🦌', 'Rentier'], ['tannenbaum', '🎄', 'Tannenbaum']]),
  page('zeit', 'Tag & Nacht', '🕰️', 'uhr', [
    ['sonnenaufgang', '🌅', 'Sonnenaufgang'], ['sonne', '☀️', 'Sonne'], ['wecker', '⏰', 'Wecker'], ['sanduhr', '⌛', 'Sanduhr'],
    ['stoppuhr', '⏱️', 'Stoppuhr'], ['abendrot', '🌇', 'Abendrot'], ['mondsichel', '🌙', 'Mondsichel'], ['sternschnuppe', '🌠', 'Sternschnuppe'], ['bett', '🛏️', 'Bett'],
  ], [['standuhr', '🕰️', 'Standuhr'], ['nachteule', '🦉', 'Nachteule'], ['kuckuck', '🐦', 'Kuckuck']]),
  page('fussball', 'Fußballplatz', '⚽', 'torschuss', [
    ['ball', '⚽', 'Ball'], ['tor', '🥅', 'Tor'], ['schuh', '👟', 'Fußballschuh'], ['pfeife', '📣', 'Anfeuern'],
    ['handschuh', '🧤', 'Torwart-Handschuhe'], ['trikot', '👕', 'Trikot'], ['flagge', '🚩', 'Eckfahne'], ['jubel', '🙌', 'Jubel'], ['igel', '🦔', 'Igel-Torwart'],
  ], [['pokal', '🏆', 'Pokal'], ['medaille', '🥇', 'Goldmedaille'], ['stadion', '🏟️', 'Stadion']]),
  page('kakao', 'Kakao-Küche', '🫕', 'kakao', [
    ['tasse', '☕', 'Tasse'], ['keks', '🍪', 'Keks'], ['marshmallow', '🍡', 'Marshmallows'], ['loeffel', '🥄', 'Löffel'],
    ['kanne', '🫖', 'Kanne'], ['sahne', '🍦', 'Sahnehaube'], ['erdbeere', '🍓', 'Erdbeere'], ['honig', '🍯', 'Honig'], ['kuchen', '🧁', 'Muffin'],
  ], [['kater', '🐈‍⬛', 'Kleckskater'], ['kessel', '🫕', 'Zauberkessel'], ['torte', '🎂', 'Schokotorte']]),
  page('glitzer', 'Glitzer', '✨', null, [], [
    ['krone', '👑', 'Krone'], ['stern', '🌟', 'Glitzerstern'], ['schloss', '🏰', 'Schloss'], ['karussell', '🎠', 'Karussell'],
    ['schmetterling', '🦋', 'Schmetterling'], ['feuerwerk', '🎆', 'Feuerwerk'], ['fee', '🧚', 'Fee'], ['kleeblatt', '🍀', 'Kleeblatt'],
  ], 'glitzer'),
]

/**
 * Übungswiese (Wirbelwesen): für alle 8 Lektionen, klebt auf der Wirbelwesen-Seite.
 * Glitzer-Seltenheit auf einer Spiel-Seite – kommt so nie aus einer normalen Runde (die zieht nur normal/selten der Seite).
 */
export const PRACTICE_STICKER: Sticker = { id: 'wirbel-meister', emoji: '🎓', name: 'Übungs-Meister', rarity: 'glitzer' }
PAGES.find((p) => p.id === 'wirbel')?.stickers.push(PRACTICE_STICKER)

export const ALL_STICKERS: Sticker[] = PAGES.flatMap((p) => p.stickers)

export function findSticker(id: string): Sticker | undefined {
  return ALL_STICKERS.find((s) => s.id === id)
}

export function pageForGame(gameId: string): AlbumPage | undefined {
  return PAGES.find((p) => p.gameId === gameId)
}
