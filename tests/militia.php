<?php
declare(strict_types=1);
require_once __DIR__.'/small-world.php';
require_once __DIR__.'/continue-fixture.php';
require __DIR__.'/../spiel/private/engine.php';
require __DIR__.'/../spiel/private/state-validation.php';
$checks=0;
function check(bool $ok,string $label):void{global $checks;if(!$ok)throw new RuntimeException($label);$checks++;}
$s=smallGame(2027,'easy');foreach($s['tiles'] as &$t){$t['ground']='grass';$t['river']=false;$t['relief']=null;$t['vegetation']=null;$t['resource']=null;$t['owner']=0;}unset($t);
$s['units'][0]['x']=8;$s['units'][0]['y']=8;$s=command($s,0,'found',['unit'=>1]);$s['units']=[];$s['civs'][0]['done']=implementedResearch();$s['civs'][0]['active']=null;
foreach($s['tiles'] as $k=>$t){$s['civs'][0]['seen'][$k]=true;$s['civs'][0]['visible'][$k]=true;$s['civs'][0]['memory'][$k]=$t;}
$s['units'][]=['id'=>$s['nextUnit']++,'owner'=>0,'type'=>'M2-M1','x'=>9,'y'=>8,'mp'=>12,'job'=>null,'route'=>[],'hp'=>100,'experience'=>0,'aboard'=>null,'home'=>1];$id=$s['units'][0]['id'];
check(moveCost($s,$s['units'][0],10,8)!==null,'Miliz verlässt Heimatbereich');
$m=command($s,0,'move',['unit'=>$id,'dx'=>1,'dy'=>0]);check($m['units'][0]['x']===10,'Normaler Bewegungsbefehl ausserhalb Heimatbereich');
$a=$s;$a['units'][0]['home']=999;check(moveCost($a,$a['units'][0],10,8)!==null,'Miliz bleibt ohne Heimatstadt beweglich');
$route=command($s,0,'route',['unit'=>$id,'x'=>16,'y'=>8]);check($route['units'][0]['x']>9&&count($route['units'][0]['route'])>0,'Mehrrundiger Milizweg ausserhalb Heimatbereich');validateGameState($route);
$copy=json_decode(json_encode($route),true);$next=continueContentFixture(command($route,0,'turn',[]));check($next===continueContentFixture(command($copy,0,'turn',[])),'Gespeicherter Milizweg deterministisch fortgesetzt');
$a=$s;$a['units'][0]['type']='M1-M1';check(moveCost($a,$a['units'][0],10,8)!==null,'Ortswache darf ebenfalls Heimatbereich verlassen');
$a['units'][0]['type']='M9-M1';check(moveCost($a,$a['units'][0],10,8)!==null,'Garnison darf ebenfalls Heimatbereich verlassen');
$a=$s;$a['tiles'][8*$a['w']+10]['ground']='shallow';check(moveCost($a,$a['units'][0],10,8)===null,'Miliz kann weiterhin nicht auf Wasser laufen');
$a=$s;$a['wrapX']=true;$a['units'][0]['x']=$a['w']-1;check(moveCost($a,$a['units'][0],0,8)!==null,'Freie Milizbewegung über Weltnaht');
$a=$s;$a['cities'][0]['buildings'][]='M10-B1';$worker=$a['units'][0];$worker['id']=$a['nextUnit']++;$worker['type']='T-Z1';$a['units'][]=$worker;$a=command($a,0,'groupRoute',['units'=>[$id,$worker['id']],'x'=>14,'y'=>8]);check($a['units'][0]['x']>9&&$a['units'][0]['x']===$a['units'][1]['x'],'Miliz folgt auch als Gruppenmitglied freiem Feldzug');
echo "$checks Miliz-Prüfungen bestanden.\n";
