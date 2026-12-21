<?php
// Teil der isolierten HTTP-Suite; verwendet deren temporäre Installation und Datenbank.
function loginAccount(string $jar,string $name,string $password): string {
    global $cookie;$cookie=$jar;[, $html]=request('index.php');$csrf=tokenFrom($html);
    [$code]=request('index.php',['csrf'=>$csrf,'login'=>'1','name'=>$name,'password'=>$password]);
    if($code!==302)throw new RuntimeException('Testkonto konnte nicht angemeldet werden.');
    [, $html]=request('index.php');return tokenFrom($html);
}
function accountRow(int $id): array {global $pdo,$c;$q=$pdo->prepare('SELECT * FROM `'.$c['prefix'].'users` WHERE id=?');$q->execute([$id]);return $q->fetch(PDO::FETCH_ASSOC);}
$adminJar=$cookie;$adminCsrf=$csrf;$adminId=(int)$pdo->query('SELECT id FROM `'.$c['prefix'].'users` WHERE role="admin"')->fetchColumn();
[$code,$body]=request('users.php');ok($code===200&&str_contains($body,'Konten verwalten'),'Administrator kann Kontenverwaltung öffnen');
foreach(['status','role'] as $action){$a=accountRow($adminId);[, $body]=request('users.php',['csrf'=>$adminCsrf,'id'=>$adminId,'revision'=>$a['revision'],'action'=>$action,'role'=>'player']);ok(str_contains($body,'letzte aktive Administrator')&&accountRow($adminId)['role']==='admin'&&!accountRow($adminId)['disabled'],'Letzter Administrator gegen '.$action.' geschützt');}
$playerPass=bin2hex(random_bytes(20));[, $body]=request('users.php',['csrf'=>$adminCsrf,'action'=>'create','name'=>'Testspieler','password'=>$playerPass]);$playerId=(int)$pdo->query('SELECT id FROM `'.$c['prefix'].'users` WHERE name="Testspieler"')->fetchColumn();ok($playerId>0,'Administrator erstellt zweiten Zugang');
$playerJar=$dir.'/cookies-player.txt';$pCsrf=loginAccount($playerJar,'Testspieler',$playerPass);
[$code]=request('users.php');ok($code===403,'Spieler bleibt von Kontenverwaltung ausgeschlossen');[$code]=request('admin.php');ok($code===403,'Spieler bleibt von Administration ausgeschlossen');
[$code]=request('graphics.php');ok($code===403,'Spieler darf keine Hosting-Grafikdiagnose öffnen');[$code]=request('graphics.php?world=1');ok($code===403,'Grafiktestdaten bleiben auf Administratoren beschränkt');
[$code]=request('api.php?game='.$gid);ok($code===400,'Spieler kann fremde Partie nicht lesen');[$code]=request('api.php?cityName=1&game='.$gid);ok($code===400,'Spieler kann keine Namensvorschläge aus fremden Partien abrufen');
[$code]=request('api.php',json_encode(['game'=>$gid,'commandId'=>bin2hex(random_bytes(16)),'version'=>1,'action'=>'research','params'=>['id'=>'F']]),$pCsrf);ok($code===400,'Spieler kann keine fremden Befehle buchen');
[, $own]=request('api.php',json_encode(['action'=>'new','nation'=>'steinmark']),$pCsrf);$ownId=json_decode($own,true)['id'];
$cookie=$adminJar;[$code]=request('api.php?game='.$ownId);ok($code===400,'Adminrolle gewährt keinen Zugriff auf fremde Partie');
$a=accountRow($playerId);$revision=$a['revision'];request('users.php',['csrf'=>$adminCsrf,'id'=>$playerId,'revision'=>$revision,'action'=>'status']);ok((int)accountRow($playerId)['disabled']===1,'Konto sperren');
$cookie=$playerJar;[$code]=request('api.php');ok($code===400,'Sperrung entzieht bestehende Sitzung');
$cookie=$adminJar;[, $body]=request('users.php',['csrf'=>$adminCsrf,'id'=>$playerId,'revision'=>$revision,'action'=>'status']);ok(str_contains($body,'inzwischen geändert')&&(int)accountRow($playerId)['disabled']===1,'Veraltetes Verwaltungsformular wird abgewiesen');
$a=accountRow($playerId);request('users.php',['csrf'=>$adminCsrf,'id'=>$playerId,'revision'=>$a['revision'],'action'=>'status']);ok((int)accountRow($playerId)['disabled']===0,'Konto entsperren');
$pCsrf=loginAccount($playerJar,'Testspieler',$playerPass);$cookie=$adminJar;$a=accountRow($playerId);request('users.php',['csrf'=>$adminCsrf,'id'=>$playerId,'revision'=>$a['revision'],'action'=>'revoke']);$cookie=$playerJar;[$code]=request('api.php');ok($code===400,'Expliziter Sitzungswiderruf wirkt bei nächster Anfrage');
$pCsrf=loginAccount($playerJar,'Testspieler',$playerPass);$newPass=bin2hex(random_bytes(20));[, $body]=request('profile.php',['csrf'=>$pCsrf,'action'=>'password','current'=>'wrong-password','value'=>$newPass,'confirm'=>$newPass]);ok(str_contains($body,'Aktuelles Passwort prüfen'),'Passwortwechsel benötigt aktuelles Passwort');
[$code]=request('profile.php',['action'=>'name','current'=>$playerPass,'value'=>'Verboten']);ok(accountRow($playerId)['name']==='Testspieler','Profiländerung ohne CSRF verweigert');
$secondJar=$dir.'/cookies-player-second.txt';loginAccount($secondJar,'Testspieler',$playerPass);$cookie=$playerJar;
[, $body]=request('profile.php',['csrf'=>$pCsrf,'action'=>'password','current'=>$playerPass,'value'=>$newPass,'confirm'=>$newPass]);$pCsrf=tokenFrom($body);ok(str_contains($body,'Profil gespeichert')&&password_verify($newPass,accountRow($playerId)['password']),'Passwortwechsel speichert neuen Hash');
$cookie=$secondJar;[$code]=request('api.php');ok($code===400,'Passwortwechsel widerruft andere Sitzungen');$cookie=$playerJar;[$code]=request('api.php');ok($code===200,'Eigene erneuerte Sitzung bleibt nach Passwortwechsel nutzbar');
[, $body]=request('profile.php',['csrf'=>$pCsrf,'action'=>'name','current'=>$newPass,'value'=>'NeuerSpieler']);$pCsrf=tokenFrom($body);ok(accountRow($playerId)['name']==='NeuerSpieler','Eigenen Anmeldenamen ändern');
$cookie=$adminJar;$a=accountRow($playerId);request('users.php',['csrf'=>$adminCsrf,'id'=>$playerId,'revision'=>$a['revision'],'action'=>'role','role'=>'admin']);$cookie=$playerJar;[$code]=request('api.php');ok($code===400,'Rollenwechsel widerruft alte Sitzung');
$pCsrf=loginAccount($playerJar,'NeuerSpieler',$newPass);[$code]=request('users.php');ok($code===200,'Neu angemeldeter Administrator erhält neue Rolle');
$cookie=$adminJar;$a=accountRow($playerId);request('users.php',['csrf'=>$adminCsrf,'id'=>$playerId,'revision'=>$a['revision'],'action'=>'role','role'=>'player']);$cookie=$playerJar;[$code]=request('users.php');ok($code===403,'Herabstufung entzieht laufenden Adminzugriff');
$cookie=$adminJar;$log=$pdo->query('SELECT action FROM `'.$c['prefix'].'audit`')->fetchAll(PDO::FETCH_COLUMN);ok(in_array('user.role:'.$playerId,$log,true)&&in_array('profile.password:'.$playerId,$log,true),'Administrative und Profilaktionen protokolliert');
ok(!str_contains(implode(' ',$log),$newPass)&&!str_contains(implode(' ',$log),$playerPass),'Audit enthält keine Passwörter');
// Setup-Prüfungen erwarten einen ersten Administrator; Spieler bleibt als Nachweis erhalten.
$csrf=$adminCsrf;
