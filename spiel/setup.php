<?php
require __DIR__.'/private/bootstrap.php';require __DIR__.'/private/install.php';require __DIR__.'/private/preflight.php';
$error='';$result='';
try {
    if(is_file(__DIR__.'/private/installed.json')) {page('Installation gesperrt','<p>Die Installation ist abgeschlossen. <a href="index.php">Zur Anmeldung</a></p>');exit;}
    if($_SERVER['REQUEST_METHOD']==='POST') {
        csrf();
        if(isset($_POST['challenge'])) {$_SESSION['owner']=['secret'=>bin2hex(random_bytes(32)),'expires'=>time()+900,'file'=>'owner-'.bin2hex(random_bytes(12)).'.txt'];}
        if(isset($_POST['verify'])) {$o=$_SESSION['owner']??null;if(!$o||$o['expires']<time()||!is_file(__DIR__.'/private/'.$o['file'])||!hash_equals($o['secret'],trim(file_get_contents(__DIR__.'/private/'.$o['file']))))throw new RuntimeException('Besitznachweis fehlt oder ist abgelaufen.');unlink(__DIR__.'/private/'.$o['file']);unset($_SESSION['owner']);$_SESSION['ownerUntil']=time()+1800;}
        if(isset($_POST['check'])){$checks=preflight();$result='Prüfung erfolgreich: '.$checks['files'].' Paketdateien und '.$checks['assets'].' Motive geprüft. HTTP-Zugriffsschutz wirksam. PHP-Limits: memory_limit '.ini_get('memory_limit').', max_execution_time '.ini_get('max_execution_time').' s, upload_max_filesize '.ini_get('upload_max_filesize').'.';}
        if(isset($_POST['configure'])){saveDatabaseConfig($_POST);header('Location: setup.php');exit;}
        if(isset($_POST['install'])) {
            assertOwner();
            if(!isset($_POST['protected']))throw new RuntimeException('Webzugriffsschutz zuerst im Browser prüfen.');
            preflight();if(!is_file(__DIR__.'/private/config.php'))throw new RuntimeException('Bitte zuerst die Datenbankverbindung einrichten.');
            if(installStep($_POST['name']??null,$_POST['password']??null)){unset($_SESSION['ownerUntil']);header('Location: index.php');exit;}
            $result='Prüfpunkt gespeichert. Mit «Installation fortsetzen» geht es weiter. Die Seite kann geschlossen und später erneut geöffnet werden.';
        }
    }
}catch(Throwable $e){$error=$e instanceof RuntimeException&&!($e instanceof PDOException)?$e->getMessage():'Datenbankprüfung fehlgeschlagen. Zugangsdaten und Rechte im Hosting-Panel prüfen. Prüfpunkt und Tabellen erhalten, danach erneut fortsetzen.';}
$body='<p>Schritt 1: FTP-Besitz nachweisen. Vorher werden keine Datenbankänderungen vorgenommen.</p><p class="error">'.esc($error).'</p><form method="post">'.token().'<button name="challenge">Neuen Einmalnachweis erzeugen</button></form>';
if(isset($_SESSION['owner'])){$o=$_SESSION['owner'];$body.='<p>Erstelle lokal eine Textdatei namens <strong>'.esc($o['file']).'</strong>, lade sie per FTP nach <code>spiel/private/</code>. Inhalt (15 Minuten gültig):</p><pre>'.esc($o['secret']).'</pre><form method="post">'.token().'<button name="verify">Datei prüfen und löschen</button></form>';}
if(($_SESSION['ownerUntil']??0)>time()){
    $j=installJournal();
    $body.='<h2>Umgebung und Installation</h2><p>'.esc($result).'</p><form method="post">'.token().'<button name="check">Paket und Umgebung erneut prüfen</button></form><p><a href="private/protection-test.txt" target="_blank" rel="noopener">Harmlosen Schutztest öffnen</a>: Es muss HTTP 403 erscheinen.</p>';
    if(!is_file(__DIR__.'/private/config.php')){
        $body.='<h2>Datenbankverbindung</h2><p>Daten aus dem Hosting-Panel eintragen. Die Verbindung wird vor der Speicherung geprüft. Das Passwort wird nach einem Fehler nicht erneut angezeigt.</p><form method="post" autocomplete="off">'.token();
        foreach(['host'=>'DB-Host','port'=>'DB-Port','database'=>'Datenbankname','username'=>'DB-Benutzer','password'=>'DB-Passwort','prefix'=>'Tabellenpräfix'] as $field=>$label){$value=['host'=>'localhost','port'=>'3306','prefix'=>'ep_'][$field]??'';$body.='<label>'.esc($label).'<input name="'.$field.'" type="'.($field==='password'?'password':'text').'" value="'.esc($value).'"'.($field==='password'?' autocomplete="new-password"':' required').'></label>';}
        $body.='<button name="configure">Verbindung prüfen und sicher speichern</button></form>';
    }else{
    $body.='<p>Vorhandene Datenbankkonfiguration wird verwendet und bleibt erhalten.</p><form method="post">'.token().'<label><input type="checkbox" name="protected" required> Schutztest zeigt HTTP 403</label>';
    if($j)$body.='<p>Migration 1 · Schritt '.esc($j['step']).' von 9 gespeichert. Der zuerst gewählte Administrator bleibt erhalten.</p><button name="install">Installation fortsetzen</button>';
    else $body.='<label>Administratorname<input name="name" required minlength="3" autocomplete="username"></label><label>Eigenes Passwort<input name="password" type="password" minlength="12" required autocomplete="new-password"></label><button name="install">Inhalte prüfen und Installation beginnen</button>';
    $body.='</form>';
    }
}
page('Browserinstallation · Entwicklungsfassung',$body);
