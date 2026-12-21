<?php
declare(strict_types=1);
$root=dirname(__DIR__);$upload=realpath($argv[1]??'');if(!$upload||!is_file($upload.'/spiel/private/package-manifest.json'))throw new RuntimeException('Upload-Paket erforderlich.');
require $upload.'/spiel/private/engine.php';
$checks=0;$failed=false;$cleanup=true;$fixture=null;$times=[];$started=microtime(true);
function httpPerfOk(bool $ok,string $label):void{global $checks;if(!$ok)throw new RuntimeException($label);$checks++;echo "OK $label\n";}
function httpPerfRequest(string $path,array|string|null $post=null,?string $token=null):array{
 global $url,$cookie,$times;$h=curl_init($url.$path);$headers=[];if(is_string($post))$headers[]='Content-Type: application/json';if($token)$headers[]='X-CSRF-Token: '.$token;
 curl_setopt_array($h,[CURLOPT_RETURNTRANSFER=>true,CURLOPT_COOKIEJAR=>$cookie,CURLOPT_COOKIEFILE=>$cookie,CURLOPT_TIMEOUT=>120,CURLOPT_HTTPHEADER=>$headers]);if($post!==null){curl_setopt($h,CURLOPT_POST,true);curl_setopt($h,CURLOPT_POSTFIELDS,is_array($post)?http_build_query($post):$post);}
 $body=curl_exec($h);$code=curl_getinfo($h,CURLINFO_RESPONSE_CODE);$times[]=round(curl_getinfo($h,CURLINFO_TOTAL_TIME)*1000,2);curl_close($h);if($body===false)throw new RuntimeException('HTTP-Anfrage fehlgeschlagen.');return [$code,$body];
}
try{
 $out=[];exec(escapeshellarg(PHP_BINARY).' '.escapeshellarg(__DIR__.'/browser-fixture.php').' '.escapeshellarg($upload.'/spiel'),$out,$code);if($code)throw new RuntimeException('Fixture fehlgeschlagen: '.implode(' ',$out));
 $infoPath=trim(file_get_contents($root.'/tmp/browser-fixture-path.txt'));$fixture=json_decode(file_get_contents($infoPath),true);if(!preg_match('/^it[a-f0-9]{8}$/D',$fixture['tag']))throw new RuntimeException('Testzuordnung fehlt.');
 $private=dirname($infoPath);$url=dirname($fixture['url']).'/';$cookie=$private.'/perf-cookies.txt';
 [, $html]=httpPerfRequest('index.php');preg_match('/name="csrf" value="([a-f0-9]{64})"/',$html,$m);
 [$code]=httpPerfRequest('index.php',['csrf'=>$m[1]??'','login'=>'1','name'=>$fixture['name'],'password'=>$fixture['password']]);httpPerfOk($code===302,'Isolierte Testanmeldung');
 [, $html]=httpPerfRequest('index.php');preg_match('/name="csrf" content="([a-f0-9]{64})"/',$html,$m);$csrf=$m[1]??'';
 $c=require $private.'/config.php';$pdo=new PDO('mysql:host='.$c['host'].';port='.(int)$c['port'].';dbname='.$c['database'].';charset=utf8mb4',$c['username'],$c['password'],[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);
 $s=createGame(2027);foreach([0,1,2] as $slot)$s=command($s,$slot,'found',['unit'=>$slot+1]);foreach($s['civs'] as &$civ)$civ['active']='F';unset($civ);
 $s['units'][]=['id'=>$s['nextUnit']++,'owner'=>0,'type'=>'T-Z1','x'=>$s['cities'][0]['x'],'y'=>$s['cities'][0]['y'],'mp'=>12,'hp'=>100,'job'=>null,'route'=>[],'home'=>1];hydrate($s);reveal($s);
 $q=$pdo->prepare('INSERT INTO `'.$c['prefix'].'games` (owner,state,version) VALUES (1,?,?)');$q->execute([json_encode($s),$s['version']]);$id=(int)$pdo->lastInsertId();$s=json_decode(json_encode($s),true);
 [$code,$body]=httpPerfRequest('api.php?game='.$id);httpPerfOk($code===200&&json_decode($body,true)===playerView($s),'Grosse Welt: identische öffentliche Ansicht');
 $unit=$s['units'][0]['id'];$durations=[];
 foreach(['wait','beginTurn','continueTurn','continueTurn','continueTurn'] as $action){
  $p=['game'=>$id,'version'=>$s['version'],'commandId'=>bin2hex(random_bytes(16)),'action'=>$action,'params'=>$action==='wait'?['unit'=>$unit]:[]];
  $expected=command(copyGameState($s),0,$action,$p['params']);[$code,$body]=httpPerfRequest('api.php',json_encode($p),$csrf);$durations[$action][]=$times[array_key_last($times)];
  httpPerfOk($code===200&&json_decode($body,true)===playerView($expected),'API-Ergebnis entspricht direktem Befehl: '.$action);
  $stored=$pdo->query('SELECT state FROM `'.$c['prefix'].'games` WHERE id='.$id)->fetchColumn();httpPerfOk(json_decode($stored,true)===json_decode(json_encode($expected),true),'Verbindlicher Zustand identisch: '.$action);
  [$againCode,$again]=httpPerfRequest('api.php',json_encode($p),$csrf);httpPerfOk($againCode===200&&$again===$body,'Identische Quittung bei Wiederholung: '.$action);
  $s=json_decode($stored,true);[$code,$reloaded]=httpPerfRequest('api.php?game='.$id);httpPerfOk($code===200&&$reloaded===$body,'Gespeicherten Zwischenstand identisch laden: '.$action);
 }
 httpPerfOk($s['phase']==='orders'&&$s['turn']===2,'Gespeicherte KI-Teilschritte schliessen genau eine Runde ab');
 $p['commandId']=bin2hex(random_bytes(16));[$code]=httpPerfRequest('api.php',json_encode($p),$csrf);httpPerfOk($code===409,'Veralteter Befehl bleibt gesperrt');
 echo "$checks Performance-HTTP-Prüfungen bestanden.\n";
}catch(Throwable $e){$failed=true;echo 'FEHLER: '.($e instanceof PDOException?'Testdatenbankoperation fehlgeschlagen.':$e->getMessage())."\n";}
finally{if($fixture){$out=[];exec(escapeshellarg(PHP_BINARY).' '.escapeshellarg(__DIR__.'/cleanup.php').' '.escapeshellarg($fixture['tag']),$out,$code);$cleanup=$code===0;if(is_file($private.'/perf-cookies.txt'))unlink($private.'/perf-cookies.txt');}}
file_put_contents($root.'/nachweise/performance-http.json',json_encode(['passed'=>!$failed&&$cleanup,'checks'=>$checks,'cleanupComplete'=>$cleanup,'fromUploadPackage'=>true,'gameManifestSha256'=>hash_file('sha256',$upload.'/spiel/private/package-manifest.json'),'commandRequestMs'=>$durations??[],'seconds'=>round(microtime(true)-$started,2),'environment'=>['php'=>PHP_VERSION,'os'=>PHP_OS_FAMILY]],JSON_PRETTY_PRINT));exit($failed||!$cleanup?1:0);
