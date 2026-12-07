<?php

declare(strict_types=1);

namespace Spiele\Games;

use Spiele\Core\HttpException;

/**
 * Schneemann-Raten online: reihum denkt sich einer ein Wort aus (am eigenen Gerät, geheim),
 * die anderen raten gemeinsam Buchstaben, bevor der Schneemann schmilzt.
 * Die Wörter (mit Bild) wählt das Gerät aus seiner Liste; der Server prüft nur die Form.
 */
final class SnowmanEngine implements GameEngine, PersonalView
{
    public const MAX_WRONG = 7;
    private const REVEAL_SECONDS = 3.5;
    private const LEVELS = ['bild', 'kurz', 'lang'];
    private const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ';

    public function id(): string
    {
        return 'schneemann';
    }

    public function normalizeOptions(array $input): array
    {
        $level = in_array($input['level'] ?? null, self::LEVELS, true) ? $input['level'] : 'kurz';
        $labels = ['bild' => 'Mit Bild', 'kurz' => 'Ohne Bild', 'lang' => 'Lange Wörter'];
        return ['level' => $level, 'label' => $labels[$level]];
    }

    public function start(array $options, array $order): array
    {
        $order = array_values(array_map('intval', $order));
        return [
            'order' => $order,
            'level' => $options['level'] ?? 'kurz',
            // Zu zweit denkt sich jeder zweimal ein Wort aus, sonst jeder einmal.
            'rounds' => count($order) * (count($order) === 2 ? 2 : 1),
            'round' => 0,
            'phase' => 'choose',
            'word' => null,
            'emoji' => null,
            'guessed' => [],
            'scores' => array_fill_keys($order, 0),
            'revealUntil' => null,
            'lastResult' => null,
            'finished' => false,
        ];
    }

    private static function chooser(array $state): int
    {
        return $state['order'][$state['round'] % count($state['order'])];
    }

    /** @return string[] */
    private static function letters(string $word): array
    {
        return preg_split('//u', $word, -1, PREG_SPLIT_NO_EMPTY) ?: [];
    }

    private static function wrong(array $state): int
    {
        $letters = self::letters((string) $state['word']);
        return count(array_filter($state['guessed'], static fn (string $g) => !in_array($g, $letters, true)));
    }

    public function act(array &$state, int $userId, array $action, float $now): void
    {
        $this->tick($state, $now);
        if ($state['finished']) {
            throw HttpException::conflict('FINISHED', 'Das Spiel ist schon vorbei.');
        }
        $isChooser = self::chooser($state) === $userId;
        $type = $action['type'] ?? '';
        if ($type === 'choose') {
            if (!$isChooser || $state['phase'] !== 'choose') {
                throw HttpException::conflict('NOT_YOUR_TURN', 'Du denkst dir gerade kein Wort aus.');
            }
            $word = is_string($action['word'] ?? null) ? $action['word'] : '';
            $emoji = is_string($action['emoji'] ?? null) ? $action['emoji'] : '';
            if (preg_match('/^[A-ZÄÖÜ]{2,12}$/u', $word) !== 1 || mb_strlen($emoji) > 8) {
                throw HttpException::badRequest('INVALID_WORD', 'Dieses Wort geht nicht.');
            }
            $state['word'] = $word;
            $state['emoji'] = $emoji;
            $state['guessed'] = [];
            $state['phase'] = 'guess';
            return;
        }
        if ($type !== 'guess' || $isChooser || $state['phase'] !== 'guess') {
            throw HttpException::conflict('NOT_YOUR_TURN', 'Jetzt kannst du nicht raten.');
        }
        $letter = is_string($action['letter'] ?? null) ? $action['letter'] : '';
        if (mb_strlen($letter) !== 1 || mb_strpos(self::ALPHABET, $letter) === false) {
            throw HttpException::badRequest('INVALID_LETTER', 'Diesen Buchstaben gibt es nicht.');
        }
        if (in_array($letter, $state['guessed'], true)) {
            return; // zwei Kinder tippen gleichzeitig denselben Buchstaben: kein Fehler
        }
        $state['guessed'][] = $letter;
        $solved = array_diff(self::letters($state['word']), $state['guessed']) === [];
        if ($solved || self::wrong($state) >= self::MAX_WRONG) {
            foreach ($state['order'] as $id) {
                if ($solved ? $id !== self::chooser($state) : $id === self::chooser($state)) {
                    $state['scores'][$id]++;
                }
            }
            $state['lastResult'] = $solved ? 'geschafft' : 'geschmolzen';
            $state['phase'] = 'reveal';
            $state['revealUntil'] = $now + self::REVEAL_SECONDS;
        }
    }

    public function needsTick(array $state, float $now): bool
    {
        return $state['phase'] === 'reveal' && $state['revealUntil'] !== null && $now >= $state['revealUntil'];
    }

    public function tick(array &$state, float $now): bool
    {
        if (!$this->needsTick($state, $now)) {
            return false;
        }
        $state['round']++;
        $state['revealUntil'] = null;
        if ($state['round'] >= $state['rounds']) {
            $state['finished'] = true;
            $state['phase'] = 'done';
            return true;
        }
        $state['phase'] = 'choose';
        $state['word'] = null;
        $state['emoji'] = null;
        $state['guessed'] = [];
        return true;
    }

    public function isFinished(array $state): bool
    {
        return (bool) $state['finished'];
    }

    public function players(array $state): array
    {
        return $state['order'];
    }

    public function results(array $state): array
    {
        $best = max($state['scores']);
        return array_map(
            static fn (int $id) => ['userId' => $id, 'score' => (int) $state['scores'][$id], 'won' => $state['scores'][$id] === $best],
            $state['order'],
        );
    }

    /** Ohne Konto: wie ein Ratender (sieht das Wort nicht). */
    public function view(array $state): array
    {
        return $this->viewFor($state, 0);
    }

    public function viewFor(array $state, int $userId): array
    {
        $chooser = self::chooser($state);
        $open = $userId === $chooser || in_array($state['phase'], ['reveal', 'done'], true);
        $word = (string) ($state['word'] ?? '');
        return [
            'phase' => $state['phase'],
            'round' => $state['round'],
            'rounds' => $state['rounds'],
            'chooserId' => $chooser,
            'level' => $state['level'],
            'guessed' => $state['guessed'],
            'slots' => array_map(static fn (string $ch) => in_array($ch, $state['guessed'], true) ? $ch : null, self::letters($word)),
            'word' => $open && $word !== '' ? $word : null,
            'emoji' => $open || $state['level'] === 'bild' ? $state['emoji'] : null,
            'wrong' => $word !== '' ? self::wrong($state) : 0,
            'scores' => (object) $state['scores'],
            'lastResult' => $state['lastResult'],
            'finished' => $state['finished'],
        ];
    }
}
