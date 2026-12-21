<?php
declare(strict_types=1);
require __DIR__.'/../spiel/private/engine.php';require __DIR__.'/../spiel/private/state-validation.php';
$checks=0;function cylOk(bool $v,string $label):void{global $checks;if(!$v)throw new RuntimeException($label);$checks++;}
function cylReject(callable $fn,string $label):void{try{$fn();}catch(RuntimeException $e){cylOk(true,$label);return;}cylOk(false,$label);}
$started=microtime(true);$s=createGame(2027);$generated=microtime(true)-$started;
cylOk($s['w']===160&&$s['h']===100&&count($s['tiles'])===16000&&$s['wrapX']===true,'Neue Standardwelt ist 25-mal grösser und zylindrisch');
cylOk($s===createGame(2027),'Gleicher Seed erzeugt identische grosse Welt');validateGameState($s);
foreach($s['units'] as $a)foreach($s['units'] as $b)if($a['id']!==$b['id'])cylOk(worldDistance($s,$a,$b)>=20,'Startabstand gilt um den Zylinder');
$land=0;$seamLand=0;foreach($s['tiles'] as $t)if(!isWater($t)){$land++;if($t['x']===0||$t['x']===159)$seamLand++;}
cylOk($land>1600&&$land<12000&&$seamLand>0,'Grosse Landmassen ohne künstlichen Rand-Ozean');
cylOk(worldIndex($s,-1,10)===10*160+159&&worldIndex($s,160,10)===1600,'West und Ost schliessen an');
cylOk(worldIndex($s,0,-1)===null&&worldIndex($s,0,100)===null,'Pole bleiben begrenzt');
cylOk(worldDeltaX($s,0,159)===-1&&worldDeltaX($s,159,0)===1&&worldDistance($s,['x'=>0,'y'=>4],['x'=>159,'y'=>5])===1,'Kürzeste Entfernung über Naht');
// Kleine vollständig bekannte Zylinderkarte für gezielte Regeltests.
$f=createGame(807,'normal',['w'=>32,'h'=>20,'wrapX'=>true]);foreach($f['tiles'] as &$t){$t['ground']='grass';$t['relief']=null;$t['river']=false;$t['vegetation']=null;}unset($t);
foreach($f['civs'] as &$c){$c['kind']='human';$c['active']='F';$c['seen']=array_fill(0,640,true);$c['visible']=array_fill(0,640,true);$c['memory']=$f['tiles'];}unset($c);
$f['units'][0]['x']=0;$f['units'][0]['y']=10;$f['units'][0]['type']='T-Z1';hydrate($f);$u=$f['units'][0];
cylOk(moveCost($f,$u,31,10)===6,'Westschritt kostet normalen Bewegungspunkt');
$route=routeTo($f,$u,31,10);cylOk($route['path']===[351]&&$route['arrivalTurn']===1,'Wegsuche nimmt kürzesten Nahtübergang');
$m=command($f,0,'move',['unit'=>1,'dx'=>-1,'dy'=>0]);cylOk($m['units'][0]['x']===31&&$m['units'][0]['y']===10&&$m['units'][0]['mp']===$u['mp']-6,'Schritt speichert kanonische Koordinaten');validateGameState($m);
$m=command($m,0,'move',['unit'=>1,'dx'=>1,'dy'=>0]);cylOk($m['units'][0]['x']===0,'Rückweg über östlichen Rand');
$blocked=$f;$blocked['tiles'][10*32+31]['ground']='water';cylOk(moveCost($blocked,$u,31,11)===6,'Landeinheit schneidet Wasserecke auch an der Naht');
$fog=$f;$fog['civs'][0]['seen']=[];$fog['civs'][0]['memory']=[];$fog['units']=[$u];reveal($fog);cylOk(isset($fog['civs'][0]['visible'][10*32+31]),'Sicht erkundet gegenüberliegenden Rand');
$r=command($f,0,'route',['unit'=>1,'x'=>31,'y'=>10]);cylOk($r['units'][0]['x']===31,'Wegauftrag führt über Naht');
$city=$f;$city['units'][0]['type']='settler';$city=command($city,0,'found',['unit'=>1,'name'=>'Randstadt']);$fields=cityFieldKeys($city,$city['cities'][0]);cylOk(in_array(10*32+31,$fields,true),'Bewirtschaftete Ortsfelder schliessen über Naht an');
$city['units'][]=$u;$city['units'][count($city['units'])-1]['id']=9;$city['units'][count($city['units'])-1]['x']=31;$city['units'][count($city['units'])-1]['type']='settler';cylReject(fn()=>command($city,0,'found',['unit'=>9]),'Stadtabstand gilt über Naht');
foreach([0,31] as $x){$key=10*32+$x;$city['tiles'][$key]['owner']=0;$city['tiles'][$key]['road']=true;}
cylOk(isset(connectedTiles($city,$city['cities'][0])[10*32+31]),'Verkehrs-/Versorgungsnetz schliesst über Naht an');
$invalid=$f;$invalid['units'][0]['x']=-1;cylReject(fn()=>validateGameState($invalid),'Sicherung verwirft nichtkanonische Einheit');
$invalid=$f;$invalid['wrapX']='true';cylReject(fn()=>validateGameState($invalid),'Sicherung verwirft ungültige Topologie');
$old=createGame(807,'normal',['w'=>32,'h'=>20,'wrapX'=>false]);unset($old['wrapX']);$old['ruleVersion']=11;$tiles=$old['tiles'];hydrate($old);$once=$old;hydrate($old);cylOk($old===$once&&$old['w']===32&&$old['h']===20&&$old['tiles']===$tiles&&!$old['wrapX']&&$old['ruleVersion']===13,'Alte Karte wird ohne Vergrösserung oder Randverbindung erhalten');
cylOk(worldIndex($old,-1,10)===null,'Alte begrenzte Welt behält Grenze');
$copy=json_decode(json_encode($m),true);cylOk(command($copy,0,'budget',['values'=>[40,40,20]])===command($m,0,'budget',['values'=>[40,40,20]]),'Speichern und Laden bleiben deterministisch');
$view=playerView($s);cylOk($view['wrapX']===true&&count($view['tiles'])===16000&&!isset($view['seed'],$view['rng']),'Ansicht überträgt Topologie und schützt Weltwissen');
$ship=$f;$ship['units'][0]['type']='V11-Z1';foreach([0,31] as $x)$ship['tiles'][10*32+$x]['ground']='shallow';$cargo=$ship['units'][0];$cargo['id']=9;$cargo['type']='T-Z1';$cargo['aboard']=1;$ship['units'][]=$cargo;$ship['nextUnit']=10;
$ship=command($ship,0,'move',['unit'=>1,'dx'=>-1,'dy'=>0]);cylOk($ship['units'][0]['x']===31&&$ship['units'][3]['x']===31,'Schiff und Passagier überqueren gemeinsam die Naht');
$d=$f;$d['units'][0]['type']='G7-Z1';$d['civs'][0]['done']=implementedResearch();$d['civs'][0]['active']=null;$d['cities'][]=['id'=>1,'owner'=>1,'name'=>'Gegenüber','x'=>31,'y'=>10,'population'=>1,'food'=>0,'buildings'=>[],'queue'=>null,'progress'=>0];reveal($d);
$offer=command($d,0,'offerEmbassy',['unit'=>1,'city'=>1]);cylOk(count($offer['diplomacy']['offers'])===1,'Botschaftsangebot über die Naht');
$army=$d;$army['units'][0]['type']='M12-M2';$army=command($army,0,'move',['unit'=>1,'dx'=>-1,'dy'=>0]);cylOk($army['cities'][0]['owner']===0&&$army['units'][0]['x']===31,'Militär übernimmt fremden Ort über die Naht');
$road=$city;$road['civs'][0]['done']=implementedResearch();$road['civs'][0]['active']=null;foreach([0,31] as $x){$key=10*32+$x;$road['tiles'][$key]['improvements']=['B10-I1'];}$train=$u;$train['type']='B10-Z3';$train['home']=null;cylOk(moveCost($road,$train,31,10)===6,'Zug fährt über angeschlossene Schienen an der Naht');
$power=$road;$power['cities'][0]['buildings']=['H12-B1'];$consumer=$power['cities'][0];$consumer['id']=2;$consumer['x']=31;$consumer['buildings']=['B12-B2','W12-B1'];$power['cities'][]=$consumer;
$key=10*32+1;$power['tiles'][$key]['owner']=0;$power['tiles'][$key]['road']=true;$power['tiles'][$key]['mine']=true;$power['tiles'][$key]['resource']='coal';$power['tiles'][$key]['improvements']=['H11-I2-coal'];foreach([0,31] as $x)$power['tiles'][10*32+$x]['improvements']=['B13-I1','B12-I1'];
$net=powerSnapshot($power);cylOk($net[1]['network']===$net[2]['network']&&in_array('W12-B1',$net[2]['powered'],true),'Stromversorgung verbindet Erzeuger und Verbraucher über Naht');
$electric=$train;$electric['type']='B13-Z2';cylOk(moveCost($power,$electric,31,10)===6,'Elektrischer Zug nutzt versorgte Nahtverbindung');
$ferry=$city;$ferry['cities'][0]['buildings']=['V5-B2'];$to=$ferry['cities'][0];$to['id']=2;$to['x']=29;$ferry['cities'][]=$to;foreach([31,30] as $x)$ferry['tiles'][10*32+$x]['ground']='shallow';cylOk(ferryPath($ferry,0,$ferry['cities'][0],$to)===[351,350],'Fährweg über zwei Wasserfelder an der Naht');
$member=$u;$member['id']=9;cylOk(groupMoveCost($f,[$u,$member],0,10,31,10)===6,'Gemeinsame Gruppenbewegung beachtet Naht');
echo "$checks Zylinder-/Weltprüfungen bestanden; Erzeugung ".round($generated,3).' s; Zustand '.strlen(json_encode($s)).' Bytes; Ansicht '.strlen(json_encode($view)).' Bytes; Spitzenbedarf '.memory_get_peak_usage(true)." Bytes.\n";
