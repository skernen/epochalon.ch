<?php
declare(strict_types=1);
require __DIR__.'/private/bootstrap.php';require __DIR__.'/private/testing.php';require_once __DIR__.'/private/accounts.php';
header('Content-Type: application/json; charset=utf-8');
try{
    $u=user();if($u['role']!=='admin'){http_response_code(403);throw new RuntimeException('Testwerkzeuge sind nur für Administratoren verfügbar.');}
    if(query('SELECT maintenance FROM '.table('meta').' WHERE id=1')->fetchColumn()){http_response_code(503);throw new RuntimeException('Wartungsmodus aktiv.');}
    if($_SERVER['REQUEST_METHOD']==='GET'){
        $result=['nations'=>nationChoices(),'eras'=>catalog()['eras'],'research'=>catalog()['nodes'],'rules'=>array_values(gameRules()),'games'=>query('SELECT id,version,archived,JSON_UNQUOTE(JSON_EXTRACT(state,\'$.test.label\')) AS label FROM '.table('games').' WHERE owner=? ORDER BY id DESC LIMIT 100',[$u['id']])->fetchAll(PDO::FETCH_ASSOC)];
    }elseif($_SERVER['REQUEST_METHOD']==='POST'){
        csrf();$p=json_decode(file_get_contents('php://input'),true,32,JSON_THROW_ON_ERROR);if(!is_array($p))throw new RuntimeException('Ungültige Testanfrage.');$cid=$p['commandId']??'';
        if(!is_string($cid)||!preg_match('/^[a-zA-Z0-9-]{16,64}$/D',$cid))throw new RuntimeException('Ungültige Befehls-ID.');
        db()->beginTransaction();query('SELECT id FROM '.table('users').' WHERE id=? FOR UPDATE',[$u['id']]);admin();
        if(($p['action']??'')==='create'){
            $requestHash=hash('sha256',json_encode(array_diff_key($p,['commandId'=>true]),JSON_THROW_ON_ERROR));
            $previous=query('SELECT c.receipt FROM '.table('commands').' c JOIN '.table('games').' g ON g.id=c.game WHERE g.owner=? AND c.command_id=?',[$u['id'],$cid])->fetchColumn();
            if($previous){$result=json_decode($previous,true,512,JSON_THROW_ON_ERROR);if(($result['tool']??null)!=='create'||($result['requestHash']??null)!==$requestHash)throw new RuntimeException('Befehls-ID bereits anderweitig verwendet.');}
            else{
                $label=testLabel($p['label']??'Testpartie');$source=testInt($p,'source',0,2147483647);
                if($source){$g=query('SELECT state,version FROM '.table('games').' WHERE id=? AND owner=? FOR UPDATE',[$source,$u['id']])->fetch(PDO::FETCH_ASSOC);if(!$g)throw new RuntimeException('Partie nicht verfügbar.');if((int)$g['version']!==($p['version']??null)){http_response_code(409);throw new RuntimeException('Quellpartie geändert. Neu laden.');}$s=markTestGame(json_decode($g['state'],true,512,JSON_THROW_ON_ERROR),$label,$source);}
                else{
                    $seed=testInt($p,'seed',1,2147483647);$size=$p['size']??'standard';$sizes=['small'=>[32,20],'medium'=>[64,40],'standard'=>[160,100]];if(!isset($sizes[$size]))throw new RuntimeException('Ungültige Kartengrösse.');
                    $s=markTestGame(createGame($seed,$p['difficulty']??'normal',['w'=>$sizes[$size][0],'h'=>$sizes[$size][1],'wrapX'=>true],requireNation($p['nation']??'steinmark')),$label);
                    foreach(array_keys($s['civs']) as $slot)$s=command($s,$slot,'found',['unit'=>$slot+1,'name'=>'Testort '.($slot+1)]);
                    testEra($s,testInt($p,'era',0,7),true);
                    foreach($s['cities'] as &$city){$city['population']=3;$city['food']=16;foreach(['F-B1','B1-B1','H1-B1'] as $id)if(in_array(gameRules()[$id]['researchId'],$s['civs'][$city['owner']]['done'],true))$city['buildings'][]=$id;}unset($city);
                }
                hydrate($s);reveal($s);refreshPower($s);validateGameState($s);
                query('INSERT INTO '.table('games').' (owner,state,version) VALUES (?,?,?)',[$u['id'],json_encode($s,JSON_THROW_ON_ERROR),$s['version']]);$id=(int)db()->lastInsertId();
                $result=['tool'=>'create','requestHash'=>$requestHash,'id'=>$id];query('INSERT INTO '.table('commands').' (game,command_id,receipt) VALUES (?,?,?)',[$id,$cid,json_encode($result,JSON_THROW_ON_ERROR)]);accountAudit((int)$u['id'],'test.create',$id);
            }
        }elseif(($p['action']??'')==='operate'){
            $id=testInt($p,'game',1,2147483647);$g=query('SELECT * FROM '.table('games').' WHERE id=? AND owner=? FOR UPDATE',[$id,$u['id']])->fetch(PDO::FETCH_ASSOC);if(!$g)throw new RuntimeException('Partie nicht verfügbar.');
            $previous=query('SELECT receipt FROM '.table('commands').' WHERE game=? AND command_id=?',[$id,$cid])->fetchColumn();
            if($previous)$result=json_decode($previous,true,512,JSON_THROW_ON_ERROR);
            else{
                if((int)$g['version']!==($p['version']??null)){http_response_code(409);throw new RuntimeException('Stand geändert. Partie neu laden.');}if($g['archived'])throw new RuntimeException('Archivierte Partie zuerst im Spiel wiederherstellen.');
                $params=$p['params']??[];$op=$p['operation']??'';if(!is_array($params)||!is_string($op))throw new RuntimeException('Ungültiges Testwerkzeug.');
                $s=testOperation(json_decode($g['state'],true,512,JSON_THROW_ON_ERROR),$op,$params);$result=playerView($s);
                query('UPDATE '.table('games').' SET state=?,version=? WHERE id=?',[json_encode($s,JSON_THROW_ON_ERROR),$s['version'],$id]);query('INSERT INTO '.table('commands').' (game,command_id,receipt) VALUES (?,?,?)',[$id,$cid,json_encode($result,JSON_THROW_ON_ERROR)]);accountAudit((int)$u['id'],'test.'.$op,$id);
            }
        }else throw new RuntimeException('Unbekannte Testaktion.');
        db()->commit();
    }else{http_response_code(405);throw new RuntimeException('Methode nicht erlaubt.');}
    echo json_encode($result,JSON_THROW_ON_ERROR|JSON_UNESCAPED_UNICODE);
}catch(Throwable $e){if(isset($u)&&db()->inTransaction())db()->rollBack();if(http_response_code()===200)http_response_code(400);echo json_encode(['error'=>$e instanceof RuntimeException&&!($e instanceof PDOException)?$e->getMessage():'Testanfrage fehlgeschlagen.']);}
