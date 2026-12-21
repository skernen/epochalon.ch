<?php
declare(strict_types=1);
require_once __DIR__.'/recovery.php';
require_once __DIR__.'/registration.php';

function emailResetKey(string $token): string {return 'e:'.substr(hash('sha256',$token),0,62);}
function emailResetLimit(string $scope,int $limit,int $seconds): bool {
    $key=hash('sha256','email-reset:'.$scope);
    query('INSERT INTO '.table('attempts').' (key_hash,attempts,expires) VALUES (?,1,?) ON DUPLICATE KEY UPDATE attempts=IF(expires<=UNIX_TIMESTAMP(),1,attempts+1),expires=IF(expires<=UNIX_TIMESTAMP(),VALUES(expires),expires)',[$key,time()+$seconds]);
    return (int)query('SELECT attempts FROM '.table('attempts').' WHERE key_hash=?',[$key])->fetchColumn()<=$limit;
}
function requestEmailReset(string $email): void {
    // Gleiche öffentliche Antwort auch bei unbekannter Adresse, Limits,
    // gesperrtem Konto oder nicht verfügbarem Mailversand.
    if(!emailResetLimit('ip:'.($_SERVER['REMOTE_ADDR']??''),5,3600))return;
    try{$email=registrationEmail($email);}catch(RuntimeException $e){return;}
    if(!registrationReady())return;
    $c=mailConfiguration();if(($c['enabled']??false)!==true)return;
    $base=registrationBaseUrl($c);$token=bin2hex(random_bytes(32));$key=emailResetKey($token);
    db()->beginTransaction();try{
        $meta=query('SELECT maintenance FROM '.table('meta').' WHERE id=1 FOR UPDATE')->fetch(PDO::FETCH_ASSOC);if(!$meta||$meta['maintenance']){db()->commit();return;}
        $u=query('SELECT u.id,u.name FROM '.table('registrations').' r JOIN '.table('users').' u ON u.id=r.user_id WHERE r.email_key=? AND r.user_id>0 AND u.disabled=0',[hash('sha256',$email)])->fetch(PDO::FETCH_ASSOC);
        if(!$u||!emailResetLimit('account:'.$u['id'],3,3600)){db()->commit();return;}
        query("DELETE FROM ".table('attempts')." WHERE key_hash LIKE 'e:%' AND (attempts=? OR expires<=?)",[(int)$u['id'],time()]);
        query('INSERT INTO '.table('attempts').' (key_hash,attempts,expires) VALUES (?,?,?)',[$key,(int)$u['id'],time()+900]);db()->commit();
    }finally{if(db()->inTransaction())db()->rollBack();}
    try{
        $m=createSystemMailer($c,$email);setEpochalonMail($m,'Passwort zurücksetzen',"Hallo ".$u['name'].",\n\nDu kannst für dein Epochalon-Konto ein neues Passwort setzen. Der Link gilt 15 Minuten und kann nur einmal verwendet werden. Bei mehreren Anfragen gilt der zuletzt angeforderte Link.\n\nFalls du diese Anfrage nicht gestellt hast, ignoriere die Nachricht. Dein Passwort und deine Anmeldung bleiben unverändert.",'Neues Passwort setzen',$base.'reset.php#token='.$token);
        if(!$m->send())throw new RuntimeException('SMTP fehlgeschlagen.');
    }catch(Throwable $e){query('DELETE FROM '.table('attempts').' WHERE key_hash=?',[$key]);}
}
function consumeEmailReset(string $token,string $password): void {
    accountPassword($password);
    if(!emailResetLimit('consume:'.($_SERVER['REMOTE_ADDR']??''),8,900))throw new RuntimeException('Zu viele Versuche. Bitte in 15 Minuten erneut versuchen.');
    if(!preg_match('/^[a-f0-9]{64}$/D',$token))throw new RuntimeException('Der Link ist ungültig oder abgelaufen. Bitte einen neuen Link anfordern.');
    $hash=password_hash($password,PASSWORD_DEFAULT);
    db()->beginTransaction();try{
        $meta=query('SELECT maintenance FROM '.table('meta').' WHERE id=1 FOR UPDATE')->fetch(PDO::FETCH_ASSOC);if(!$meta||$meta['maintenance'])throw new RuntimeException('Bitte nach der Wartung erneut versuchen.');
        $id=query('SELECT attempts FROM '.table('attempts').' WHERE key_hash=? AND expires>? FOR UPDATE',[emailResetKey($token),time()])->fetchColumn();
        $u=$id?query('SELECT id FROM '.table('users').' WHERE id=? AND disabled=0 FOR UPDATE',[(int)$id])->fetchColumn():false;
        if(!$u)throw new RuntimeException('Der Link ist ungültig oder abgelaufen. Bitte einen neuen Link anfordern.');
        query('UPDATE '.table('users').' SET password=?,revision=revision+1 WHERE id=?',[$hash,(int)$u]);revokeResetTokens((int)$u);accountAudit((int)$u,'reset.consume',(int)$u);db()->commit();
    }finally{if(db()->inTransaction())db()->rollBack();}
    $_SESSION=[];session_regenerate_id(true);$_SESSION['csrf']=bin2hex(random_bytes(32));
}
