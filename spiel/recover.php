<?php
require __DIR__.'/private/bootstrap.php';require __DIR__.'/private/recovery.php';require __DIR__.'/private/preflight.php';$msg='';
try{
 if($_SERVER['REQUEST_METHOD']==='POST'){
  csrf();
  if(isset($_POST['challenge']))$_SESSION['recoverOwner']=['file'=>'owner-'.bin2hex(random_bytes(12)).'.txt','secret'=>bin2hex(random_bytes(32)),'expires'=>time()+900];
  if(isset($_POST['verify'])){$o=$_SESSION['recoverOwner']??null;if(!$o||$o['expires']<time()||!is_file(__DIR__.'/private/'.$o['file'])||!hash_equals($o['secret'],trim(file_get_contents(__DIR__.'/private/'.$o['file']))))throw new RuntimeException('Besitznachweis fehlt oder ist abgelaufen.');assertPrivateProtection();unlink(__DIR__.'/private/'.$o['file']);unset($_SESSION['recoverOwner']);$_SESSION['recoverUntil']=time()+600;}
  if(isset($_POST['recover'])){
   if(($_SESSION['recoverUntil']??0)<time())throw new RuntimeException('Neuer FTP-Besitznachweis erforderlich.');assertPrivateProtection();accountPassword($_POST['password']??'');if(($_POST['password']??'')!==($_POST['confirm']??''))throw new RuntimeException('Passwörter stimmen nicht überein.');
   db()->beginTransaction();try{$m=query('SELECT locked FROM '.table('meta').' WHERE id=1 FOR UPDATE')->fetchColumn();if((int)$m!==1)throw new RuntimeException('Nur abgeschlossene Installationen können wiederhergestellt werden.');$uid=query('SELECT id FROM '.table('users').' WHERE name=? AND role=? FOR UPDATE',[$_POST['name']??'','admin'])->fetchColumn();if(!$uid)throw new RuntimeException('Vorhandenes Administratorkonto nicht gefunden. Es wird kein neues Konto angelegt.');query('UPDATE '.table('users').' SET revision=revision+1');query('UPDATE '.table('users').' SET password=?,disabled=0 WHERE id=?',[password_hash($_POST['password'],PASSWORD_DEFAULT),$uid]);revokeResetTokens((int)$uid);accountAudit((int)$uid,'admin.recovery',(int)$uid);db()->commit();$_SESSION=[];session_regenerate_id(true);header('Location: index.php');exit;}finally{if(db()->inTransaction())db()->rollBack();}
  }
 }
}catch(Throwable $e){$msg=$e instanceof RuntimeException&&!($e instanceof PDOException)?$e->getMessage():'Wiederherstellung nicht möglich. Ursprüngliche DB-Konfiguration und Hosting-Rechte prüfen.';}
$body='<p>'.esc($msg).'</p><p>Nur für den Betreiber mit FTP-Zugriff. Setup bleibt gesperrt. Ursprüngliche config.php muss vorhanden sein.</p><form method="post">'.token().'<button name="challenge">Neuen FTP-Besitznachweis erzeugen</button></form>';
if(isset($_SESSION['recoverOwner'])){$o=$_SESSION['recoverOwner'];$body.='<p>Datei <strong>'.esc($o['file']).'</strong> mit folgendem Inhalt per FTP nach private/ laden:</p><pre>'.esc($o['secret']).'</pre><form method="post">'.token().'<button name="verify">Nachweis prüfen und löschen</button></form>';}
if(($_SESSION['recoverUntil']??0)>time())$body.='<form method="post">'.token().'<label>Vorhandener Administratorname<input name="name" required autocomplete="username"></label><label>Neues Passwort<input type="password" name="password" required autocomplete="new-password"></label><label>Wiederholen<input type="password" name="confirm" required autocomplete="new-password"></label><p>Alle bestehenden Sitzungen werden widerrufen. Wiederherstellung wird protokolliert.</p><button name="recover">Administrator wiederherstellen</button></form>';
page('Administrator wiederherstellen',$body);
