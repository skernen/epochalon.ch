<?php
require __DIR__.'/private/bootstrap.php';require __DIR__.'/private/accounts.php';
try{$u=user();}catch(Throwable $e){header('Location: index.php');exit;}
$message='';
if($_SERVER['REQUEST_METHOD']==='POST')try{
    csrf();$action=$_POST['action']??'';
    if($action==='password'&&!hash_equals($_POST['value']??'',$_POST['confirm']??''))throw new RuntimeException('Die neuen Passwörter stimmen nicht überein.');
    updateProfile($action,$_POST['current']??'',$_POST['value']??'');$u=user();$message='Profil gespeichert. Andere Sitzungen wurden abgemeldet.';
}catch(Throwable $e){$message=$e instanceof PDOException?'Änderung nicht möglich. Name eventuell bereits vergeben.':($e instanceof RuntimeException?$e->getMessage():'Änderung nicht möglich.');}
$body='<p role="status">'.esc($message).'</p><p>Angemeldet als '.esc($u['name']).' · '.($u['role']==='admin'?'Administrator':'Spieler').'</p>';
foreach(['name'=>'Anmeldenamen ändern','password'=>'Passwort ändern'] as $action=>$label){
    $body.='<h2>'.$label.'</h2><form method="post">'.token().'<input type="hidden" name="action" value="'.$action.'"><label>Aktuelles Passwort<input name="current" type="password" required autocomplete="current-password"></label><label>'.($action==='name'?'Neuer Anmeldename':'Neues Passwort (12–72 UTF-8-Bytes)').'<input name="value" type="'.($action==='name'?'text':'password').'" required autocomplete="'.($action==='name'?'username':'new-password').'"></label>';
    if($action==='password')$body.='<label>Neues Passwort wiederholen<input name="confirm" type="password" required autocomplete="new-password"></label>';
    $body.='<button>Speichern und andere Sitzungen abmelden</button></form>';
}
page('Dein Profil',$body);
