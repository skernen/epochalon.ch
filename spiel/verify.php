<?php
require __DIR__.'/private/bootstrap.php';require_once __DIR__.'/private/registration.php';
if(!is_file(__DIR__.'/private/installed.json')){header('Location: setup.php');exit;}
$done=false;$msg='Bestätige hier deine E-Mail-Adresse. Der Link ist ab der Registrierung eine Stunde gültig.';
try{registrationCleanup();if($_SERVER['REQUEST_METHOD']==='POST'){csrf();confirmRegistration($_POST['confirmation']??'');$done=true;$msg='Deine E-Mail-Adresse ist bestätigt. Du kannst dich jetzt mit deinem Spielernamen und Passwort anmelden.';}}
catch(Throwable $e){$msg=$e instanceof RuntimeException&&!($e instanceof PDOException)?$e->getMessage():'Die Bestätigung ist derzeit nicht möglich. Bitte später erneut versuchen.';}
page('E-Mail-Adresse bestätigen','<p role="status">'.esc($msg).'</p>'.($done?'':'<form method="post">'.token().'<label>Bestätigungscode<input id="confirmation" name="confirmation" pattern="[a-f0-9]{64}" maxlength="64" required autocomplete="off"></label><p>Der Code wird aus deinem Link übernommen. Ohne JavaScript kannst du den Teil nach «#token=» aus dem Link hier einfügen.</p><button>E-Mail-Adresse bestätigen</button></form><script src="assets/verify-email.js"></script>').'<p><a href="index.php">Zur Anmeldung</a> · <a href="register.php">Erneut registrieren</a></p>');
