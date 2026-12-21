<?php
declare(strict_types=1);
require_once __DIR__.'/mail-service.php';

function accountName(string $name): string {
    $name=trim($name);
    if(!preg_match('/^[\p{L}\p{N}_ -]{3,60}$/uD',$name))throw new RuntimeException('Name: 3–60 Buchstaben, Ziffern, Leerzeichen, Bindestriche oder Unterstriche.');
    return $name;
}
function accountPassword(string $password): void {
    if(strlen($password)<12||strlen($password)>72||str_contains($password,"\0"))throw new RuntimeException('Passwort: 12–72 UTF-8-Bytes verwenden.');
}
function accountAudit(int $actor,string $action,int $target): void {
    query('INSERT INTO '.table('audit').' (actor,action) VALUES (?,?)',[$actor,$action.':'.$target]);
    scheduleSystemMail((int)db()->lastInsertId(),$action,$actor,$target);
}
function revokeResetTokens(int $id): void {
    query("DELETE FROM ".table('attempts')." WHERE (key_hash LIKE 'r:%' OR key_hash LIKE 'e:%') AND attempts=?",[$id]);
}
function createPlayer(string $name,string $password): void {
    $name=accountName($name);accountPassword($password);$hash=password_hash($password,PASSWORD_DEFAULT);
    db()->beginTransaction();
    try {
        query('SELECT id FROM '.table('meta').' WHERE id=1 FOR UPDATE');$actor=admin();
        query('INSERT INTO '.table('users').' (name,password,role) VALUES (?,?,?)',[$name,$hash,'player']);
        accountAudit((int)$actor['id'],'user.create',(int)db()->lastInsertId());db()->commit();
    } finally {if(db()->inTransaction())db()->rollBack();}
}
function manageAccount(int $id,int $expected,string $action,?string $role=null): void {
    if(!in_array($action,['status','role','revoke'],true)||($action==='role'&&!in_array($role,['admin','player'],true)))throw new RuntimeException('Ungültige Kontoaktion.');
    db()->beginTransaction();
    try {
        // Gemeinsame Sperre serialisiert Rollen-/Statuswechsel einschliesslich des letzten Administrators.
        query('SELECT id FROM '.table('meta').' WHERE id=1 FOR UPDATE');$actor=admin();
        $target=query('SELECT * FROM '.table('users').' WHERE id=? FOR UPDATE',[$id])->fetch(PDO::FETCH_ASSOC);
        if(!$target||(int)$target['revision']!==$expected)throw new RuntimeException('Konto wurde inzwischen geändert. Seite neu laden.');
        $disabled=(int)$target['disabled'];$nextRole=$target['role'];
        if($action==='status')$disabled=1-$disabled;
        if($action==='role')$nextRole=$role;
        if($target['role']==='admin'&&!(int)$target['disabled']&&($disabled||$nextRole!=='admin')) {
            $active=query('SELECT id FROM '.table('users').' WHERE role=? AND disabled=0 FOR UPDATE',['admin'])->fetchAll(PDO::FETCH_COLUMN);
            if(count($active)<=1)throw new RuntimeException('Der letzte aktive Administrator muss erhalten bleiben.');
        }
        query('UPDATE '.table('users').' SET role=?,disabled=?,revision=revision+1 WHERE id=?',[$nextRole,$disabled,$id]);
        revokeResetTokens($id);
        accountAudit((int)$actor['id'],'user.'.$action,$id);db()->commit();
    } finally {if(db()->inTransaction())db()->rollBack();}
}
function updateProfile(string $action,string $oldPassword,string $value): void {
    $u=user();$key=hash('sha256','profile:'.$u['id']);
    $a=query('SELECT attempts,expires FROM '.table('attempts').' WHERE key_hash=?',[$key])->fetch(PDO::FETCH_ASSOC);
    if($a&&$a['expires']>time()&&$a['attempts']>=8)throw new RuntimeException('Änderung derzeit nicht möglich. In 15 Minuten erneut versuchen.');
    query('INSERT INTO '.table('attempts').' (key_hash,attempts,expires) VALUES (?,1,?) ON DUPLICATE KEY UPDATE attempts=IF(expires<UNIX_TIMESTAMP(),1,attempts+1),expires=VALUES(expires)',[$key,time()+900]);
    if($action==='password'){accountPassword($value);$newValue=password_hash($value,PASSWORD_DEFAULT);}
    elseif($action==='name')$newValue=accountName($value);
    else throw new RuntimeException('Ungültige Profilaktion.');
    db()->beginTransaction();
    try {
        query('SELECT id FROM '.table('meta').' WHERE id=1 FOR UPDATE');$u=user();
        $stored=query('SELECT password FROM '.table('users').' WHERE id=? FOR UPDATE',[$u['id']])->fetchColumn();
        if(!password_verify($oldPassword,$stored))throw new RuntimeException('Änderung nicht möglich. Aktuelles Passwort prüfen.');
        if($action==='password'){query('UPDATE '.table('users').' SET password=?,revision=revision+1 WHERE id=?',[$newValue,$u['id']]);revokeResetTokens((int)$u['id']);}
        else query('UPDATE '.table('users').' SET name=?,revision=revision+1 WHERE id=?',[$newValue,$u['id']]);
        accountAudit((int)$u['id'],'profile.'.$action,(int)$u['id']);query('DELETE FROM '.table('attempts').' WHERE key_hash=?',[$key]);db()->commit();
        session_regenerate_id(true);$_SESSION['revision']=(int)$u['revision']+1;$_SESSION['csrf']=bin2hex(random_bytes(32));
    } finally {if(db()->inTransaction())db()->rollBack();}
}
