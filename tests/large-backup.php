<?php
declare(strict_types=1);
require __DIR__.'/../spiel/private/backup.php';
$tables=[];foreach(backupColumns() as $name=>$columns)$tables[$name]=[];
$tables['users'][]=['id'=>1,'name'=>'Testadmin','password'=>password_hash('Kein-Echtkonto-Testpasswort',PASSWORD_DEFAULT),'role'=>'admin','disabled'=>0,'revision'=>1];
foreach(catalog()['nodes'] as $node)$tables['content'][]=['kind'=>'research','id'=>$node['id'],'version'=>'0.2','definition'=>json_encode($node)];
foreach(effects()['effects'] as $effect)$tables['content'][]=['kind'=>'effect','id'=>$effect['id'],'version'=>'0.1','definition'=>json_encode($effect)];
$s=createGame(2027);$state=json_encode($s);for($id=1;$id<=6;$id++)$tables['games'][]=['id'=>$id,'owner'=>1,'version'=>0,'state'=>$state,'archived'=>0];
$payload=json_encode(['schema'=>1,'ruleVersion'=>12,'created'=>gmdate('c'),'tables'=>$tables],JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
$bytes=json_encode(['format'=>'epochalon-backup','version'=>1,'sha256'=>hash('sha256',$payload),'payload'=>$payload],JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
if(strlen($bytes)<=20*1024*1024||strlen($bytes)>64*1024*1024)throw new RuntimeException('Szenariogrösse unpassend.');
$parsed=parseBackup($bytes);if(count($parsed['games'])!==6||$parsed['games'][5]['state']!==$state)throw new RuntimeException('Grosse Sicherung verändert.');
try{parseBackup(str_repeat('x',64*1024*1024+1));throw new LogicException('Übergrösse akzeptiert.');}catch(RuntimeException $e){}
echo 'Grosse Sicherung mit '.strlen($bytes)." Bytes (sechs Zylinderwelten) validiert; 64-MiB-Grenze geprüft.\n";
