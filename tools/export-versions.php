<?php
declare(strict_types=1);
require __DIR__.'/../spiel/private/versions.php';
$history=versionHistory();file_put_contents(__DIR__.'/../VERSIONSVERLAUF.md',versionMarkdown($history));echo count($history)." Versionen als Markdown exportiert.\n";
