<?php
declare(strict_types=1);
$root=dirname(__DIR__);$out=['freeBytes'=>disk_free_space($root)];$c=require $root.'/spiel/private/config.php';
try{$pdo=new PDO('mysql:host='.$c['host'].';port='.(int)$c['port'].';dbname='.$c['database'].';charset=utf8mb4',$c['username'],$c['password'],[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);$out['database']=true;$out['maxPacket']=(int)$pdo->query('SELECT @@max_allowed_packet')->fetchColumn();if(isset($argv[1])&&preg_match('/^it[a-f0-9]{8}$/D',$argv[1])){$tag=$argv[1];$out['testTables']=$pdo->query("SHOW TABLES LIKE '".$tag."_%'")->fetchAll(PDO::FETCH_COLUMN);$key=$pdo->query('SELECT install_key FROM `'.$tag.'_meta` WHERE id=1')->fetchColumn();$j=json_decode(file_get_contents($root.'/tmp/'.$tag.'/spiel/private/setup-state.json'),true);$out['ownershipMatches']=is_string($key)&&hash_equals($j['key'],$key);}}
catch(PDOException $e){$out['databaseErrorCode']=$e->getCode();$out['driverCode']=$e->errorInfo[1]??null;}
echo json_encode($out,JSON_PRETTY_PRINT)."\n";
