<?php
require __DIR__.'/private/bootstrap.php';require_once __DIR__.'/private/email-recovery.php';
if(!is_file(__DIR__.'/private/installed.json')){header('Location: setup.php');exit;}
$msg='';
if($_SERVER['REQUEST_METHOD']==='POST'){
    try{csrf();$valid=true;}catch(Throwable $e){$valid=false;$msg='Sitzung abgelaufen. Bitte erneut versuchen.';}
    if($valid){try{requestEmailReset($_POST['email']??'');}catch(Throwable $e){}$msg='Falls diese Adresse zu einem aktiven Konto mit bestätigter E-Mail-Adresse gehört, erhältst du einen Link zum Zurücksetzen. Er gilt 15 Minuten. Prüfe auch deinen Spamordner.';}
}
page('Passwort vergessen','<p role="status">'.esc($msg).'</p><p>Gib die bei Epochalon bestätigte E-Mail-Adresse ein. Erst beim Setzen eines neuen Passworts werden bestehende Anmeldungen beendet.</p><form method="post">'.token().'<label>E-Mail-Adresse<input name="email" type="email" maxlength="254" required autocomplete="email"></label><button>Link zum Zurücksetzen anfordern</button></form><p>Für ältere Konten ohne bestätigte E-Mail-Adresse kann dein Administrator nach Identitätsprüfung einen <a href="reset.php">Einmalcode ausstellen</a>.</p><p><a href="index.php">Zur Anmeldung</a></p>');
