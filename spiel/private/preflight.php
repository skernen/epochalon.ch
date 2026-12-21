<?php
declare(strict_types=1);

function assertOwner(): void {
    if(($_SESSION['ownerUntil']??0)<time())throw new RuntimeException('Besitznachweis erforderlich.');
}

function assertPrivateProtection(): void {
    $name=$_SERVER['SERVER_NAME']??'';
    if(!preg_match('/^[a-zA-Z0-9.-]+$/D',$name)||!extension_loaded('curl'))throw new RuntimeException('Automatischer Schutztest benötigt PHP cURL und einen gültigen Servernamen. Im Hosting-Panel aktivieren.');
    $scheme=($_SERVER['HTTPS']??'')==='on'?'https':'http';$port=(int)($_SERVER['SERVER_PORT']??80);
    $path=rtrim(dirname($_SERVER['SCRIPT_NAME']),'/').'/private/protection-test.txt';
    $probe=curl_init($scheme.'://'.$name.':'.$port.$path);
    curl_setopt_array($probe,[CURLOPT_RETURNTRANSFER=>true,CURLOPT_TIMEOUT=>8,CURLOPT_FOLLOWLOCATION=>false]);
    $body=curl_exec($probe);$code=curl_getinfo($probe,CURLINFO_RESPONSE_CODE);curl_close($probe);
    if($body===false||$code!==403)throw new RuntimeException('Automatischer HTTP-Schutztest fehlgeschlagen. private/ im Hosting-Panel sperren; HTTPS-Zertifikat und Erreichbarkeit prüfen. Keine Konfiguration gespeichert oder Datenbank geändert.');
}

function verifyPackage(): array {
    $base=dirname(__DIR__);$manifest=__DIR__.'/package-manifest.json';
    if(!is_file($manifest))throw new RuntimeException('Paketmanifest fehlt. Das vollständige Upload-Paket einschliesslich private/package-manifest.json erneut hochladen.');
    $m=json_decode(file_get_contents($manifest),true,64,JSON_THROW_ON_ERROR);
    if(($m['schema']??null)!==1||!is_array($m['files']??null))throw new RuntimeException('Paketmanifest ungültig. Vollständiges Paket erneut hochladen.');
    foreach(['setup.php','api.php','index.php','profile.php','users.php','private/accounts.php','private/bootstrap.php','private/install.php','private/preflight.php','private/.htaccess','private/web.config','private/content.php','private/Epochalon-Entdeckungsbaum.json','private/Epochalon-Forschungsfolgen.json','assets/manifest.json','assets/game.js','assets/vendor/pixi.min.js','assets/vendor/pixi-unsafe-eval.min.js','assets/pixi-config.js'] as $required) {
        if(!isset($m['files'][$required]))throw new RuntimeException('Pflichtdatei fehlt im Paketmanifest. Vollständiges Paket erneut hochladen.');
    }
    foreach($m['files'] as $file=>$entry) {
        if(!is_string($file)||!preg_match('~^[\p{L}\p{N}_./ -]+$~uD',$file)||str_contains($file,'..')||str_starts_with($file,'/')||!is_array($entry))throw new RuntimeException('Ungültiger Pfad im Paketmanifest.');
        $path=$base.'/'.$file;
        if(!is_file($path)||filesize($path)!==($entry['bytes']??null)||!hash_equals($entry['sha256']??'',hash_file('sha256',$path)))throw new RuntimeException('Paketdatei fehlt oder ist verändert: '.$file.'. Diese Datei aus demselben Paket erneut hochladen und Prüfung wiederholen.');
    }
    $assets=json_decode(ltrim(file_get_contents($base.'/assets/manifest.json'),"\xEF\xBB\xBF"),true,64,JSON_THROW_ON_ERROR);$keys=[];
    foreach($assets['assets']??[] as $a) {
        if(isset($keys[$a['key']])||!preg_match('/^[a-zA-Z0-9_-]+\.(png|svg)$/D',$a['file']??'')||!isset($m['files']['assets/'.$a['file']]))throw new RuntimeException('Asset-Verknüpfung fehlerhaft. Asset-Manifest und Grafiken erneut hochladen.');
        $keys[$a['key']]=true;if(str_ends_with($a['file'],'.svg')){$svg=file_get_contents($base.'/assets/'.$a['file']);if(!preg_match('/^<svg[^>]*width="(\d+)"[^>]*height="(\d+)"/',$svg,$dims)||str_contains($svg,'<!DOCTYPE'))throw new RuntimeException('SVG-Abmessungen ungültig.');$size=[(int)$dims[1],(int)$dims[2]];}else $size=getimagesize($base.'/assets/'.$a['file']);
        if(!$size||$size[0]!==$a['width']||$size[1]!==$a['height'])throw new RuntimeException('Grafikabmessungen stimmen nicht mit dem Asset-Manifest überein.');
    }
    if(!$keys)throw new RuntimeException('Asset-Manifest enthält keine Motive.');
    return ['files'=>count($m['files']),'assets'=>count($keys)];
}

function preflight(): array {
    assertOwner();
    if(PHP_VERSION_ID<80200)throw new RuntimeException('Im Hosting-Panel PHP 8.2 oder neuer auswählen.');
    foreach(['pdo_mysql','json','session','curl'] as $ext)if(!extension_loaded($ext))throw new RuntimeException('PHP-Erweiterung '.$ext.' im Hosting-Panel aktivieren.');
    if(!is_writable(__DIR__))throw new RuntimeException('Schreibrecht für private/ im FTP-Client oder Hosting-Panel erteilen.');
    assertPrivateProtection();$package=verifyPackage();validateContent();
    return $package;
}

function databaseInput(array $p): array {
    foreach(['host','port','database','username','password','prefix'] as $key)if(isset($p[$key])&&!is_string($p[$key]))throw new RuntimeException('Datenbankeingaben ungültig.');
    $c=['host'=>trim($p['host']??''),'port'=>filter_var($p['port']??'',FILTER_VALIDATE_INT),'database'=>trim($p['database']??''),'username'=>trim($p['username']??''),'password'=>$p['password']??'','prefix'=>trim($p['prefix']??'ep_')];
    if(!preg_match('/^[a-zA-Z0-9.-]{1,253}$/D',$c['host'])&&!filter_var($c['host'],FILTER_VALIDATE_IP,FILTER_FLAG_IPV6))throw new RuntimeException('DB-Host: gültigen Hostnamen oder eine IP-Adresse eintragen. Keine URL und keinen Socketpfad verwenden.');
    if(!$c['port']||$c['port']<1||$c['port']>65535)throw new RuntimeException('DB-Port muss zwischen 1 und 65535 liegen.');
    if(!preg_match('/^[a-zA-Z0-9_$-]{1,64}$/D',$c['database'])||$c['username']===''||strlen($c['username'])>128||preg_match('/[\x00-\x1f\x7f]/',$c['username'])||strlen($c['password'])>4096||str_contains($c['password'],"\0"))throw new RuntimeException('DB-Name oder Benutzer ungültig. Daten aus dem Hosting-Panel übernehmen.');
    if(!preg_match('/^[a-z][a-z0-9_]{0,15}$/D',$c['prefix']))throw new RuntimeException('Präfix: 1–16 Kleinbuchstaben, Ziffern oder Unterstriche; mit Kleinbuchstaben beginnen.');
    return $c;
}

function saveDatabaseConfig(array $input): void {
    preflight();$c=databaseInput($input);
    $lock=fopen(__DIR__.'/setup.lock','c');if(!$lock||!flock($lock,LOCK_EX|LOCK_NB))throw new RuntimeException('Ein anderer Installationsschritt läuft. Später erneut versuchen.');
    try {
        if(is_file(__DIR__.'/config.php')||is_file(__DIR__.'/installed.json')||is_file(__DIR__.'/setup-state.json'))throw new RuntimeException('Vorhandene Konfiguration oder Installation bleibt erhalten. Zum Wiederherstellen die ursprüngliche config.php per FTP verwenden.');
        try {
            $pdo=new PDO('mysql:host='.$c['host'].';port='.$c['port'].';dbname='.$c['database'].';charset=utf8mb4',$c['username'],$c['password'],[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_EMULATE_PREPARES=>false,PDO::ATTR_TIMEOUT=>8]);
            $tables=$pdo->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN);
        }catch(PDOException $e){throw new RuntimeException('Datenbankverbindung fehlgeschlagen. Host, Port, Datenbank, Benutzer und Passwort im Hosting-Panel prüfen. Es wurde nichts gespeichert.');}
        foreach(array_merge(array_keys(schemaSteps()),['registrations']) as $n)if(in_array($c['prefix'].$n,$tables,true))throw new RuntimeException('Vorhandene Installation mit diesem Präfix erkannt. Ursprüngliche Konfiguration aus der eigenen Sicherung per FTP wiederherstellen oder ein freies Präfix wählen.');
        atomicBytes(__DIR__.'/config.php',"<?php\n// Lokal im Browser erstellt; nicht mit Programmdateien überschreiben.\nreturn ".var_export($c,true).";\n");
    } finally {flock($lock,LOCK_UN);fclose($lock);}
}
