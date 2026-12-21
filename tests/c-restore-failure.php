<?php
if(!preg_match('/^it[a-f0-9]{8}_$/D',$c['prefix']))throw new RuntimeException('Isolierte Wiederherstellungsprüfung erforderlich.');
$orders=['users'=>'id','games'=>'id','commands'=>'game,command_id','audit'=>'id','content'=>'kind,id'];
$snapshot=function()use($pdo,$c,$orders){$hashes=[];foreach($orders as $name=>$order)$hashes[$name]=hash('sha256',serialize($pdo->query('SELECT * FROM `'.$c['prefix'].$name.'` ORDER BY '.$order)->fetchAll(PDO::FETCH_ASSOC)));return $hashes;};
$beforeRestore=$snapshot();$code=$dir.'/spiel/private/backup.php';$originalCode=file_get_contents($code);$oldTime=filemtime($code);
$hook="foreach(array_reverse(array_keys(backupColumns())) as \$name)query('DELETE FROM '.table(\$name));";
$replacement="foreach(array_reverse(array_keys(backupColumns())) as \$name){query('DELETE FROM '.table(\$name));throw new RuntimeException('Simulierter Wiederherstellungsabbruch.');}";
if(substr_count($originalCode,$hook)!==1)throw new RuntimeException('Testprüfpunkt für Wiederherstellungsabbruch fehlt.');
try{
 file_put_contents($code,str_replace($hook,$replacement,$originalCode));touch($code,$oldTime+1);usleep(2100000);
 [$status,$html]=uploadBackup($backupFile,$pass,$csrf);ok(str_contains($html,'Simulierter Wiederherstellungsabbruch')&&$snapshot()===$beforeRestore,'Abbruch nach erster Tabellenlöschung rollt alle Nutzerdaten vollständig zurück');
 ok((int)$pdo->query('SELECT maintenance FROM `'.$c['prefix'].'meta` WHERE id=1')->fetchColumn()===1,'Fehlgeschlagene Wiederherstellung behält Wartung bei');
}finally{file_put_contents($code,$originalCode);touch($code,$oldTime+2);usleep(2100000);}
request('admin.php',['csrf'=>$csrf,'maintenance'=>'off']);ok((int)$pdo->query('SELECT maintenance FROM `'.$c['prefix'].'meta` WHERE id=1')->fetchColumn()===0,'Bisheriges gültiges Paket ist nach abgebrochener Wiederherstellung wieder nutzbar');
unset($snapshot,$beforeRestore,$code,$originalCode,$orders,$oldTime,$hook,$replacement);
