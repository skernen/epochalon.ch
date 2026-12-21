<?php
declare(strict_types=1);
require_once __DIR__.'/small-world.php';
require __DIR__.'/../spiel/private/engine.php';
require __DIR__.'/../spiel/private/state-validation.php';
$checks=0;
function check(bool $ok,string $label):void{global $checks;if(!$ok)throw new RuntimeException($label);$checks++;}
function rejects(callable $f,string $label):void{try{$f();}catch(RuntimeException $e){check(true,$label);return;}check(false,$label);}
function fixture():array{
 $s=smallGame(2027,'easy');foreach($s['tiles'] as &$t){$t['ground']='grass';$t['river']=false;$t['relief']=null;$t['vegetation']=null;$t['resource']=null;$t['owner']=0;}unset($t);
 $s['units'][0]['x']=8;$s['units'][0]['y']=8;$s=command($s,0,'found',['unit'=>1]);$s['units']=[];$s['civs'][0]['done']=implementedResearch();$s['civs'][0]['active']=null;
 $s['cities'][0]['buildings']=['G2-B2'];$c=$s['cities'][0];$c['id']=2;$c['x']=12;$c['name']='Ziel';$s['cities'][]=$c;$s['nextCity']=3;
 for($x=8;$x<=12;$x++)$s['tiles'][8*$s['w']+$x]['road']=true;
 $s['units'][]=['id'=>$s['nextUnit']++,'owner'=>0,'type'=>'G2-Z1','x'=>12,'y'=>8,'mp'=>0,'job'=>null,'route'=>[],'hp'=>100,'experience'=>0,'aboard'=>null,'home'=>1];reveal($s);return $s;
}
$s=fixture();$unit=$s['units'][0]['id'];$before=$s;$offers=arrivalTradeOffers($s,0);
check($s===$before,'Ankunftsangebot verändert den verbindlichen Zustand nicht');
check(count($offers)===1&&$offers[$unit]['canCreate']&&$offers[$unit]['income']===2,'Gültige Ankunft bietet Route von Heimatstadt für zwei Geld');
$params=['unit'=>$unit,'from'=>1,'to'=>2,'arrival'=>true];
$next=command($s,0,'trade',$params);check(!$next['units']&&count($next['trade'])===1&&$next['trade'][0]['from']===1&&$next['trade'][0]['to']===2,'Bestätigung verbraucht Händler und richtet gerichtete Route ein');
rejects(fn()=>command($next,0,'trade',$params),'Zweite Ausführung ohne Händler abgelehnt');
check(count($s['units'])===1&&!$s['trade'],'Ohne Bestätigung bleibt Händler erhalten');
$view=playerView($s,0);check($view['units'][0]['arrivalTrade']['from']===1,'Eigener Spieler erhält Ankunftsangebot');
validateGameState($s);$copy=json_decode(json_encode($s),true);check(arrivalTradeOffers($copy,0)===$offers,'Ankunft nach Laden unverändert');
rejects(fn()=>command($s,0,'trade',['unit'=>$unit,'from'=>1,'to'=>2]),'Alter manueller Befehl kann Heimatposition nicht vortäuschen');
$manual=$s;$manual['units'][0]['x']=8;$manual=command($manual,0,'trade',['unit'=>$unit,'from'=>1,'to'=>2]);check(count($manual['trade'])===1,'Manuelle Route am Ausgangsort weiterhin möglich');
$travel=$s;$travel['units'][0]['x']=8;$travel['units'][0]['mp']=unitRule($travel['units'][0])['speed'];check(!arrivalTradeOffers($travel,0),'Kein Angebot beim Start in der Heimatstadt');$travel=command($travel,0,'route',['unit'=>$unit,'x'=>12,'y'=>8]);check(isset(arrivalTradeOffers($travel,0)[$unit]),'Tatsächlich abgeschlossener Weg erzeugt Ankunftsangebot');
foreach([
 'Heimatort'=>function(&$s){$s['units'][0]['home']=2;},
 'Route'=>function(&$s){$s['units'][0]['route']=[8*$s['w']+13];},
 'Arbeit'=>function(&$s){$s['units'][0]['job']=['id'=>'B3-I1'];},
 'An Bord'=>function(&$s){$s['units'][0]['aboard']=99;},
 'Gruppe'=>function(&$s){$s['units'][0]['group']=1;},
 'Transit'=>function(&$s){$s['units'][0]['transit']=['arrivalTurn'=>3];},
 'Fremder Händler'=>function(&$s){$s['units'][0]['owner']=1;},
 'Fremder Ort'=>function(&$s){$s['cities'][1]['owner']=1;},
 'Keine Heimat'=>function(&$s){$s['units'][0]['home']=999;},
] as $label=>$mutate){$a=$s;$mutate($a);check(!arrivalTradeOffers($a,0),'Kein Angebot: '.$label);rejects(fn()=>command($a,0,'trade',$params),'Server lehnt unzulässige Ankunft ab: '.$label);}
foreach([
 'Markt'=>function(&$s){$s['cities'][1]['buildings']=[];},
 'Verbindung'=>function(&$s){$s['tiles'][8*$s['w']+10]['road']=false;},
 'Handelsplatz'=>function(&$s){$s['trade'][]=['owner'=>0,'from'=>1,'to'=>2,'income'=>2,'sourceType'=>'G2-Z1'];},
] as $label=>$mutate){$a=$s;$mutate($a);$offer=arrivalTradeOffers($a,0)[$unit];check(!$offer['canCreate']&&is_string($offer['reason']),'Fehlende Voraussetzung erklärt: '.$label);rejects(fn()=>command($a,0,'trade',$params),'Bestätigung serverseitig gesperrt: '.$label);}
$a=$s;$a['units'][0]['type']='G9-Z1';check(arrivalTradeOffers($a,0)[$unit]['income']===4,'Karawane liefert vier Geld');
$a=$s;$a['units'][0]['owner']=1;foreach($a['civs'] as &$c){foreach($a['tiles'] as $k=>$t){$c['seen'][$k]=true;$c['visible'][$k]=true;}}unset($c);$view=playerView($a,0);check(!isset($view['units'][0]['arrivalTrade']),'Keine fremden Heimatangebote im Sichtstand');
echo "$checks Händlerankunft-Prüfungen bestanden.\n";
