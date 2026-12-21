<?php
declare(strict_types=1);
// Isolierte HTTP-Testinstallation; niemals Zugangsdaten ausgeben.
$root=dirname(__DIR__);$sourceUpload=isset($argv[1])?realpath($argv[1]):null;$sourceGame=$sourceUpload?$sourceUpload.'/spiel':$root.'/spiel';if(isset($argv[1])&&(!$sourceUpload||!is_file($sourceGame.'/private/package-manifest.json')||!is_file($sourceUpload.'/index.html')))throw new RuntimeException('Vollständiger Upload-Ordner erforderlich.');$tag='it'.bin2hex(random_bytes(4));$dir=$root.'/tmp/'.$tag;mkdir($dir,0700,true);
function copyTree(string $a,string $b):void{if(!is_dir($b))mkdir($b,0700,true);foreach(new DirectoryIterator($a)as$f)if(!$f->isDot()){if($f->isDir())copyTree($f->getPathname(),$b.'/'.$f->getFilename());elseif(!in_array($f->getFilename(),['config.php','mail.php','installed.json','setup-state.json','setup.lock'])&&!str_starts_with($f->getFilename(),'owner-'))copy($f->getPathname(),$b.'/'.$f->getFilename());}}
require_once $sourceGame.'/private/city-names.php';
require $root.'/tools/manifest.php';if(!$sourceUpload)writeGameManifest($root.'/spiel');
// Eigenständige zweite Installation statt versteckter Abhängigkeit von einem manuellen Browserlauf.
$fixtureOutput=[];exec(escapeshellarg(PHP_BINARY).' '.escapeshellarg(__DIR__.'/browser-fixture.php').' '.escapeshellarg($sourceGame),$fixtureOutput,$fixtureStatus);if($fixtureStatus!==0)throw new RuntimeException('Zweite Testinstallation konnte nicht vorbereitet werden.');
if($sourceUpload)copyTree($sourceUpload,$dir);else copyTree($sourceGame,$dir.'/spiel');$c=require $root.'/spiel/private/config.php';$c['prefix']=$tag.'_';
// Nur lokale isolierte Apache-Testkopie: simuliert die dokumentierte Hosting-Panel-Einstellung.
if(PHP_OS_FAMILY==='Windows')file_put_contents($dir.'/.htaccess',"<IfModule php_module>\nphp_value upload_max_filesize 64M\nphp_value post_max_size 72M\n</IfModule>\n");
$url='http://localhost/epochalon/tmp/'.$tag.'/spiel/';$cookie=$dir.'/cookies.txt';$checks=0;$failed=false;$cleanupOk=true;$testStarted=microtime(true);
function cookieJarPath(string $name): string {global $dir;return $dir.'/spiel/private/'.basename($name);}
function request(string $path,array|string|null $post=null,?string $csrf=null):array{global $url,$cookie;$jar=cookieJarPath($cookie);$h=curl_init($url.$path);$headers=[];if(is_string($post))$headers[]='Content-Type: application/json';if($csrf)$headers[]='X-CSRF-Token: '.$csrf;curl_setopt_array($h,[CURLOPT_RETURNTRANSFER=>true,CURLOPT_COOKIEJAR=>$jar,CURLOPT_COOKIEFILE=>$jar,CURLOPT_HTTPHEADER=>$headers,CURLOPT_TIMEOUT=>30]);if($post!==null){curl_setopt($h,CURLOPT_POST,true);curl_setopt($h,CURLOPT_POSTFIELDS,is_array($post)?http_build_query($post):$post);} $body=curl_exec($h);$status=curl_getinfo($h,CURLINFO_RESPONSE_CODE);curl_close($h);if($body===false)throw new RuntimeException('HTTP-Test nicht erreichbar.');return [$status,$body];}
function ok(bool $v,string $label):void{global $checks;if(!$v)throw new RuntimeException($label);echo 'OK '.$label."\n";$checks++;}
function tokenFrom(string $body):string{preg_match('/name="csrf" (?:value|content)="([a-f0-9]+)"/',$body,$m);return $m[1]??'';}
function proveOwnership():string{global $dir;[, $body]=request('setup.php');$csrf=tokenFrom($body);[, $body]=request('setup.php',['csrf'=>$csrf,'challenge'=>'1']);preg_match('/<strong>(owner-[a-f0-9]+\.txt)<\/strong>/',$body,$m);preg_match('/<pre>([a-f0-9]{64})<\/pre>/',$body,$n);if(!isset($m[1],$n[1]))throw new RuntimeException('Neuer Besitznachweis fehlt.');file_put_contents($dir.'/spiel/private/'.$m[1],$n[1]);request('setup.php',['csrf'=>$csrf,'verify'=>'1']);return $csrf;}
try{
 [$status]=request('graphics.php?world=1');ok($status===403,'Grafikdiagnose bleibt vor Installation und Anmeldung geschützt');
 if($sourceUpload){$savedUrl=$url;$url=preg_replace('~/spiel/$~','/',$url);[$status,$public]=request('index.html');ok($status===200&&str_contains($public,'Q1 2027'),'Öffentliche Startseite aus echtem Upload-Paket');$url=$savedUrl;ok(!is_file($dir.'/spiel/assets/future-source.png')&&!is_dir($dir.'/tools')&&!is_dir($dir.'/tests'),'Sauberes Upload-Paket ohne Grafikquellen oder Entwicklungswerkzeuge');}
 foreach([0,1,2] as $page){[$status,$body]=request('assets/connections-'.$page.'.json');$sheet=json_decode($body,true);ok($status===200&&isset($sheet['frames'])&&count($sheet['frames'])<=225,'Anschlussatlas im Unterordner geladen: '.$page);[$status,$png]=request('assets/'.$sheet['meta']['image']);ok($status===200&&getimagesizefromstring($png)[0]===1980,'Zugehörige Atlasgrafik im Unterordner: '.$page);}
 [$code,$body]=request('private/protection-test.txt');ok($code===403,'Schutz im anderen Unterordner');
 [$code,$body]=request('setup.php');$csrf=tokenFrom($body);ok(strlen($csrf)===64,'Setup-Sitzung und CSRF');
 [$code,$body]=request('setup.php',array_merge($c,['csrf'=>$csrf,'configure'=>'1']));ok(!file_exists($dir.'/spiel/private/config.php')&&str_contains($body,'Besitznachweis erforderlich'),'Keine Geheimnisspeicherung vor FTP-Nachweis');
 [$code,$body]=request('setup.php',['csrf'=>$csrf,'challenge'=>'1']);preg_match('/<strong>(owner-[a-f0-9]+\.txt)<\/strong>/',$body,$m);preg_match('/<pre>([a-f0-9]{64})<\/pre>/',$body,$n);ok(isset($m[1],$n[1]),'FTP-Einmalnachweis');file_put_contents($dir.'/spiel/private/'.$m[1],$n[1]);
 request('setup.php',['csrf'=>$csrf,'verify'=>'1']);ok(!file_exists($dir.'/spiel/private/'.$m[1]),'Nachweis wird gelöscht');
 [$code,$body]=request('setup.php',['csrf'=>$csrf,'check'=>'1']);ok(str_contains($body,'Prüfung erfolgreich'),'Paket- und Umgebungsprüfung im Browser');
 $deny=$dir.'/spiel/private/.htaccess';rename($deny,$deny.'.test-disabled');try{[$code,$body]=request('setup.php',array_merge($c,['csrf'=>$csrf,'configure'=>'1']));ok(!file_exists($dir.'/spiel/private/config.php')&&str_contains($body,'HTTP-Schutztest fehlgeschlagen'),'Fehlender Webschutz verhindert Geheimnisspeicherung');}finally{rename($deny.'.test-disabled',$deny);}
 $asset=$dir.'/spiel/assets/worker.png';$original=file_get_contents($asset);file_put_contents($asset,$original.'changed');[$code,$body]=request('setup.php',array_merge($c,['csrf'=>$csrf,'configure'=>'1']));ok(!file_exists($dir.'/spiel/private/config.php')&&str_contains($body,'worker.png'),'Veränderte Grafik verhindert Konfigurationsspeicherung');file_put_contents($asset,$original);
 $manifest=$dir.'/spiel/private/package-manifest.json';$manifestBytes=file_get_contents($manifest);unlink($manifest);[$code,$body]=request('setup.php',['csrf'=>$csrf,'check'=>'1']);ok(str_contains($body,'Paketmanifest fehlt'),'Fehlendes Paketmanifest wird erkannt');file_put_contents($manifest,$manifestBytes);
 [$code,$body]=request('setup.php',array_merge($c,['csrf'=>$csrf,'configure'=>'1','prefix'=>'x; DROP TABLE users']));ok(!file_exists($dir.'/spiel/private/config.php')&&str_contains($body,'Präfix'),'Ungültiges Präfix vor DB-Zugriff verworfen');
 [$code,$body]=request('setup.php',array_merge($c,['csrf'=>$csrf,'configure'=>'1','host'=>'localhost;dbname=fremd']));ok(!file_exists($dir.'/spiel/private/config.php')&&str_contains($body,'DB-Host'),'DSN-Steuerzeichen im Host verworfen');
 [$code,$body]=request('setup.php',array_merge($c,['csrf'=>$csrf,'configure'=>'1']));ok($code===302&&file_exists($dir.'/spiel/private/config.php'),'Browser prüft Verbindung und speichert atomar');
 $saved=require $dir.'/spiel/private/config.php';ok($saved===$c,'Gespeicherte Zugangsdaten unverändert');
 $configBytes=file_get_contents($dir.'/spiel/private/config.php');[$code,$body]=request('setup.php',array_merge($c,['csrf'=>$csrf,'configure'=>'1','password'=>'overwrite-attempt']));ok(file_get_contents($dir.'/spiel/private/config.php')===$configBytes&&str_contains($body,'bleibt erhalten'),'Vorhandene Konfiguration wird nicht überschrieben');
 [$code,$body]=request('setup.php');ok($c['password']===''||!str_contains($body,htmlspecialchars($c['password'],ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8')),'DB-Passwort erscheint nicht in Formularantwort');
 $pass=bin2hex(random_bytes(24));[$code,$body]=request('setup.php',['csrf'=>$csrf,'install'=>'1','protected'=>'1','name'=>'Testadmin','password'=>$pass]);ok($code===200&&file_exists($dir.'/spiel/private/setup-state.json'),'Erster Prüfpunkt gespeichert');
 $pdo=new PDO('mysql:host='.$c['host'].';port='.(int)$c['port'].';dbname='.$c['database'].';charset=utf8mb4',$c['username'],$c['password'],[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);
 $pdo->exec('CREATE TABLE `'.$c['prefix'].'foreign_probe` (id INT PRIMARY KEY, value VARCHAR(64)) ENGINE=InnoDB');$q=$pdo->prepare('INSERT INTO `'.$c['prefix'].'foreign_probe` VALUES (1,?)');$foreignProbe=bin2hex(random_bytes(16));$q->execute([$foreignProbe]);
 $lockName='epochalon:'.substr(hash('sha256',$c['database'].'/'.$c['prefix']),0,48);$q=$pdo->prepare('SELECT GET_LOCK(?,0)');$q->execute([$lockName]);
 [$code,$body]=request('setup.php',['csrf'=>$csrf,'install'=>'1','protected'=>'1']);$j=json_decode(file_get_contents($dir.'/spiel/private/setup-state.json'),true);ok($j['step']===1&&str_contains($body,'andere Installation'),'Datenbanksperre verhindert parallele Migration');$q=$pdo->prepare('SELECT RELEASE_LOCK(?)');$q->execute([$lockName]);
 // DDL ist bereits committed, der lokale Prüfpunkt simuliert den Stand vor dessen Speicherung.
 $j['step']=0;file_put_contents($dir.'/spiel/private/setup-state.json',json_encode($j));request('setup.php',['csrf'=>$csrf,'install'=>'1','protected'=>'1']);$j=json_decode(file_get_contents($dir.'/spiel/private/setup-state.json'),true);ok($j['step']===1,'Wiederholung nach DDL-Abbruch idempotent');
 // Neue Browser-Sitzung: Lesen verändert nichts, Fortsetzung erst nach neuem FTP-Nachweis.
 $cookie=$dir.'/cookies-resume.txt';[$code,$body]=request('setup.php');$csrf=tokenFrom($body);[$code,$body]=request('setup.php',['csrf'=>$csrf,'install'=>'1','protected'=>'1']);ok(str_contains($body,'Besitznachweis erforderlich'),'Neue Sitzung kann nicht ohne Besitznachweis fortsetzen');
 [$code,$body]=request('setup.php',['csrf'=>$csrf,'challenge'=>'1']);preg_match('/<strong>(owner-[a-f0-9]+\.txt)<\/strong>/',$body,$m);preg_match('/<pre>([a-f0-9]{64})<\/pre>/',$body,$n);file_put_contents($dir.'/spiel/private/'.$m[1],$n[1]);request('setup.php',['csrf'=>$csrf,'verify'=>'1']);
 for($step=1;$step<9;$step++){[$code,$body]=request('setup.php',['csrf'=>$csrf,'install'=>'1','protected'=>'1','name'=>'AndererAdmin','password'=>bin2hex(random_bytes(24))]);if($step<8)ok($code===200,'Migrationsschritt '.($step+1));}
 ok($code===302&&file_exists($dir.'/spiel/private/installed.json'),'Browserinstallation erstellt Testschema');
 [$code,$body]=request('index.php',['csrf'=>$csrf,'login'=>'1','name'=>'Testadmin','password'=>$pass]);ok($code===302,'Anmelden');[$code,$body]=request('index.php');$csrf=tokenFrom($body);ok(str_contains($body,'Weltkarte')&&strlen($csrf)===64,'Spieloberfläche nach Anmeldung');
 [$code,$body]=request('api.php?nations=1');$nationCatalog=json_decode($body,true);ok($code===200&&count($nationCatalog)===6,'Nationskatalog über angemeldete API');
 foreach([null,'','legacy','unknown',[]] as $invalidNation){[$code]=request('api.php',json_encode(['action'=>'new','nation'=>$invalidNation]),$csrf);ok($code===400,'Fehlende oder ungültige Nation verweigert');}
 [$code,$body]=request('api.php',json_encode(['action'=>'new','nation'=>'steinmark']),$csrf);$gid=json_decode($body,true)['id']??0;ok($code===200&&$gid>0,'Neue Partie');
 $newWorldGame=$gid;[$code,$body]=request('api.php?game='.$gid);$s=json_decode($body,true);ok(count($s['units'])===1&&count(array_filter($s['tiles'],fn($t)=>$t['ground']!=='unknown'))===25,'HTTP-Sichtfilter');
 ok($s['civs'][0]['nation']==='steinmark'&&$s['civs'][0]['nationName']==='Steinmark','Gewählte Nation über Spielansicht erhalten');
 $scout=$s['units'][0];[$code,$body]=request('api.php?game='.$gid.'&route='.$scout['id'].'&x='.($scout['x']+1).'&y='.$scout['y']);$preview=json_decode($body,true);ok($code===200&&count($preview['path'])===1&&(int)$pdo->query('SELECT version FROM `'.$c['prefix'].'games` WHERE id='.$gid)->fetchColumn()===0,'Wegvorschau ist lesend und zeigt Ankunft ohne Buchung');
 [$code,$proposal]=request('api.php?cityName=1&game='.$gid);$proposal=json_decode($proposal,true);ok($code===200&&in_array($proposal['name']??'',nationPool('steinmark'),true),'Silbenname über angemeldete API erzeugt');
 $command=['game'=>$gid,'commandId'=>bin2hex(random_bytes(16)),'version'=>0,'action'=>'found','params'=>['unit'=>1,'name'=>'<script>']];[$code,$body]=request('api.php',json_encode($command),$csrf);ok($code===400,'Ungültigen Ortsnamen serverseitig verworfen');
 $command['params']['name']='Neu-Ägeri';[$code,$first]=request('api.php',json_encode($command),$csrf);ok($code===200&&count(json_decode($first,true)['cities'])===1&&json_decode($first,true)['cities'][0]['name']==='Neu-Ägeri','Gründung mit eigenem Namen über API');[$code,$second]=request('api.php',json_encode($command),$csrf);ok($code===200&&$first===$second,'Wiederholung vor Versionsvergleich, identische Quittung');
 $command['commandId']=bin2hex(random_bytes(16));[$code,$body]=request('api.php',json_encode($command),$csrf);ok($code===409,'Veraltete Zustandsversion verweigert');
 [$code,$body]=request('api.php',json_encode(['action'=>'new','nation'=>'steinmark']));ok($code===400,'CSRF-Verweigerung');
 $archive=['game'=>$gid,'commandId'=>bin2hex(random_bytes(16)),'version'=>1,'action'=>'archive','params'=>[]];[$code,$receipt]=request('api.php',json_encode($archive),$csrf);ok($code===200,'Eigene Partie archivieren');[$code,$duplicate]=request('api.php',json_encode($archive),$csrf);ok($code===200&&$duplicate===$receipt,'Archivierung ist wiederholbar ohne Doppelbuchung');[$code]=request('api.php?game='.$gid);ok($code===400,'Archivierte Partie bleibt vom aktiven Einstieg getrennt');[, $archived]=request('api.php?archived=1');ok(in_array($gid,array_map('intval',array_column(json_decode($archived,true),'id')),true),'Eigenes Archiv separat abrufbar');
 [$code]=request('api.php',json_encode(['game'=>$gid,'commandId'=>bin2hex(random_bytes(16)),'version'=>2,'action'=>'restoreArchive','params'=>[]]),$csrf);ok($code===200,'Archivierte Partie wieder aktivieren');
 [$code,$body]=request('setup.php');ok(str_contains($body,'Installation gesperrt'),'Setup dauerhaft gesperrt');
 ok((int)$pdo->query('SELECT COUNT(*) FROM `'.$c['prefix'].'users`')->fetchColumn()===1,'Genau ein erster Administrator trotz Wiederaufnahme');
 ok((int)$pdo->query('SELECT COUNT(*) FROM `'.$c['prefix'].'content`')->fetchColumn()===260,'Beide vollständigen JSON-Dateien importiert');
 require __DIR__.'/c-update-http.php';
 require __DIR__.'/c-graphics-http.php';
 require __DIR__.'/medieval-http.php';
 require __DIR__.'/modern-http.php';
 require __DIR__.'/industrial-http.php';
 require __DIR__.'/information-http.php';
 require __DIR__.'/future-http.php';
 require_once $sourceGame.'/private/state-validation.php';
 require __DIR__.'/victory-http.php';
 require __DIR__.'/activation-http.php';
 require __DIR__.'/cylinder-http.php';
 require __DIR__.'/accounts.php';
 require __DIR__.'/recovery-http.php';
 $journal=file_get_contents($dir.'/spiel/private/setup-state.json');unlink($dir.'/spiel/private/installed.json');$csrf=proveOwnership();request('setup.php',['csrf'=>$csrf,'install'=>'1','protected'=>'1']);ok(is_file($dir.'/spiel/private/installed.json'),'Abbruch nach DB-Abschluss repariert nur lokale Sperrdatei');
 unlink($dir.'/spiel/private/installed.json');unlink($dir.'/spiel/private/setup-state.json');$csrf=proveOwnership();[$code,$body]=request('setup.php',['csrf'=>$csrf,'install'=>'1','protected'=>'1','name'=>'Angreifer','password'=>bin2hex(random_bytes(24))]);ok(str_contains($body,'Vorhandene Tabellen erkannt'),'Verlorene lokale Dateien erlauben keine Kontoübernahme');file_put_contents($dir.'/spiel/private/setup-state.json',$journal);
 ok($pdo->query('SELECT value FROM `'.$c['prefix'].'foreign_probe` WHERE id=1')->fetchColumn()===$foreignProbe,'Fremde Tabelle bleibt bei Setup, Update und Wiederherstellung erhalten');
 echo "$checks HTTP-Prüfungen bestanden.\n";
}catch(Throwable $e){echo 'FEHLER: '.($e instanceof PDOException?'Testdatenbank nicht erreichbar.':$e->getMessage())."\n";$failed=true;}
finally{
 // Nur die exakt benannten, in diesem Lauf neu erzeugten Tabellen entfernen.
 try{$pdo=new PDO('mysql:host='.$c['host'].';port='.(int)$c['port'].';dbname='.$c['database'].';charset=utf8mb4',$c['username'],$c['password'],[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);foreach(['registrations','commands','games','users','meta','attempts','audit','content','foreign_probe']as$n)$pdo->exec('DROP TABLE IF EXISTS `'.$c['prefix'].$n.'`');}catch(Throwable $e){$failed=true;$cleanupOk=false;echo "Testtabellen konnten nicht entfernt werden. Präfix: $tag\n";}
 // Geheimnisse aus der Testkopie entfernen, übrige Testdateien zur Diagnose erhalten.
 if(file_exists($dir.'/spiel/private/backup-test.json'))unlink($dir.'/spiel/private/backup-test.json');
 if(file_exists($dir.'/spiel/private/config.php'))unlink($dir.'/spiel/private/config.php');foreach(array_merge(glob($dir.'/cookies*.txt'),glob($dir.'/spiel/private/cookies*.txt')) as $f)if(is_file($f))unlink($f);
 $infoPath=trim(file_get_contents($root.'/tmp/browser-fixture-path.txt'));$info=json_decode(file_get_contents($infoPath),true);if(preg_match('/^it[a-f0-9]{8}$/D',$info['tag']??'')){$cleanupOutput=[];exec(escapeshellarg(PHP_BINARY).' '.escapeshellarg(__DIR__.'/cleanup.php').' '.escapeshellarg($info['tag']),$cleanupOutput,$cleanupStatus);if($cleanupStatus!==0){echo "Zweite Testinstallation benötigt Bereinigung.\n";$failed=true;$cleanupOk=false;}}
}
if(isset($argv[2])){$manifest=json_decode(file_get_contents($sourceGame.'/private/package-manifest.json'),true);file_put_contents($argv[2],json_encode(['passed'=>!$failed,'checks'=>$checks,'cleanupComplete'=>$cleanupOk,'fromUploadPackage'=>(bool)$sourceUpload,'version'=>$manifest['version'],'gameManifestSha256'=>hash_file('sha256',$sourceGame.'/private/package-manifest.json'),'seconds'=>round(microtime(true)-$testStarted,2),'environment'=>['php'=>PHP_VERSION,'os'=>PHP_OS_FAMILY]],JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES));}
exit($failed?1:0);
