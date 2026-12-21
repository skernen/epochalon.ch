<?php
declare(strict_types=1);
require_once __DIR__.'/small-world.php';require __DIR__.'/../spiel/private/engine.php';require __DIR__.'/../spiel/private/state-validation.php';require __DIR__.'/../spiel/private/testing.php';
$checks=0;function fmOk(bool $ok,string $label):void{global $checks;if(!$ok)throw new RuntimeException($label);$checks++;}
function fmBase(string $type):array{
 $s=smallGame(861);foreach($s['tiles'] as &$t){$t['ground']='grass';$t['river']=false;$t['relief']=null;$t['vegetation']=null;$t['resource']=null;$t['improvements']=[];$t['road']=false;$t['owner']=0;}unset($t);
 $s['units'][0]['x']=8;$s['units'][0]['y']=8;$s=command($s,0,'found',['unit'=>1]);$s['units']=[['id'=>$s['nextUnit']++,'owner'=>0,'type'=>$type,'x'=>12,'y'=>8,'mp'=>12,'job'=>null,'route'=>[],'hp'=>100,'experience'=>0,'aboard'=>null,'home'=>1]];
 foreach($s['civs'] as &$c){$c['kind']='human';$c['done']=implementedResearch();$c['active']=null;$c['seen']=array_fill_keys(range(0,count($s['tiles'])-1),true);$c['visible']=$c['seen'];$c['memory']=$s['tiles'];}unset($c);return $s;
}
foreach(gameRules() as $r)if(in_array($r['type'],['Z','M'],true)&&!in_array($r['op'],['ship','train','airScout'],true)){
 $s=fmBase($r['id']);fmOk(moveCost($s,$s['units'][0],13,8)===6,'Frei ausserhalb Heimatstadt: '.$r['id']);$s['units'][0]['home']=null;fmOk(moveCost($s,$s['units'][0],13,8)===6,'Auch ohne Heimatort: '.$r['id']);$s=command($s,0,'move',['unit'=>$s['units'][0]['id'],'dx'=>1,'dy'=>0]);fmOk($s['units'][0]['x']===13,'Einzelbefehl frei: '.$r['id']);
}
foreach(['M1-M1','warrior','M2-M1','M9-M1'] as $type){
 $s=fmBase($type);$id=$s['units'][0]['id'];$p=routeTo($s,$s['units'][0],18,8);fmOk(count($p['path'])===6,'Lange Wegvorschau: '.$type);$s=command($s,0,'route',['unit'=>$id,'x'=>18,'y'=>8]);fmOk($s['units'][0]['x']>12&&count($s['units'][0]['route'])>0,'Mehr­rundiger Weg beginnt: '.$type);validateGameState($s);$copy=json_decode(json_encode($s),true);$s=command($s,0,'turn',[]);fmOk($s===command($copy,0,'turn',[])&&$s['units'][0]['x']>14,'Gespeicherter Weg läuft deterministisch weiter: '.$type);
 $s=fmBase($type);$s['cities'][0]['owner']=1;fmOk(moveCost($s,$s['units'][0],13,8)===6,'Verlorene Heimat sperrt Bewegung nicht: '.$type);$s['wrapX']=true;$s['units'][0]['x']=31;$s=command($s,0,'move',['unit'=>$id,'dx'=>1,'dy'=>0]);fmOk($s['units'][0]['x']===0,'Weltnaht frei: '.$type);
}
$s=fmBase('M9-M1');fmOk(unitRule($s['units'][0])['cityDefensePercent']===25,'Garnison behält Ortsverteidigungsbonus');fmOk(!array_filter(gameRules(),fn($r)=>isset($r['territoryRadius'])),'Keine aktive Inhaltsregel enthält einen Heimatradius');
$s=fmBase('M1-M1');$id=$s['units'][0]['id'];$s['units'][0]['home']=null;fmOk(in_array($id,activationView($s,0)['queue'],true),'Ortswache ohne Heimat wird automatisch aktiviert');
$s=fmBase('M9-M1');$s['cities'][0]['buildings']=['M10-B1'];$u=$s['units'][0];$u['id']=$s['nextUnit']++;$u['type']='M1-M1';$s['units'][]=$u;$s=command($s,0,'groupRoute',['units'=>array_column($s['units'],'id'),'x'=>18,'y'=>8]);fmOk($s['units'][0]['x']>12&&$s['units'][0]['x']===$s['units'][1]['x']&&$s['units'][0]['y']===$s['units'][1]['y'],'Garnison und Ortswache marschieren gemeinsam');validateGameState($s);
$s=fmBase('M9-M1');$s['tiles'][8*32+13]['ground']='water';fmOk(moveCost($s,$s['units'][0],13,8)===null,'Geländesperre bleibt erhalten');$s['units'][0]['type']='M13-M1';fmOk(moveCost($s,$s['units'][0],11,8)===null,'Aufklärungsflugzeug nutzt weiterhin Flugaufträge');
$s=markTestGame(fmBase('M9-M1'),'Freie Garnison');$s=testOperation($s,'spawn',['slot'=>0,'id'=>'M9-M1','x'=>14,'y'=>8]);$unit=end($s['units']);fmOk($unit['home']===null,'Cheat-Erzeugung der Garnison benötigt keinen Heimatort');$s=command($s,0,'move',['unit'=>$unit['id'],'dx'=>1,'dy'=>0]);fmOk(end($s['units'])['x']===15,'Im Feld erzeugte Garnison kann marschieren');validateGameState($s);
foreach(['M1-M1','M9-M1'] as $type){$s=fmBase($type);$enemy=$s['cities'][0];$enemy['id']=2;$enemy['owner']=1;$enemy['x']=13;$enemy['y']=8;$s['cities'][]=$enemy;$s=command($s,0,'move',['unit'=>$s['units'][0]['id'],'dx'=>1,'dy'=>0]);fmOk($s['cities'][1]['owner']===0&&$s['units'][0]['x']===13,'Stadteroberung ausserhalb Heimatbereich: '.$type);}
echo "$checks freie Bewegungsprüfungen bestanden.\n";
