<?php
declare(strict_types=1);
// Bestehende gezielte Regelszenarien behalten ihre feste, begrenzte 32×20-Testkarte.
// Neue Standardwelt und Zylindertopologie werden separat in cylinder.php geprüft.
function smallGame(int $seed,string $difficulty='normal',array $unused=[]):array {
    return createGame($seed,$difficulty,['w'=>32,'h'=>20,'wrapX'=>false]);
}
