<?php
declare(strict_types=1);
require_once __DIR__.'/small-world.php';require __DIR__.'/../spiel/private/engine.php';require __DIR__.'/../spiel/private/state-validation.php';
$checks=0;function lcOk(bool $v,string $label):void{global $checks;if(!$v)throw new RuntimeException($label);$checks++;}
function lcBase():array{
 $s=smallGame(861);foreach($s['tiles'] as &$t){$t['ground']='grass';$t['river']=false;$t['relief']=null;$t['vegetation']=null;$t['resource']=null;$t['improvements']=[];$t['road']=false;$t['farm']=false;$t['mine']=false;$t['owner']=0;}unset($t);
 $s['cities']=[];$s['units']=[['id'=>1,'owner'=>0,'type'=>'T-Z1','x'=>8,'y'=>8,'mp'=>12,'job'=>null,'route'=>[],'hp'=>100,'experience'=>0,'aboard'=>null,'home'=>null]];$s['nextUnit']=2;
 foreach($s['civs'] as &$c){$c['kind']='human';$c['done']=implementedResearch();$c['active']=null;$c['seen']=array_fill_keys(range(0,count($s['tiles'])-1),true);$c['visible']=$c['seen'];$c['memory']=$s['tiles'];}unset($c);hydrate($s);return $s;
}
foreach([[-1,-1],[1,-1],[-1,1],[1,1]] as [$dx,$dy])foreach([1,2] as $corners){
 $s=lcBase();$s['tiles'][8*32+8+$dx]['ground']='shallow';if($corners===2)$s['tiles'][(8+$dy)*32+8]['ground']='water';
 lcOk(moveCost($s,$s['units'][0],8+$dx,8+$dy)===6,'Diagonale über '.$corners.' Wasserecke(n) '.$dx.','.$dy);
 $s=command($s,0,'move',['unit'=>1,'dx'=>$dx,'dy'=>$dy]);lcOk($s['units'][0]['x']===8+$dx&&$s['units'][0]['y']===8+$dy&&$s['units'][0]['mp']===6,'Direkter Zug endet an Land für einen Bewegungspunkt');validateGameState($s);
}
$s=lcBase();$s['tiles'][8*32+9]['ground']='water';$s['tiles'][9*32+8]['ground']='shallow';
$preview=routeTo($s,$s['units'][0],9,9);lcOk($preview['path']===[9*32+9]&&$preview['arrivalTurn']===$s['turn']&&$preview['remaining']===6,'Wegvorschau nutzt direkte Wassereckendiagonale');
$next=command($s,0,'route',['unit'=>1,'x'=>9,'y'=>9]);lcOk($next['units'][0]['x']===9&&$next['units'][0]['y']===9&&$next['units'][0]['mp']===6,'Bestätigter Weg folgt Vorschau');
foreach(['T-Z1','L2-Z2','M2-M1','G2-Z1','K2-Z1'] as $type){$a=$s;$a['units'][0]['type']=$type;lcOk(moveCost($a,$a['units'][0],9,9)===6,'Zivile und militärische Landeinheit: '.$type);}
foreach(['water','shallow','ice'] as $ground){$a=$s;$a['tiles'][9*32+9]['ground']=$ground;lcOk(moveCost($a,$a['units'][0],9,9)===null,'Wasser oder Eis bleibt als Ziel gesperrt: '.$ground);}
$a=$s;$a['tiles'][9*32+9]['improvements']=['B9-I1'];lcOk(moveCost($a,$a['units'][0],9,9)===null,'Schiffskanal am Ziel braucht weiterhin Brücke');$a['tiles'][9*32+9]['improvements'][]='bridge';lcOk(moveCost($a,$a['units'][0],9,9)===6,'Begehbare Kanalbrücke als Ziel erlaubt');
$a=$s;$a['tiles'][9*32+9]['relief']='hill';lcOk(moveCost($a,$a['units'][0],9,9)===12,'Hügel behält höhere Kosten');
$a=$s;$a['tiles'][8*32+8]['road']=true;$a['tiles'][9*32+9]['road']=true;lcOk(moveCost($a,$a['units'][0],9,9)===6,'Keine Strassenabkürzung über Wasserlücke');$a['tiles'][8*32+9]['ground']='grass';$a['tiles'][9*32+8]['ground']='grass';lcOk(moveCost($a,$a['units'][0],9,9)===3,'Durchgehende Landdiagonale behält Strassenbonus');
$a=$s;$a['units'][0]['type']='B10-Z3';foreach([8*32+8,9*32+9] as $k)$a['tiles'][$k]['improvements']=['B10-I1'];lcOk(moveCost($a,$a['units'][0],9,9)===null,'Züge schneiden keine unverbundene Wasserecke');
$a=$s;$a['units'][0]['type']='M1-M1';lcOk(moveCost($a,$a['units'][0],9,9)===6,'Ortswache darf ebenfalls Wasserecken schneiden');$a['units'][0]['type']='M9-M1';lcOk(moveCost($a,$a['units'][0],9,9)===6,'Garnison bleibt auch ohne Heimat frei beweglich');
$a=$s;$worker=$a['units'][0];$worker['id']=2;$worker['type']='M2-M1';$a['units'][]=$worker;$a['nextUnit']=3;lcOk(groupMoveCost($a,$a['units'],8,8,9,9)===6,'Gruppenprüfung erlaubt dieselbe Landdiagonale');
$cityFixture=lcBase();$cityFixture['units'][0]['type']='settler';$cityFixture=command($cityFixture,0,'found',['unit'=>1]);$a['cities']=$cityFixture['cities'];$a['cities'][0]['buildings']=['M10-B1'];$a=command($a,0,'groupRoute',['units'=>[1,2],'x'=>9,'y'=>9]);lcOk($a['units'][0]['x']===9&&$a['units'][1]['x']===9&&$a['units'][0]['y']===9&&$a['units'][1]['y']===9,'Gruppenweg führt beide Einheiten diagonal ans Land');
$a=$s;$a['wrapX']=true;$a['units'][0]['x']=31;$a['tiles'][8*32]['ground']='water';$a['tiles'][9*32+31]['ground']='shallow';$a=command($a,0,'move',['unit'=>1,'dx'=>1,'dy'=>1]);lcOk($a['units'][0]['x']===0&&$a['units'][0]['y']===9,'Diagonalzug über zylindrische Weltnaht');
$a=$s;$a['units'][0]['route']=[9*32+9];$a['units'][0]['mp']=0;$copy=json_decode(json_encode($a),true);$a=command($a,0,'turn',[]);lcOk($a===command($copy,0,'turn',[])&&$a['units'][0]['x']===9&&$a['units'][0]['y']===9,'Gespeicherter Weg nach Rundenwechsel deterministisch');validateGameState($a);
$a=$s;$a['units'][0]['mp']=0;$rejected=false;try{command($a,0,'move',['unit'=>1,'dx'=>1,'dy'=>1]);}catch(RuntimeException $e){$rejected=true;}lcOk($rejected,'Ohne Bewegungspunkte kein Sprung');
echo "$checks Landecken-Prüfungen bestanden.\n";
