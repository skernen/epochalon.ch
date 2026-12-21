<?php
require __DIR__.'/private/bootstrap.php';require __DIR__.'/private/content.php';require __DIR__.'/private/accounts.php';require __DIR__.'/private/maintenance-control.php';
try{$u=admin();$msg='';if($_SERVER['REQUEST_METHOD']==='POST'){
    csrf();
    if(isset($_POST['create'])){createPlayer($_POST['name']??'',$_POST['password']??'');$msg='Spielerkonto erstellt.';}
    elseif(isset($_POST['maintenance'])){
        if(!in_array($_POST['maintenance'],['on','off'],true))throw new RuntimeException('Veraltetes Wartungsformular. Seite neu laden.');$active=setMaintenanceMode($_POST['maintenance']==='on');$msg=$active?'Wartungsmodus eingeschaltet.':'Paket und Schema geprüft. Wartungsmodus ausgeschaltet.';
    }else throw new RuntimeException('Ungültige Aktion.');
}
$v=validateContent();$m=query('SELECT maintenance FROM '.table('meta').' WHERE id=1')->fetchColumn();
$packageVersion=json_decode(file_get_contents(__DIR__.'/private/package-manifest.json'),true)['version']??'unbekannt';$msg='Paketversion '.$packageVersion.'. '.$msg;
page('Verwaltung','<p>'.esc($msg).'</p><p><a href="users.php">Konten verwalten</a> · <a href="graphics.php">Grafik- und Leistungstest</a> · <a href="index.php">Cheat-Engine: im Spiel «Testwerkzeuge» öffnen</a> · <a href="profile.php">Dein Profil</a> · <a href="reset-admin.php">Reset-Code ausstellen</a> · <a href="backup.php">Sichern und wiederherstellen</a> · <a href="mail-test.php">System-Mails</a></p><p>Inhaltsprüfung: '.esc(json_encode($v,JSON_UNESCAPED_UNICODE)).'</p><p>Wartungsmodus: '.($m?'aktiv':'aus').'</p><form method="post">'.token().'<button name="maintenance" value="'.($m?'off':'on').'">'.($m?'Wartung geprüft ausschalten':'Wartung einschalten').'</button></form><p>Vor Updates Wartung einschalten, eigene JSON-Sicherung herunterladen und bisherige Dateien per FTP sichern. Neue Dateien ohne config.php, mail.php und lokale Prüfpunkte hochladen. Paketprüfung unter <a href="maintenance.php">Wartung und Paketprüfung</a> durchführen. Bei Fehlern Wartung behalten; bisheriges Paket und Sicherung zurückspielen.</p>');
}catch(Throwable $e){http_response_code(403);page('Verwaltung','<p>'.esc($e instanceof RuntimeException&&!($e instanceof PDOException)?$e->getMessage():'Aktion nicht möglich. Wartung bleibt bei Fehlern eingeschaltet.').'</p><a href="maintenance.php">Wartung und Paketprüfung</a>');}
