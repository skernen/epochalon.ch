<?php
declare(strict_types=1);
require_once __DIR__.'/accounts.php';

// Optionale, versionierte Erweiterung des unveränderten Kernschemas 1.
function registrationSchema(): string {
    return 'email_key CHAR(64) PRIMARY KEY,email VARCHAR(254) NOT NULL,name VARCHAR(60) NOT NULL,password VARCHAR(255) NOT NULL,token_hash CHAR(64) NULL UNIQUE,expires INT NOT NULL,user_id INT NOT NULL DEFAULT 0,INDEX(name),INDEX(user_id),INDEX(expires)';
}
function registrationReady(): bool {
    return (bool)query('SELECT COUNT(*) FROM information_schema.tables WHERE table_schema=DATABASE() AND table_name=?',[config()['prefix'].'registrations'])->fetchColumn();
}
function migrateRegistration(): void {
    query('CREATE TABLE IF NOT EXISTS '.table('registrations').' ('.registrationSchema().') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci');
    $columns=query('SHOW COLUMNS FROM '.table('registrations'))->fetchAll(PDO::FETCH_COLUMN);
    if($columns!==['email_key','email','name','password','token_hash','expires','user_id'])throw new RuntimeException('Die Registrierungstabelle hat eine unerwartete Struktur. Wartung beibehalten und bisheriges Paket wiederherstellen.');
}
function registrationCleanup(): void {
    if(registrationReady())query('DELETE FROM '.table('registrations').' WHERE user_id=0 AND expires<=?',[time()]);
}
function registrationEmail(string $email): string {
    $email=strtolower(trim($email));
    if(strlen($email)>254||!filter_var($email,FILTER_VALIDATE_EMAIL)||preg_match('/[\r\n]/',$email))throw new RuntimeException('Bitte eine gültige E-Mail-Adresse eingeben.');
    return $email;
}
function registrationBaseUrl(array $c): string {
    // Nie den vom Besucher kontrollierten Host-Header für Bestätigungslinks verwenden.
    $from=registrationEmail($c['from_email']??'');$domain=substr($from,strrpos($from,'@')+1);
    $base=$c['public_url']??('https://'.$domain.rtrim(str_replace('\\','/',dirname($_SERVER['SCRIPT_NAME']??'/spiel/register.php')),'/').'/');
    $p=parse_url($base);
    if(!$p||!isset($p['host'])||isset($p['user'])||isset($p['pass'])||isset($p['query'])||isset($p['fragment'])||!in_array($p['scheme']??'',['https','http'],true)||(($p['scheme']??'')!=='https'&&!in_array($p['host'],['localhost','127.0.0.1','::1'],true))||preg_match('/[\r\n]/',$base))throw new RuntimeException('Öffentliche Spieladresse in private/mail.php prüfen.');
    return rtrim($base,'/').'/';
}
function registrationRateLimit(): void {
    $key=hash('sha256','registration:'.($_SERVER['REMOTE_ADDR']??''));
    query('INSERT INTO '.table('attempts').' (key_hash,attempts,expires) VALUES (?,1,?) ON DUPLICATE KEY UPDATE attempts=IF(expires<=UNIX_TIMESTAMP(),1,attempts+1),expires=IF(expires<=UNIX_TIMESTAMP(),VALUES(expires),expires)',[$key,time()+3600]);
    if((int)query('SELECT attempts FROM '.table('attempts').' WHERE key_hash=?',[$key])->fetchColumn()>5)throw new RuntimeException('Zu viele Registrierungsversuche. Bitte in einer Stunde erneut versuchen.');
}
function requestRegistration(string $name,string $email,string $password): void {
    if(!registrationReady())throw new RuntimeException('Die Registrierung wird vorbereitet. Bitte später erneut versuchen.');
    registrationRateLimit();$name=accountName($name);accountPassword($password);$email=registrationEmail($email);
    $c=mailConfiguration();if(($c['enabled']??false)!==true)throw new RuntimeException('Der E-Mail-Versand ist noch nicht eingerichtet. Bitte später erneut versuchen.');
    $base=registrationBaseUrl($c);$mailer=createSystemMailer($c,$email);
    $token=bin2hex(random_bytes(32));$hash=hash('sha256',$token);$emailKey=hash('sha256',$email);$passwordHash=password_hash($password,PASSWORD_DEFAULT);
    db()->beginTransaction();try{
        $meta=query('SELECT maintenance,locked FROM '.table('meta').' WHERE id=1 FOR UPDATE')->fetch(PDO::FETCH_ASSOC);
        if(!$meta||!$meta['locked']||$meta['maintenance'])throw new RuntimeException('Die Registrierung ist während der Wartung nicht verfügbar.');
        query('DELETE FROM '.table('registrations').' WHERE user_id=0 AND expires<=?',[time()]);
        $exists=query('SELECT id FROM '.table('users').' WHERE name=?',[$name])->fetchColumn();
        $reserved=query('SELECT email_key FROM '.table('registrations').' WHERE email_key=? OR (name=? AND user_id=0)',[$emailKey,$name])->fetchColumn();
        // Gleiche öffentliche Antwort bei bereits benutzten Namen/Adressen; keine erneute Mail.
        if($exists||$reserved){db()->commit();return;}
        query('INSERT INTO '.table('registrations').' (email_key,email,name,password,token_hash,expires,user_id) VALUES (?,?,?,?,?,?,0)',[$emailKey,$email,$name,$passwordHash,$hash,time()+3600]);
        db()->commit();
    }finally{if(db()->inTransaction())db()->rollBack();}
    $url=$base.'verify.php#token='.$token;
    try{setEpochalonMail($mailer,'Bestätige deine E-Mail-Adresse',"Hallo ".$name.",\n\nBestätige deine Registrierung bei Epochalon. Der Link ist eine Stunde gültig. Erst nach deiner Bestätigung kannst du dich anmelden. Ohne Bestätigung wird deine Anmeldung nach Ablauf gelöscht.\n\nFalls du dich nicht registriert hast, kannst du diese Nachricht ignorieren.",'E-Mail-Adresse bestätigen',$url);if(!$mailer->send())throw new RuntimeException('SMTP fehlgeschlagen.');}
    catch(Throwable $e){query('DELETE FROM '.table('registrations').' WHERE email_key=? AND token_hash=? AND user_id=0',[$emailKey,$hash]);throw new RuntimeException('Die Bestätigungsmail konnte nicht versandt werden. Bitte später erneut versuchen.');}
}
function confirmRegistration(string $token): void {
    if(!preg_match('/^[a-f0-9]{64}$/D',$token))throw new RuntimeException('Der Bestätigungslink ist ungültig oder abgelaufen. Bitte erneut registrieren.');
    if(!registrationReady())throw new RuntimeException('Die Registrierung ist derzeit nicht verfügbar.');
    db()->beginTransaction();try{
        $meta=query('SELECT maintenance FROM '.table('meta').' WHERE id=1 FOR UPDATE')->fetch(PDO::FETCH_ASSOC);
        if(!$meta||$meta['maintenance'])throw new RuntimeException('Bitte die Bestätigung nach der Wartung erneut versuchen.');
        $r=query('SELECT * FROM '.table('registrations').' WHERE token_hash=? AND user_id=0 FOR UPDATE',[hash('sha256',$token)])->fetch(PDO::FETCH_ASSOC);
        if(!$r||(int)$r['expires']<=time())throw new RuntimeException('Der Bestätigungslink ist ungültig oder abgelaufen. Bitte erneut registrieren.');
        if(query('SELECT id FROM '.table('users').' WHERE name=?',[$r['name']])->fetchColumn())throw new RuntimeException('Der gewählte Name ist inzwischen vergeben. Bitte nach Ablauf erneut registrieren.');
        query('INSERT INTO '.table('users').' (name,password,role) VALUES (?,?,?)',[$r['name'],$r['password'],'player']);$id=(int)db()->lastInsertId();
        query('UPDATE '.table('registrations').' SET user_id=?,password=?,token_hash=NULL,expires=0 WHERE email_key=?',[$id,'',$r['email_key']]);
        query('INSERT INTO '.table('audit').' (actor,action) VALUES (?,?)',[$id,'registration.confirm:'.$id]);db()->commit();
    }finally{if(db()->inTransaction())db()->rollBack();}
}
