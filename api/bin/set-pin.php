<?php

declare(strict_types=1);

// Notfall-Werkzeug, falls eine Eltern-PIN vergessen wurde:
//   php api/bin/set-pin.php "Mama" 4711

if (PHP_SAPI !== 'cli') {
    exit(1);
}
[, $name, $pin] = array_pad($argv, 3, '');
if ($name === '' || preg_match('/^\d{4}$/', $pin) !== 1) {
    fwrite(STDERR, "Aufruf: php api/bin/set-pin.php <Name> <4-stellige PIN>\n");
    exit(1);
}

$config = require __DIR__ . '/../bootstrap.php';
$pdo = Spiele\Core\Database::connect($config->string('db_path'));
$stmt = $pdo->prepare(
    'UPDATE users SET pin_hash = ?, failed_attempts = 0, locked_until = 0, lock_level = 0 WHERE name = ? COLLATE NOCASE'
);
$stmt->execute([password_hash($pin, PASSWORD_DEFAULT), $name]);
echo $stmt->rowCount() > 0 ? "PIN für {$name} gesetzt.\n" : "Kein Konto namens {$name} gefunden.\n";
