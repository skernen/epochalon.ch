<?php
declare(strict_types=1);
require_once __DIR__.'/content.php';
require_once __DIR__.'/accounts.php';
require_once __DIR__.'/registration.php';

function atomicJson(string $path,array $data): void {
    atomicBytes($path,json_encode($data,JSON_THROW_ON_ERROR|JSON_UNESCAPED_UNICODE));
}
function atomicBytes(string $path,string $bytes): void {
    $tmp=$path.'.'.bin2hex(random_bytes(8)).'.tmp';
    try {
        if(file_put_contents($tmp,$bytes,LOCK_EX)!==strlen($bytes)||!rename($tmp,$path))throw new RuntimeException('Prüfpunkt konnte nicht gespeichert werden. Schreibrechte für private/ prüfen und erneut fortsetzen.');
    } finally {if(is_file($tmp))unlink($tmp);}
}
function installJournal(): ?array {
    $file=__DIR__.'/setup-state.json';
    if(!is_file($file))return null;
    $j=json_decode(file_get_contents($file),true,32,JSON_THROW_ON_ERROR);
    if(($j['migration']??null)!==1||!preg_match('/^[a-f0-9]{64}$/D',$j['key']??''))throw new RuntimeException('Installationsprüfpunkt ungültig. Datei erhalten und Support kontaktieren.');
    return $j;
}
function installTarget(): string {
    $c=config();return hash('sha256',json_encode([$c['host'],(int)$c['port'],$c['database'],$c['username'],$c['prefix']],JSON_THROW_ON_ERROR));
}
function schemaSteps(): array {
    return [
        'meta'=>'id INT PRIMARY KEY, version INT NOT NULL, locked TINYINT NOT NULL, maintenance TINYINT NOT NULL DEFAULT 1, install_key CHAR(64) NOT NULL',
        'users'=>'id INT AUTO_INCREMENT PRIMARY KEY,name VARCHAR(60) NOT NULL UNIQUE,password VARCHAR(255) NOT NULL,role VARCHAR(12) NOT NULL,disabled TINYINT NOT NULL DEFAULT 0,revision INT NOT NULL DEFAULT 1',
        'games'=>'id INT AUTO_INCREMENT PRIMARY KEY,owner INT NOT NULL,version INT NOT NULL DEFAULT 0,state LONGTEXT NOT NULL,archived TINYINT NOT NULL DEFAULT 0,INDEX(owner)',
        'commands'=>'game INT NOT NULL,command_id VARCHAR(64) NOT NULL,receipt LONGTEXT NOT NULL,PRIMARY KEY(game,command_id)',
        'attempts'=>'key_hash CHAR(64) PRIMARY KEY,attempts INT NOT NULL,expires INT NOT NULL',
        'audit'=>'id INT AUTO_INCREMENT PRIMARY KEY,actor INT NOT NULL,action VARCHAR(60) NOT NULL,created TIMESTAMP DEFAULT CURRENT_TIMESTAMP',
        'content'=>'kind VARCHAR(16) NOT NULL,id VARCHAR(64) NOT NULL,version VARCHAR(16) NOT NULL,definition LONGTEXT NOT NULL,PRIMARY KEY(kind,id)',
    ];
}
function importDefinitions(): array {
    $rows=[];$c=catalog();$e=effects();
    foreach($c['nodes'] as $n)$rows[]=['research',$n['id'],$c['version'],json_encode($n,JSON_THROW_ON_ERROR|JSON_UNESCAPED_UNICODE)];
    foreach($e['effects'] as $eff)$rows[]=['effect',$eff['id'],$e['version'],json_encode($eff,JSON_THROW_ON_ERROR|JSON_UNESCAPED_UNICODE)];
    return $rows;
}
function finishInstall(array $j): void {
    atomicJson(__DIR__.'/installed.json',['version'=>1,'installed'=>gmdate('c')]);
    unset($j['adminHash']);$j['step']=9;$j['complete']=true;
    atomicJson(__DIR__.'/setup-state.json',$j);
}
function installStep(?string $name=null,?string $password=null): bool {
    $fileLock=fopen(__DIR__.'/setup.lock','c');
    if(!$fileLock||!flock($fileLock,LOCK_EX|LOCK_NB))throw new RuntimeException('Installation läuft bereits. Kurz warten und erneut fortsetzen.');
    $cfg=config();$dbLock='epochalon:'.substr(hash('sha256',$cfg['database'].'/'.$cfg['prefix']),0,48);$locked=false;
    try {
        if((int)query('SELECT GET_LOCK(?,0)',[$dbLock])->fetchColumn()!==1)throw new RuntimeException('Eine andere Installation arbeitet an dieser Datenbank. Später erneut versuchen.');
        $locked=true;$j=installJournal();$existing=query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN);
        if(!$j) {
            foreach(array_merge(array_keys(schemaSteps()),['registrations']) as $n)if(in_array(config()['prefix'].$n,$existing,true))throw new RuntimeException('Vorhandene Tabellen erkannt. Ohne passenden Prüfpunkt keine Übernahme. Konfiguration und bisherige Installation erhalten.');
            if(strlen($password??'')<12||!preg_match('/^[\p{L}\p{N}_ -]{3,60}$/u',$name??''))throw new RuntimeException('Name: 3–60 Zeichen; Passwort: mindestens 12 Zeichen.');
            accountPassword($password);
            $j=['migration'=>1,'target'=>installTarget(),'key'=>bin2hex(random_bytes(32)),'step'=>0,'adminName'=>$name,'adminHash'=>password_hash($password,PASSWORD_DEFAULT)];
            atomicJson(__DIR__.'/setup-state.json',$j);
        }
        if(!hash_equals($j['target'],installTarget()))throw new RuntimeException('Die Datenbankkonfiguration passt nicht zum Prüfpunkt. Ursprüngliche Konfiguration wiederherstellen.');
        if($j['step']>0&&!in_array(config()['prefix'].'meta',$existing,true))throw new RuntimeException('Die Installationstabelle fehlt. Prüfpunkt und Datenbank erhalten; Support kontaktieren.');
        if(in_array(config()['prefix'].'meta',$existing,true)) {
            $meta=query('SELECT * FROM '.table('meta').' WHERE id=1')->fetch(PDO::FETCH_ASSOC);
            if($meta&&(!isset($meta['install_key'])||!hash_equals($j['key'],$meta['install_key'])))throw new RuntimeException('Installationszuordnung stimmt nicht überein. Keine Änderung vorgenommen.');
            if($meta&&$meta['locked']){finishInstall($j);return true;}
        }
        $steps=schemaSteps();$names=array_keys($steps);$step=$j['step'];
        if($step<count($steps)) {
            $n=$names[$step];
            query('CREATE TABLE IF NOT EXISTS '.table($n).' ('.$steps[$n].') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci');
            if($n==='meta')query('INSERT IGNORE INTO '.table('meta').' (id,version,locked,maintenance,install_key) VALUES (1,0,0,1,?)',[$j['key']]);
        } elseif($step===7) {
            validateContent();db()->beginTransaction();
            foreach(array_chunk(importDefinitions(),32) as $batch){$values=implode(',',array_fill(0,count($batch),'(?,?,?,?)'));query('INSERT INTO '.table('content').' (kind,id,version,definition) VALUES '.$values.' ON DUPLICATE KEY UPDATE version=VALUES(version),definition=VALUES(definition)',array_merge(...$batch));}
            db()->commit();
        } elseif($step===8) {
            migrateRegistration();
            validateContent();$rows=importDefinitions();
            $savedRows=query('SELECT kind,id,version,definition FROM '.table('content'))->fetchAll(PDO::FETCH_NUM);$saved=[];
            if(count($savedRows)!==count($rows))throw new RuntimeException('Inhaltsimport unvollständig. Prüfpunkt erhalten.');
            foreach($savedRows as $row)$saved[$row[0].'/'.$row[1]]=[$row[2],$row[3]];
            foreach($rows as $row)if(($saved[$row[0].'/'.$row[1]]??null)!==[$row[2],$row[3]])throw new RuntimeException('Inhaltsprüfung fehlgeschlagen. Prüfpunkt erhalten.');
            db()->beginTransaction();query('SELECT id FROM '.table('meta').' WHERE id=1 FOR UPDATE');
            if((int)query('SELECT COUNT(*) FROM '.table('users'))->fetchColumn()!==0)throw new RuntimeException('Unerwartetes Konto erkannt. Installation bleibt gesperrt.');
            query('INSERT INTO '.table('users').' (name,password,role) VALUES (?,?,?)',[$j['adminName'],$j['adminHash'],'admin']);$uid=(int)db()->lastInsertId();
            accountAudit($uid,'installation.complete',$uid);
            query('UPDATE '.table('meta').' SET version=1,locked=1,maintenance=0 WHERE id=1');db()->commit();finishInstall($j);return true;
        }else throw new RuntimeException('Prüfpunkt ausserhalb des unterstützten Bereichs.');
        $j['step']++;atomicJson(__DIR__.'/setup-state.json',$j);return false;
    }finally {
        if(db()->inTransaction())db()->rollBack();
        if($locked)query('SELECT RELEASE_LOCK(?)',[$dbLock]);
        flock($fileLock,LOCK_UN);fclose($fileLock);
    }
}
