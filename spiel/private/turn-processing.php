<?php
declare(strict_types=1);
// Ein Browserauftrag, weiterhin ein atomar gespeicherter Prüfpunkt je KI-Teilschritt.
function turnAcknowledgement(array $s):array{return ['background'=>true,'phase'=>$s['phase'],'turn'=>$s['turn'],'version'=>$s['version']];}
function processBackgroundTurn(array $user,array $p):array {
    $id=(int)($p['game']??0);$cid=$p['commandId']??'';$version=$p['version']??null;
    if(!is_string($cid)||!preg_match('/^[a-zA-Z0-9-]{16,64}$/D',$cid)||!is_int($version))throw new RuntimeException('Ungültiger Rundenauftrag.');
    $database=db();$statements=[];$cachedState=null;
    // Nur innerhalb dieser Anfrage wiederverwenden: keine geteilten Cursor und
    // kein Wiederverwenden von Spielständen ohne erneute Sperr-/Versionsprüfung.
    $run=function(string $sql,array $params)use($database,&$statements){
        if(!isset($statements[$sql]))$statements[$sql]=$database->prepare($sql);
        else $statements[$sql]->closeCursor();
        $statements[$sql]->execute($params);return $statements[$sql];
    };
    for($step=0;$step<16;$step++){
        $key=hash('sha256','background-turn:'.$cid.':'.$step);
        db()->beginTransaction();
        $columns=$cachedState===null?'*':'version,archived,SHA2(state,256) AS state_hash';
        $g=$run('SELECT '.$columns.' FROM '.table('games').' WHERE id=? AND owner=? FOR UPDATE',[$id,$user['id']])->fetch(PDO::FETCH_ASSOC);
        if(!$g)throw new RuntimeException('Partie nicht verfügbar.');
        $receipt=$run('SELECT receipt FROM '.table('commands').' WHERE game=? AND command_id=?',[$id,$key])->fetchColumn();
        if($receipt){$result=json_decode($receipt,true,512,JSON_THROW_ON_ERROR);$cachedState=null;db()->commit();}
        else{
            if((int)$g['version']!==$version){http_response_code(409);throw new RuntimeException('Stand wurde geändert. Partie neu laden.');}
            if($g['archived'])throw new RuntimeException('Partie ist archiviert.');
            if($cachedState!==null&&!hash_equals(hash('sha256',$cachedState),$g['state_hash'])){
                $g=$run('SELECT * FROM '.table('games').' WHERE id=? AND owner=? FOR UPDATE',[$id,$user['id']])->fetch(PDO::FETCH_ASSOC);$cachedState=null;
            }
            $s=command(json_decode($cachedState??$g['state'],true,512,JSON_THROW_ON_ERROR),0,'continueTurn',[]);
            $result=$s['phase']==='ai'?turnAcknowledgement($s):playerView($s);
            $cachedState=json_encode($s,JSON_THROW_ON_ERROR);
            $run('UPDATE '.table('games').' SET state=?,version=? WHERE id=?',[$cachedState,$s['version'],$id]);
            $run('INSERT INTO '.table('commands').' (game,command_id,receipt) VALUES (?,?,?)',[$id,$key,json_encode($result,JSON_THROW_ON_ERROR)]);
            db()->commit();
        }
        if($result['phase']!=='ai')return $result;
        $version=$result['version'];
    }
    throw new RuntimeException('Runde gespeichert. Bitte die Fortsetzung erneut starten.');
}
