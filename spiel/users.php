<?php
require __DIR__.'/private/bootstrap.php';require __DIR__.'/private/accounts.php';
try{$actor=admin();}catch(Throwable $e){http_response_code(403);page('Konten','<p>Zugriff verweigert.</p>');exit;}
$message='';
if($_SERVER['REQUEST_METHOD']==='POST')try {
    csrf();$action=$_POST['action']??'';
    if($action==='create'){createPlayer($_POST['name']??'',$_POST['password']??'');$message='Spielerkonto erstellt.';}
    else {manageAccount((int)($_POST['id']??0),(int)($_POST['revision']??0),$action,$_POST['role']??null);$message='Konto gespeichert. Bisherige Sitzungen wurden widerrufen.';if((int)($_POST['id']??0)===(int)$actor['id']){header('Location: index.php');exit;}}
}catch(Throwable $e){$message=$e instanceof PDOException?'Aktion nicht möglich. Name eventuell bereits vergeben.':($e instanceof RuntimeException?$e->getMessage():'Aktion nicht möglich.');}
$body='<a href="admin.php">Zur Verwaltung</a><p role="status">'.esc($message).'</p><p>Jede Status- oder Rollenänderung widerruft alle bisherigen Sitzungen des betroffenen Kontos. Der letzte aktive Administrator ist geschützt.</p><h2>Spielerkonto anlegen</h2><form method="post">'.token().'<input type="hidden" name="action" value="create"><label>Name<input name="name" required autocomplete="username"></label><label>Passwort (12–72 UTF-8-Bytes)<input name="password" type="password" required autocomplete="new-password"></label><button>Konto erstellen</button></form>';
foreach(query('SELECT id,name,role,disabled,revision FROM '.table('users').' ORDER BY id')->fetchAll(PDO::FETCH_ASSOC) as $u){
    $body.='<article><h2>'.esc($u['name']).'</h2><p>'.($u['role']==='admin'?'Administrator':'Spieler').' · '.($u['disabled']?'gesperrt':'aktiv').'</p>';
    $hidden=token().'<input type="hidden" name="id" value="'.esc($u['id']).'"><input type="hidden" name="revision" value="'.esc($u['revision']).'">';
    foreach(['status'=>$u['disabled']?'Entsperren':'Sperren','revoke'=>'Alle Sitzungen widerrufen'] as $a=>$label)$body.='<form method="post">'.$hidden.'<button name="action" value="'.$a.'">'.$label.'</button></form>';
    $body.='<form method="post">'.$hidden.'<label>Rolle<select name="role"><option value="player"'.($u['role']==='player'?' selected':'').'>Spieler</option><option value="admin"'.($u['role']==='admin'?' selected':'').'>Administrator</option></select></label><button name="action" value="role">Rolle speichern</button></form></article>';
}
page('Konten verwalten',$body);
