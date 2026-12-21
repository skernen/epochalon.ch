<?php
declare(strict_types=1);
$root=dirname(__DIR__);$upload=realpath($argv[1]??'');if(!$upload||!is_file($upload.'/spiel/private/package-manifest.json'))throw new RuntimeException('Upload-Paket erforderlich.');
require $upload.'/spiel/private/engine.php';require $upload.'/spiel/private/turn-processing.php';
$checks=0;$failed=false;$cleanup=true;$fixture=null;$timings=[];$started=microtime(true);
function bgHttpOk(bool $ok,string $label):void{global $checks;if(!$ok)throw new RuntimeException($label);$checks++;echo "OK $label\n";}
function bgRequest(string $path,array|string|null $post=null,?string $token=null):array{
 global $url,$cookie,$timings;$h=curl_init($url.$path);$headers=[];if(is_string($post))$headers[]='Content-Type: application/json';if($token)$headers[]='X-CSRF-Token: '.$token;
 curl_setopt_array($h,[CURLOPT_RETURNTRANSFER=>true,CURLOPT_COOKIEJAR=>$cookie,CURLOPT_COOKIEFILE=>$cookie,CURLOPT_TIMEOUT=>120,CURLOPT_HTTPHEADER=>$headers]);if($post!==null){curl_setopt($h,CURLOPT_POST,true);curl_setopt($h,CURLOPT_POSTFIELDS,is_array($post)?http_build_query($post):$post);}
 $body=curl_exec($h);$code=curl_getinfo($h,CURLINFO_RESPONSE_CODE);$timings[]=round(curl_getinfo($h,CURLINFO_TOTAL_TIME)*1000,2);curl_close($h);if($body===false)throw new RuntimeException('HTTP-Anfrage fehlgeschlagen.');return [$code,$body];
}
function bgPost(array $p,?string $token=null):array{global $csrf;return bgRequest('api.php',json_encode($p),$token??$csrf);}
try{
 $out=[];exec(escapeshellarg(PHP_BINARY).' '.escapeshellarg(__DIR__.'/browser-fixture.php').' '.escapeshellarg($upload.'/spiel'),$out,$code);if($code)throw new RuntimeException('Fixture fehlgeschlagen: '.implode(' ',$out));
 $infoPath=trim(file_get_contents($root.'/tmp/browser-fixture-path.txt'));$fixture=json_decode(file_get_contents($infoPath),true);if(!preg_match('/^it[a-f0-9]{8}$/D',$fixture['tag']))throw new RuntimeException('Testzuordnung fehlt.');
 $private=dirname($infoPath);$url=dirname($fixture['url']).'/';$cookie=$private.'/bg-cookies.txt';
 [, $html]=bgRequest('index.php');preg_match('/name="csrf" value="([a-f0-9]{64})"/',$html,$m);[$code]=bgRequest('index.php',['csrf'=>$m[1]??'','login'=>'1','name'=>$fixture['name'],'password'=>$fixture['password']]);bgHttpOk($code===302,'Isolierte Testanmeldung');
 [, $html]=bgRequest('index.php');preg_match('/name="csrf" content="([a-f0-9]{64})"/',$html,$m);$csrf=$m[1]??'';
 $c=require $private.'/config.php';$pdo=new PDO('mysql:host='.$c['host'].';port='.(int)$c['port'].';dbname='.$c['database'].';charset=utf8mb4',$c['username'],$c['password'],[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::MYSQL_ATTR_COMPRESS=>true]);
 $s=createGame(2027);foreach([0,1,2] as $slot)$s=command($s,$slot,'found',['unit'=>$slot+1]);foreach($s['civs'] as &$civ)$civ['active']='F';unset($civ);hydrate($s);reveal($s);$s=json_decode(json_encode($s),true);
 $insert=function(array $s,int $owner=1)use($pdo,$c):int{$q=$pdo->prepare('INSERT INTO `'.$c['prefix'].'games` (owner,state,version) VALUES (?,?,?)');$q->execute([$owner,json_encode($s),$s['version']]);return (int)$pdo->lastInsertId();};
 $read=function(int $id)use($pdo,$c):array{return json_decode($pdo->query('SELECT state FROM `'.$c['prefix'].'games` WHERE id='.$id)->fetchColumn(),true);};
 $beforeId=$insert($s);$old=$s;$beforeMs=0;
 foreach(['beginTurn','continueTurn','continueTurn','continueTurn'] as $action){$p=['game'=>$beforeId,'version'=>$old['version'],'commandId'=>bin2hex(random_bytes(16)),'action'=>$action,'params'=>[]];[$code,$body]=bgPost($p);$beforeMs+=$timings[array_key_last($timings)];bgHttpOk($code===200,'Alter Rundenweg kompatibel: '.$action);$old=json_decode($body,true);}
 $expected=$read($beforeId);$id=$insert($s);$start=['game'=>$id,'version'=>$s['version'],'commandId'=>bin2hex(random_bytes(16)),'action'=>'beginTurn','background'=>true,'params'=>[]];
 [$code,$body]=bgPost($start);$startMs=$timings[array_key_last($timings)];$ack=json_decode($body,true);bgHttpOk($code===200&&$ack['background']&&$ack['phase']==='ai'&&!isset($ack['tiles'],$ack['units']),'Rundenstart liefert nur kompakte Quittung');[$code,$again]=bgPost($start);bgHttpOk($code===200&&$body===$again,'Kompakter Rundenstart ist idempotent');
 $batch=['game'=>$id,'version'=>$ack['version'],'commandId'=>bin2hex(random_bytes(16)),'action'=>'processTurn','params'=>[]];
 // Eine gleichzeitig laufende lesende Anfrage darf nicht an der PHP-Sitzung warten.
 $h=curl_init($url.'api.php');curl_setopt_array($h,[CURLOPT_POST=>true,CURLOPT_POSTFIELDS=>json_encode($batch),CURLOPT_RETURNTRANSFER=>true,CURLOPT_COOKIEFILE=>$cookie,CURLOPT_TIMEOUT=>120,CURLOPT_HTTPHEADER=>['Content-Type: application/json','X-CSRF-Token: '.$csrf]]);
 $multi=curl_multi_init();curl_multi_add_handle($multi,$h);$prime=microtime(true)+.3;do{do{$status=curl_multi_exec($multi,$running);}while($status===CURLM_CALL_MULTI_PERFORM);if($running)curl_multi_select($multi,.05);}while($running&&microtime(true)<$prime);
 [$readCode,$reading]=bgRequest('api.php?game='.$id);$readMs=$timings[array_key_last($timings)];do{$status=curl_multi_exec($multi,$running);}while($status===CURLM_CALL_MULTI_PERFORM);$readBeforeFinish=$running>0;
 while($running){curl_multi_select($multi,.2);do{$status=curl_multi_exec($multi,$running);}while($status===CURLM_CALL_MULTI_PERFORM);}
 $body=curl_multi_getcontent($h);$code=curl_getinfo($h,CURLINFO_RESPONSE_CODE);$batchMs=round(curl_getinfo($h,CURLINFO_TOTAL_TIME)*1000,2);curl_multi_remove_handle($multi,$h);curl_multi_close($multi);curl_close($h);
 bgHttpOk($readCode===200&&isset(json_decode($reading,true)['tiles']),'Spielansicht parallel zur Verarbeitung lesbar');bgHttpOk($readBeforeFinish,'Lesende Anfrage beendet sich vor der Hintergrundverarbeitung');
 bgHttpOk($code===200&&json_decode($body,true)===playerView($expected),'Gebündelte Endansicht identisch zum alten Rundenweg');bgHttpOk($read($id)===$expected,'Verbindlicher Gesamtzustand identisch');
 [$code,$again]=bgPost($batch);bgHttpOk($code===200&&$body===$again&&$read($id)===$expected,'Wiederholung des Gesamtauftrags bucht nichts doppelt');
 $bad=$batch;$bad['commandId']=bin2hex(random_bytes(16));[$code]=bgPost($bad);bgHttpOk($code===409,'Veraltete Version wird abgewiesen');[$code]=bgPost($bad,'falsch');bgHttpOk($code===400,'Hintergrundauftrag benötigt CSRF');
 $begun=command(copyGameState($s),0,'beginTurn',[]);$partial=command(copyGameState($begun),0,'continueTurn',[]);$resumeId=$insert($partial);$resume=['game'=>$resumeId,'version'=>$begun['version'],'commandId'=>bin2hex(random_bytes(16)),'action'=>'processTurn','params'=>[]];
 $q=$pdo->prepare('INSERT INTO `'.$c['prefix'].'commands` (game,command_id,receipt) VALUES (?,?,?)');$q->execute([$resumeId,hash('sha256','background-turn:'.$resume['commandId'].':0'),json_encode(turnAcknowledgement($partial))]);
 [$code,$resumed]=bgPost($resume);bgHttpOk($code===200&&json_decode($resumed,true)===playerView($expected)&&$read($resumeId)===$expected,'Abbruch nach erstem KI-Prüfpunkt setzt ohne Doppelwirkung fort');
 $q=$pdo->prepare('INSERT INTO `'.$c['prefix'].'users` (name,password,role) VALUES (?,?,?)');$q->execute(['Hintergrundspieler',password_hash(bin2hex(random_bytes(12)),PASSWORD_DEFAULT),'player']);$foreignId=$insert($begun,(int)$pdo->lastInsertId());$bad=$batch;$bad['game']=$foreignId;$bad['version']=$begun['version'];$bad['commandId']=bin2hex(random_bytes(16));[$code]=bgPost($bad);bgHttpOk($code===400&&$read($foreignId)===$begun,'Auch Administrator darf fremde Runde nicht verarbeiten');
 $measurements=['oldRoundRequestsMs'=>$beforeMs,'backgroundStartMs'=>$startMs,'backgroundBatchMs'=>$batchMs,'backgroundRoundRequestsMs'=>round($startMs+$batchMs,2),'parallelReadMs'=>$readMs,'parallelReadFinishedBeforeBackground'=>$readBeforeFinish,'world'=>'160x100, Seed 2027'];echo "$checks Hintergrund-HTTP-Prüfungen bestanden.\n";
}catch(Throwable $e){$failed=true;echo 'FEHLER: '.($e instanceof PDOException?'Testdatenbankoperation fehlgeschlagen.':$e->getMessage())."\n";}
finally{if($fixture){$out=[];exec(escapeshellarg(PHP_BINARY).' '.escapeshellarg(__DIR__.'/cleanup.php').' '.escapeshellarg($fixture['tag']),$out,$code);$cleanup=$code===0;if(is_file($private.'/bg-cookies.txt'))unlink($private.'/bg-cookies.txt');}}
file_put_contents($argv[2]??$root.'/nachweise/hintergrund-http.json',json_encode(['passed'=>!$failed&&$cleanup,'checks'=>$checks,'cleanupComplete'=>$cleanup,'fromUploadPackage'=>true,'gameManifestSha256'=>hash_file('sha256',$upload.'/spiel/private/package-manifest.json'),'measurements'=>$measurements??[],'seconds'=>round(microtime(true)-$started,2),'environment'=>['php'=>PHP_VERSION,'os'=>PHP_OS_FAMILY]],JSON_PRETTY_PRINT));exit($failed||!$cleanup?1:0);
