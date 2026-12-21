<?php
declare(strict_types=1);
require_once __DIR__.'/recovery.php';
require_once __DIR__.'/engine.php';
require_once __DIR__.'/state-validation.php';
require_once __DIR__.'/registration.php';
function backupColumns(): array {return [
 'users'=>['id','name','password','role','disabled','revision'],
 'games'=>['id','owner','version','state','archived'],
 'commands'=>['game','command_id','receipt'],
 'content'=>['kind','id','version','definition'],
 'audit'=>['id','actor','action','created'],
 'registrations'=>['email_key','email','name','password','token_hash','expires','user_id'],
];}
function exportBackup(): string {
    $u=admin();query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');db()->beginTransaction();try{
        query('SELECT id FROM '.table('meta').' WHERE id=1 FOR UPDATE');admin();$tables=[];
        foreach(backupColumns() as $name=>$cols)$tables[$name]=$name==='registrations'&&!registrationReady()?[]:query('SELECT '.implode(',',$cols).' FROM '.table($name).($name==='registrations'?' WHERE user_id>0':''))->fetchAll(PDO::FETCH_ASSOC);
        db()->commit();
    }finally{if(db()->inTransaction())db()->rollBack();}
    $payload=json_encode(['schema'=>1,'ruleVersion'=>13,'created'=>gmdate('c'),'tables'=>$tables],JSON_THROW_ON_ERROR|JSON_UNESCAPED_UNICODE);
    $bytes=json_encode(['format'=>'epochalon-backup','version'=>2,'sha256'=>hash('sha256',$payload),'payload'=>$payload],JSON_THROW_ON_ERROR|JSON_UNESCAPED_UNICODE);if(strlen($bytes)>64*1024*1024)throw new RuntimeException('Gesamtsicherung überschreitet das Formatlimit von 64 MiB.');return $bytes;
}
function parseBackup(string $bytes): array {
    if(strlen($bytes)>64*1024*1024)throw new RuntimeException('Sicherung grösser als 64 MiB.');
    try{$outer=json_decode($bytes,true,32,JSON_THROW_ON_ERROR);if(($outer['format']??null)!=='epochalon-backup'||!in_array($outer['version']??null,[1,2],true)||!is_string($outer['payload']??null)||!hash_equals($outer['sha256']??'',hash('sha256',$outer['payload'])))throw new RuntimeException('Integrität oder Format der Sicherung ungültig.');$data=json_decode($outer['payload'],true,256,JSON_THROW_ON_ERROR);}catch(JsonException $e){throw new RuntimeException('Sicherung enthält ungültige JSON-Daten.');}
    if(($data['schema']??null)!==1||!in_array($data['ruleVersion']??null,[1,2,3,4,5,6,7,8,9,10,11,12,13],true)||!is_array($data['tables']??null))throw new RuntimeException('Sicherungsversion wird nicht unterstützt.');
    $tables=$data['tables'];if($outer['version']===1&&!isset($tables['registrations']))$tables['registrations']=[];$expected=array_keys(backupColumns());$actual=array_keys($tables);sort($expected);sort($actual);if($expected!==$actual)throw new RuntimeException('Sicherungstabellen unvollständig.');
    foreach(backupColumns() as $name=>$cols){if(!is_array($tables[$name])||count($tables[$name])>100000)throw new RuntimeException('Zu viele Sicherungsdatensätze.');foreach($tables[$name] as $row){if(!is_array($row))throw new RuntimeException('Ungültiger Datensatz.');$keys=array_keys($row);$required=$cols;sort($keys);sort($required);if($keys!==$required)throw new RuntimeException('Sicherungsspalten stimmen nicht überein.');foreach($row as $v)if(!is_scalar($v)&&$v!==null)throw new RuntimeException('Ungültiger Sicherungswert.');}}
    $users=[];$active=0;foreach($tables['users'] as $u){if(!ctype_digit((string)$u['id'])||$u['id']<1||isset($users[$u['id']])||!in_array($u['role'],['admin','player'],true)||!in_array((string)$u['disabled'],['0','1'],true)||$u['revision']<1||$u['revision']>2000000000)throw new RuntimeException('Kontodatensatz ungültig.');accountName($u['name']);if((password_get_info($u['password'])['algoName']??'unknown')==='unknown')throw new RuntimeException('Passwort-Hash ungültig.');$users[$u['id']]=true;if($u['role']==='admin'&&!$u['disabled'])$active++;}
    if(!$active)throw new RuntimeException('Sicherung benötigt einen aktiven Administrator.');
    $emails=[];$registeredUsers=[];foreach($tables['registrations'] as $r){$email=registrationEmail($r['email']);accountName($r['name']);if($r['email']!==$email||$r['email_key']!==hash('sha256',$email)||isset($emails[$email])||!isset($users[$r['user_id']])||isset($registeredUsers[$r['user_id']])||$r['password']!==''||$r['token_hash']!==null||(string)$r['expires']!=='0')throw new RuntimeException('Bestätigte E-Mail-Zuordnung ungültig.');$emails[$email]=true;$registeredUsers[$r['user_id']]=true;}
    $games=[];foreach($tables['games'] as $g){if(!isset($users[$g['owner']])||!ctype_digit((string)$g['id'])||$g['id']<1||isset($games[$g['id']])||!in_array((string)$g['archived'],['0','1'],true))throw new RuntimeException('Partiezuordnung ungültig.');try{$s=json_decode($g['state'],true,256,JSON_THROW_ON_ERROR);}catch(JsonException $e){throw new RuntimeException('Spielstand ist kein gültiges JSON.');}if(!in_array($s['ruleVersion']??null,[1,2,3,4,5,6,7,8,9,10,11,12,13],true)||($s['version']??null)!==(int)$g['version']||($s['w']??0)<1||($s['w']??0)>200||($s['h']??0)<1||($s['h']??0)>120||count($s['tiles']??[])!==$s['w']*$s['h']||count($s['civs']??[])<1)throw new RuntimeException('Spielstandversion oder Welt ungültig.');$games[$g['id']]=true;}
    foreach($tables['games'] as $g)validateGameState(json_decode($g['state'],true,256,JSON_THROW_ON_ERROR));
    foreach($tables['commands'] as $r)if(!isset($games[$r['game']])||!preg_match('/^[a-zA-Z0-9-]{16,64}$/D',$r['command_id'])||!is_array(json_decode($r['receipt'],true,256)))throw new RuntimeException('Befehlsquittung ungültig.');
    $expectedDefinitions=[];foreach(catalog()['nodes'] as $n)$expectedDefinitions['research/'.$n['id']]=$n;foreach(effects()['effects'] as $e)$expectedDefinitions['effect/'.$e['id']]=$e;
    $imported=[];foreach($tables['content'] as $r){$key=$r['kind'].'/'.$r['id'];if(isset($imported[$key])||!isset($expectedDefinitions[$key])||json_decode($r['definition'],true)!==$expectedDefinitions[$key])throw new RuntimeException('Inhaltsversion der Sicherung passt nicht zu diesem Paket.');$imported[$key]=true;}if(count($imported)!==count($expectedDefinitions))throw new RuntimeException('Inhaltsdaten unvollständig.');
    foreach($tables['audit'] as $r)if(strlen($r['action'])>60||!preg_match('/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/D',$r['created']))throw new RuntimeException('Protokolldatensatz ungültig.');
    return $tables;
}
function backupRowBytes(array $row):int {return array_sum(array_map(fn($v)=>strlen((string)$v)+32,$row));}
function backupBatches(array $rows,int $limit):Generator {
    $batch=[];$bytes=0;foreach($rows as $row){$size=backupRowBytes($row);if($batch&&($bytes+$size>$limit||count($batch)>=32)){yield $batch;$batch=[];$bytes=0;}$batch[]=$row;$bytes+=$size;}if($batch)yield $batch;
}
function restoreBackup(array $tables): void {
    $actor=admin();query('UPDATE '.table('meta').' SET maintenance=1 WHERE id=1');
    migrateRegistration();
    $packet=max(0,(int)query('SELECT @@max_allowed_packet')->fetchColumn()-65536);
    foreach($tables as $rows)foreach($rows as $row)if(backupRowBytes($row)>$packet)throw new RuntimeException('Das MySQL-Paketlimit ist für einen Spielstand zu klein. max_allowed_packet über das Hosting-Panel oder den Anbieter erhöhen lassen.');
    $batchLimit=max(1,min(8*1024*1024,$packet));
    db()->beginTransaction();try{
        query('SELECT id FROM '.table('meta').' WHERE id=1 FOR UPDATE');admin();
        $newRevision=(int)query('SELECT COALESCE(MAX(revision),0) FROM '.table('users'))->fetchColumn();foreach($tables['users'] as $row)$newRevision=max($newRevision,(int)$row['revision']);$newRevision++;
        foreach(array_reverse(array_keys(backupColumns())) as $name)query('DELETE FROM '.table($name));
        foreach(backupColumns() as $name=>$cols)foreach(backupBatches($tables[$name],$batchLimit) as $batch){$values=[];foreach($batch as $row){if($name==='users')$row['revision']=$newRevision;foreach($cols as $col)$values[]=$row[$col];}query('INSERT INTO '.table($name).' ('.implode(',',$cols).') VALUES '.implode(',',array_fill(0,count($batch),'('.implode(',',array_fill(0,count($cols),'?')).')')),$values);}
        query('DELETE FROM '.table('attempts'));accountAudit((int)$actor['id'],'backup.restore',(int)$actor['id']);db()->commit();
    }finally{if(db()->inTransaction())db()->rollBack();}
    $_SESSION=[];session_regenerate_id(true);
}
