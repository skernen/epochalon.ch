<?php
declare(strict_types=1);
require_once __DIR__.'/preflight.php';
function withMaintenanceLock(callable $work):mixed {
    $file=fopen(__DIR__.'/setup.lock','c');if(!$file||!flock($file,LOCK_EX|LOCK_NB)){if($file)fclose($file);throw new RuntimeException('Eine andere Wartung läuft bereits. Kurz warten und erneut versuchen.');}
    $c=config();$name='epochalon:'.substr(hash('sha256',$c['database'].'/'.$c['prefix']),0,48);$locked=false;
    try{if((int)query('SELECT GET_LOCK(?,0)',[$name])->fetchColumn()!==1)throw new RuntimeException('Eine andere Wartung oder Installation arbeitet an dieser Datenbank.');$locked=true;return $work();}
    finally{try{if($locked)query('SELECT RELEASE_LOCK(?)',[$name]);}finally{flock($file,LOCK_UN);fclose($file);}}
}
function assertServiceReady():array {
    $package=verifyPackage();validateContent();
    if((int)query('SELECT version FROM '.table('meta').' WHERE id=1')->fetchColumn()!==1)throw new RuntimeException('Unbekannte Schemaversion. Wartung bleibt aktiv; vorheriges Paket und Sicherung wiederherstellen.');
    assertPrivateProtection();return $package;
}
function setMaintenanceMode(bool $desired):bool {
    return withMaintenanceLock(function()use($desired){
        db()->beginTransaction();try{query('SELECT id FROM '.table('meta').' WHERE id=1 FOR UPDATE');$u=admin();$active=(bool)query('SELECT maintenance FROM '.table('meta').' WHERE id=1')->fetchColumn();
            if(!$desired)assertServiceReady();if($active!==$desired){query('UPDATE '.table('meta').' SET maintenance=? WHERE id=1',[$desired?1:0]);accountAudit((int)$u['id'],$desired?'maintenance.start':'maintenance.stop',(int)$u['id']);}db()->commit();return $desired;
        }finally{if(db()->inTransaction())db()->rollBack();}
    });
}
