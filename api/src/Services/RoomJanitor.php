<?php

declare(strict_types=1);

namespace Spiele\Services;

use Spiele\Repositories\RoomRepository;

/**
 * Räumt Online-Räume von selbst auf – ohne Cron: läuft "lazy" bei jedem Laden der Raumliste
 * (Lobby) und bei der gelegentlichen Haushaltsrunde. Greift damit auch auf alte Bestandsräume.
 *
 * Die Zeiten sind bewusst kindgerecht großzügig: eine Partie darf über Nacht liegen bleiben.
 */
final class RoomJanitor
{
    /** Wartender Raum, in dem seit 2 Stunden nichts passiert (niemand kommt dazu) → schließen. */
    public const WAITING_IDLE_SECONDS = 2 * 3600;

    /** Fremde wartende Räume erscheinen in der Lobby nur, wenn sie in der letzten halben Stunde aktiv waren. */
    public const WAITING_VISIBLE_SECONDS = 1800;

    /** Laufende Partie ohne einen einzigen Zug seit 36 Stunden → beenden (eine Nacht + ein Tag Pause ist ok). */
    public const PLAYING_IDLE_SECONDS = 36 * 3600;

    /** Beendete Partie: 30 Minuten Zeit für "Nochmal", danach schließen. Beendete Räume stehen nie in der Lobby. */
    public const FINISHED_IDLE_SECONDS = 1800;

    /** Geschlossene Räume bleiben einen Tag (Geräte sehen "Das Spiel wurde beendet"), dann weg. */
    public const CLOSED_KEEP_SECONDS = 86400;

    /** Sicherheitsnetz: jeder Raum, der 14 Tage unberührt ist, wird gelöscht – egal welcher Status. */
    public const ANY_KEEP_SECONDS = 14 * 86400;

    public function __construct(private readonly RoomRepository $rooms)
    {
    }

    /** Hängende Räume schließen. Liest zuerst (billig) und schreibt nur, wenn es wirklich etwas gibt. */
    public function sweep(?int $now = null): int
    {
        $now ??= time();
        $stale = $this->rooms->staleCodes(
            $now - self::WAITING_IDLE_SECONDS,
            $now - self::PLAYING_IDLE_SECONDS,
            $now - self::FINISHED_IDLE_SECONDS,
        );
        if ($stale !== []) {
            $this->rooms->closeMany($stale);
        }
        return count($stale);
    }

    /** Geschlossene und uralte Räume endgültig löschen (Haushaltsrunde). */
    public function purge(?int $now = null): void
    {
        $now ??= time();
        $this->sweep($now);
        $this->rooms->purgeClosed($now - self::CLOSED_KEEP_SECONDS, $now - self::ANY_KEEP_SECONDS);
    }
}
