<?php
declare(strict_types=1);
require_once __DIR__.'/accounts.php';
function reauthenticate(string $password): array {
    $u=user();$key=hash('sha256','reauth:'.$u['id']);
    $a=query('SELECT * FROM '.table('attempts').' WHERE key_hash=?',[$key])->fetch(PDO::FETCH_ASSOC);
    if($a&&$a['expires']>time()&&$a['attempts']>=8)throw new RuntimeException('Zu viele Versuche. In 15 Minuten erneut versuchen.');
    query('INSERT INTO '.table('attempts').' (key_hash,attempts,expires) VALUES (?,1,?) ON DUPLICATE KEY UPDATE attempts=IF(expires<UNIX_TIMESTAMP(),1,attempts+1),expires=VALUES(expires)',[$key,time()+900]);
    $hash=query('SELECT password FROM '.table('users').' WHERE id=?',[$u['id']])->fetchColumn();
    if(!password_verify($password,$hash))throw new RuntimeException('Erneute Anmeldung fehlgeschlagen.');
    query('DELETE FROM '.table('attempts').' WHERE key_hash=?',[$key]);return $u;
}
function resetKey(string $code): string {return 'r:'.substr(hash('sha256',$code),0,62);}
function issueReset(int $id,string $password): string {
    $u=reauthenticate($password);admin();$code=bin2hex(random_bytes(32));
    db()->beginTransaction();try{
        query('SELECT id FROM '.table('meta').' WHERE id=1 FOR UPDATE');admin();
        $target=query('SELECT id FROM '.table('users').' WHERE id=? AND disabled=0 FOR UPDATE',[$id])->fetchColumn();if(!$target)throw new RuntimeException('Konto nicht verfügbar.');
        revokeResetTokens($id);
        query('INSERT INTO '.table('attempts').' (key_hash,attempts,expires) VALUES (?,?,?)',[resetKey($code),$id,time()+900]);
        query('UPDATE '.table('users').' SET revision=revision+1 WHERE id=?',[$id]);accountAudit((int)$u['id'],'reset.issue',$id);db()->commit();return $code;
    }finally{if(db()->inTransaction())db()->rollBack();}
}
function consumeReset(string $code,string $name,string $password): void {
    accountPassword($password);$hash=password_hash($password,PASSWORD_DEFAULT);
    $key=hash('sha256','reset-attempt:'.($_SERVER['REMOTE_ADDR']??''));$a=query('SELECT * FROM '.table('attempts').' WHERE key_hash=?',[$key])->fetch(PDO::FETCH_ASSOC);
    if($a&&$a['expires']>time()&&$a['attempts']>=8)throw new RuntimeException('Rücksetzung nicht möglich. Später erneut versuchen.');
    query('INSERT INTO '.table('attempts').' (key_hash,attempts,expires) VALUES (?,1,?) ON DUPLICATE KEY UPDATE attempts=IF(expires<UNIX_TIMESTAMP(),1,attempts+1),expires=VALUES(expires)',[$key,time()+900]);
    db()->beginTransaction();try{
        query('SELECT id FROM '.table('meta').' WHERE id=1 FOR UPDATE');
        $token=query('SELECT attempts FROM '.table('attempts').' WHERE key_hash=? AND expires>? FOR UPDATE',[resetKey($code),time()])->fetchColumn();
        $u=$token?query('SELECT id FROM '.table('users').' WHERE id=? AND name=? AND disabled=0 FOR UPDATE',[$token,$name])->fetchColumn():false;
        if(!$u)throw new RuntimeException('Rücksetzung nicht möglich. Code, Gültigkeit und Kontoname prüfen.');
        query('UPDATE '.table('users').' SET password=?,revision=revision+1 WHERE id=?',[$hash,$u]);
        revokeResetTokens((int)$u);query('DELETE FROM '.table('attempts').' WHERE key_hash=?',[$key]);accountAudit((int)$u,'reset.consume',(int)$u);db()->commit();
    }finally{if(db()->inTransaction())db()->rollBack();}
}
