<?php
declare(strict_types=1);
// Nur lesen; keine Zugangsdaten oder Servernamen ausgeben.
$c=require dirname(__DIR__).'/spiel/private/config.php';
try{$db=new PDO('mysql:host='.$c['host'].';port='.(int)$c['port'].';dbname='.$c['database'].';charset=utf8mb4',$c['username'],$c['password'],[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);echo 'DB-Verbindung erfolgreich. Version: '.$db->query('SELECT VERSION()')->fetchColumn()."\n";echo 'Vorhandene Tabellen: '.count($db->query('SHOW TABLES')->fetchAll())."\n";}catch(Throwable $e){echo "DB-Verbindung fehlgeschlagen. Keine Zugangsdaten protokolliert.\n";exit(1);}
