<?php
declare(strict_types=1);
require __DIR__.'/../spiel/private/engine.php';
echo json_encode(array_values(gameRules()),JSON_THROW_ON_ERROR|JSON_UNESCAPED_UNICODE);
