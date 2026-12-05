<?php

declare(strict_types=1);

// Front-Controller der API: alle Anfragen unter …/api/ landen hier (siehe .htaccess).
ini_set('display_errors', '0');

$config = require __DIR__ . '/bootstrap.php';
(new Spiele\Core\App($config))->run();
