<?php
$gameDirectory=$argv[1]??dirname(__DIR__).'/spiel';
require $gameDirectory.'/private/preflight.php';
try{echo json_encode(verifyPackage(),JSON_THROW_ON_ERROR)."\n";}catch(Throwable $e){echo $e->getMessage()."\n";exit(1);}
