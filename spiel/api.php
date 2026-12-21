<?php
require __DIR__.'/private/bootstrap.php';require __DIR__.'/private/engine.php';require __DIR__.'/private/turn-processing.php';
header('Content-Type: application/json; charset=utf-8');
try {
    $u=user();$maintenance=query('SELECT maintenance FROM '.table('meta').' WHERE id=1')->fetchColumn();if($maintenance){http_response_code(503);header('Retry-After: 60');throw new RuntimeException('Wartungsmodus aktiv.');}
    if($_SERVER['REQUEST_METHOD']==='GET') {
        if(isset($_GET['nations'])){$result=nationChoices();}
        elseif(isset($_GET['cityName'])){
            $g=query('SELECT state FROM '.table('games').' WHERE id=? AND owner=? AND archived=0',[(int)($_GET['game']??0),$u['id']])->fetchColumn();if(!$g)throw new RuntimeException('Partie nicht verfügbar.');$namingState=json_decode($g,true,512,JSON_THROW_ON_ERROR);$result=['name'=>nationCitySuggestion($namingState,0)];
        }
        elseif(isset($_GET['catalog'])){$result=['catalog'=>catalog(),'effects'=>effects(),'rules'=>gameRules(),'implementedResearch'=>implementedResearch(),'victoryRules'=>['types'=>victoryTypes(),'stages'=>spaceStages()]];}
        elseif(isset($_GET['game'])){$g=query('SELECT state FROM '.table('games').' WHERE id=? AND owner=? AND archived=0',[(int)$_GET['game'],$u['id']])->fetchColumn();if(!$g)throw new RuntimeException('Partie nicht verfügbar.');$s=json_decode($g,true,512,JSON_THROW_ON_ERROR);if(isset($_GET['route'])){hydrate($s);$unit=$s['units'][findUnit($s,0,(int)$_GET['route'])];$members=isset($unit['group'])?groupMembers($s,0,$s['groups'][groupIndex($s,0,$unit['group'])]['units'],true,$unit['id']):null;$result=routeTo($s,$unit,(int)($_GET['x']??-1),(int)($_GET['y']??-1),$members);$result['version']=$s['version'];}else $result=playerView($s);}
        else $result=query('SELECT id,version,JSON_UNQUOTE(JSON_EXTRACT(state,\'$.test.label\')) AS testLabel FROM '.table('games').' WHERE owner=? AND archived=?',[$u['id'],isset($_GET['archived'])?1:0])->fetchAll(PDO::FETCH_ASSOC);
        if(isset($_GET['game'],$_GET['forecast'])){hydrate($s);$result=economicForecast($s,0,(int)$_GET['forecast']);}
        if(isset($_GET['game'],$_GET['groupUnits'])){if(!preg_match('/^[0-9]+(?:,[0-9]+){1,7}$/D',$_GET['groupUnits']))throw new RuntimeException('Ungültige Gruppenmitglieder.');hydrate($s);$members=groupMembers($s,0,array_map('intval',explode(',',$_GET['groupUnits'])));$result=routeTo($s,$members[0],(int)($_GET['x']??-1),(int)($_GET['y']??-1),$members);$result['version']=$s['version'];}
    } elseif($_SERVER['REQUEST_METHOD']==='POST') {
        csrf();$p=json_decode(file_get_contents('php://input'),true,32,JSON_THROW_ON_ERROR);
        if(($p['action']??'')==='new') {$s=createGame(random_int(1,2147483647),$p['difficulty']??'normal',[],requireNation($p['nation']??null));query('INSERT INTO '.table('games').' (owner,state) VALUES (?,?)',[$u['id'],json_encode($s,JSON_THROW_ON_ERROR)]);$result=['id'=>(int)db()->lastInsertId()];}
        elseif(($p['action']??'')==='processTurn') {session_write_close();$result=processBackgroundTurn($u,$p);}
        else {
            $id=(int)($p['game']??0);$cid=$p['commandId']??'';if(!preg_match('/^[a-zA-Z0-9-]{16,64}$/D',$cid))throw new RuntimeException('Ungültige Befehls-ID.');
            db()->beginTransaction();$g=query('SELECT * FROM '.table('games').' WHERE id=? AND owner=? FOR UPDATE',[$id,$u['id']])->fetch(PDO::FETCH_ASSOC);if(!$g)throw new RuntimeException('Partie nicht verfügbar.');
            $receipt=query('SELECT receipt FROM '.table('commands').' WHERE game=? AND command_id=?',[$id,$cid])->fetchColumn();
            if($receipt){$result=json_decode($receipt,true,512,JSON_THROW_ON_ERROR);db()->commit();}
            else {
                if((int)$g['version']!==($p['version']??null)){http_response_code(409);throw new RuntimeException('Stand wurde geändert. Partie neu laden.');}
                if($g['archived']&&$p['action']!=='restoreArchive')throw new RuntimeException('Partie ist archiviert.');
                if(in_array($p['action'],['archive','restoreArchive'],true)){$s=json_decode($g['state'],true,512,JSON_THROW_ON_ERROR);if($s['phase']==='ai')throw new RuntimeException('Gespeicherte Runde zuerst abschliessen.');$s['version']++;query('UPDATE '.table('games').' SET archived=? WHERE id=?',[$p['action']==='archive'?1:0,$id]);}
                else $s=command(json_decode($g['state'],true,512,JSON_THROW_ON_ERROR),0,$p['action'],$p['params']??[]);$result=($p['action']==='beginTurn'&&($p['background']??false)===true)?turnAcknowledgement($s):playerView($s);
                query('UPDATE '.table('games').' SET state=?,version=? WHERE id=?',[json_encode($s,JSON_THROW_ON_ERROR),$s['version'],$id]);query('INSERT INTO '.table('commands').' (game,command_id,receipt) VALUES (?,?,?)',[$id,$cid,json_encode($result,JSON_THROW_ON_ERROR)]);db()->commit();
            }
        }
    }else{http_response_code(405);throw new RuntimeException('Methode nicht erlaubt.');}
    echo json_encode($result,JSON_THROW_ON_ERROR|JSON_UNESCAPED_UNICODE);
}catch(Throwable $e){if(isset($u)&&db()->inTransaction())db()->rollBack();if(http_response_code()===200)http_response_code(400);echo json_encode(['error'=>$e instanceof RuntimeException&&!($e instanceof PDOException)?$e->getMessage():'Anfrage fehlgeschlagen.']);}
