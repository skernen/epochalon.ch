<?php
declare(strict_types=1);
require __DIR__.'/../spiel/private/testing.php';
$checks=0;function cheatOk(bool $v,string $message):void{global $checks;if(!$v)throw new RuntimeException($message);$checks++;}
function cheatReject(callable $fn,string $message):void{try{$fn();}catch(RuntimeException $e){cheatOk(true,$message);return;}cheatOk(false,$message);}
function cheatBase():array {
 $s=createGame(2027,'normal',['w'=>32,'h'=>20,'wrapX'=>true]);foreach($s['tiles'] as &$t){$t['ground']='grass';$t['relief']=null;$t['vegetation']=null;$t['river']=false;$t['resource']=null;}unset($t);
 foreach([[8,8],[20,8],[8,15]] as $slot=>[$x,$y]){$s['units'][$slot]['x']=$x;$s['units'][$slot]['y']=$y;$s['civs'][$slot]['kind']='human';}
 foreach([0,1,2] as $slot)$s=command($s,$slot,'found',['unit'=>$slot+1]);return $s;
}
$original=cheatBase();$s=markTestGame($original,'Versuch A',17);cheatOk($original['version']===$s['version']&&!isset($original['test'])&&$s['test']['sourceGame']===17,'Testkopie lässt Original unverändert');
cheatReject(fn()=>testOperation($original,'resources',['slot'=>0,'money'=>100,'knowledge'=>100,'culture'=>100]),'Normale Partie lehnt Eingriff ab');
for($era=0;$era<8;$era++){$test=$s;testEra($test,$era,true);cheatOk($test['civs'][0]['era']===$era,'Epochenvorlage '.$era);foreach($test['civs'] as $c){cheatOk($c['era']===$era,'Gegner erhalten gewählte Epoche');foreach(catalog()['nodes'] as $node)if(in_array($node['id'],$c['done'],true))cheatOk(!array_diff($node['needs'],$c['done']),'Forschungsvoraussetzungen vollständig');}validateGameState($test);}
$s=testOperation($s,'research',['slot'=>0,'id'=>'W16']);cheatOk(in_array('W16',$s['civs'][0]['done'],true)&&count($s['civs'][0]['done'])>1,'Einzelne Forschung erhält transitive Voraussetzungen');
cheatReject(fn()=>testOperation($s,'research',['slot'=>0,'id'=>'<script>']),'Unbekannte Forschung abgewiesen');
$s=testOperation($s,'resources',['slot'=>0,'money'=>9000,'knowledge'=>42,'culture'=>65]);cheatOk($s['civs'][0]['money']===9000&&$s['civs'][0]['knowledge']===42,'Wirtschaftswerte gesetzt');
cheatReject(fn()=>testOperation($s,'resources',['slot'=>0,'money'=>-1,'knowledge'=>0,'culture'=>0]),'Negative Werte abgewiesen');
$s=testOperation($s,'city',['city'=>1,'population'=>7,'food'=>0]);cheatOk($s['cities'][0]['population']===7&&$s['cities'][0]['food']===0,'Stadtwerte gesetzt');cheatReject(fn()=>testOperation($s,'city',['city'=>2,'population'=>7,'food'=>0]),'Stadtwerkzeug bleibt bei eigenen Städten');
$s=testOperation($s,'building',['city'=>1,'id'=>'W12-B1']);$s=testOperation($s,'building',['city'=>1,'id'=>'W12-B1']);cheatOk(count(array_keys($s['cities'][0]['buildings'],'W12-B1',true))===1,'Gebäude und Voraussetzungen ohne Doppelbonus');
$s=testOperation($s,'removeBuilding',['city'=>1,'id'=>'W12-B1']);cheatOk(!in_array('W12-B1',$s['cities'][0]['buildings'],true),'Gebäude entfernbar');
$s=testOperation($s,'spawn',['slot'=>0,'id'=>'T-Z1','x'=>8,'y'=>8]);$id=$s['units'][0]['id'];cheatOk($s['units'][0]['owner']===0&&$id===4,'Freie Einheit mit eindeutiger ID erzeugt');
cheatReject(fn()=>testOperation($s,'spawn',['slot'=>0,'id'=>'V11-Z1','x'=>9,'y'=>8]),'Schiff auf Land abgewiesen');cheatReject(fn()=>testOperation($s,'spawn',['slot'=>1,'id'=>'T-Z1','x'=>8,'y'=>8]),'Kein Erzeugen auf fremd besetztem Feld');
$s=testOperation($s,'unit',['unit'=>$id,'x'=>0,'y'=>8]);cheatOk($s['units'][0]['x']===0&&$s['units'][0]['hp']===100,'Versetzen und Auffrischen');cheatReject(fn()=>testOperation($s,'unit',['unit'=>$id,'x'=>32,'y'=>8]),'Ungültige Zielkoordinaten abgewiesen');
$s=testOperation($s,'tile',['x'=>9,'y'=>8,'ground'=>'grass','resource'=>'copper','improvement'=>'B3-I1']);$s=testOperation($s,'tile',['x'=>9,'y'=>8,'ground'=>'grass','resource'=>'copper','improvement'=>'H3-I1']);cheatOk(in_array('copper',$s['cities'][0]['access'],true),'Mine erhält über reales Netz Zugang');
$s=testOperation($s,'tile',['x'=>9,'y'=>8,'ground'=>'grass','resource'=>'copper','improvement'=>'','damaged'=>true]);cheatOk(!in_array('copper',$s['cities'][0]['access'],true),'Netzunterbruch wirkt sofort');
$s=testOperation($s,'tile',['x'=>9,'y'=>8,'ground'=>'grass','resource'=>null,'improvement'=>'','clear'=>true]);cheatOk(!$s['tiles'][8*32+9]['mine']&&!$s['tiles'][8*32+9]['road']&&$s['tiles'][8*32+9]['improvements']===[],'Infrastruktur vollständig entfernbar');
cheatReject(fn()=>testOperation($s,'tile',['x'=>8,'y'=>8,'ground'=>'water','resource'=>null]),'Stadt nicht überflutbar');cheatReject(fn()=>testOperation($s,'tile',['x'=>0,'y'=>8,'ground'=>'water','resource'=>null]),'Landeinheit nicht überflutbar');
$s=testOperation($s,'snapshot',['label'=>'Vor Sichttest']);$checkpoint=$s['test']['snapshots'][0];$priorVersion=$s['version'];$beforeSeen=count($s['civs'][0]['visible']);
$view=playerView($s);cheatOk(!isset($view['test']['snapshots'][0]['state'],$view['seed'],$view['rng'])&&$view['test']['snapshots'][0]['label']==='Vor Sichttest','Prüfpunktdaten und versteckter Zustand bleiben serverseitig');
$s=testOperation($s,'reveal',['enabled'=>true]);cheatOk(count($s['civs'][0]['visible'])===640&&$beforeSeen<640,'Dauerhafte Kartensicht aktiviert');reveal($s);cheatOk(count($s['civs'][0]['visible'])===640,'Dauersicht bleibt bei normaler Sichtberechnung erhalten');
$s=testOperation($s,'resources',['slot'=>0,'money'=>1,'knowledge'=>1,'culture'=>1]);$latest=$s['version'];$s=testOperation($s,'restore',['snapshot'=>$checkpoint['id']]);cheatOk(!$s['test']['reveal']&&count($s['civs'][0]['visible'])<640&&$s['version']===$latest+1,'Wiederherstellung erhält ältere Sicht und neue Versionsnummer');
foreach(['tiles','units','civs','rng','cities','turn','phase'] as $key)cheatOk($s[$key]===$checkpoint['state'][$key],'Prüfpunkt erhält '.$key);
$s=testOperation($s,'snapshot',['label'=>'Zweiter']);cheatReject(fn()=>testOperation($s,'snapshot',['label'=>'Dritter']),'Prüfpunktlimit greift');$s=testOperation($s,'dropSnapshot',['snapshot'=>$checkpoint['id']]);$s=testOperation($s,'snapshot',['label'=>'Neuer']);cheatOk($s['test']['snapshots'][1]['id']===3,'Prüfpunkt-IDs werden nicht wiederverwendet');
$bad=$s;$bad['test']['snapshots'][0]['state']['test']['snapshots']=[['id'=>1]];cheatReject(fn()=>validateGameState($bad),'Verschachtelte Prüfpunkte im Import abgewiesen');
$step=markTestGame(cheatBase(),'Rundenlauf');cheatReject(fn()=>testOperation($step,'step',['autoResearch'=>false]),'Forschungsauswahl stoppt Rundenlauf');$step=testOperation($step,'production',['city'=>1]);$blueprint=$step;
for($i=0;$i<16&&$step['turn']===1;$i++)$step=testOperation($step,'step',['autoResearch'=>true]);cheatOk($step['turn']===2&&$step['phase']==='orders'&&count($step['cities'][0]['chronicle'])===1,'Normaler Rundenlauf bucht Produktion einmal und schliesst Bau ab');
$again=$blueprint;for($i=0;$i<16&&$again['turn']===1;$i++)$again=testOperation($again,'step',['autoResearch'=>true]);cheatOk($step===$again,'Gleicher Testablauf führt zum identischen Zustand');
$step=testOperation($step,'opponents',['paused'=>true]);cheatOk($step['civs'][1]['kind']==='human','KI pausierbar');$step=testOperation($step,'opponents',['paused'=>false]);cheatOk($step['civs'][1]['kind']==='ai','KI fortsetzbar');
$paused=$step;$paused['victory']['result']=['type'=>'domination','winner'=>0,'turn'=>$paused['turn']];cheatReject(fn()=>testOperation($paused,'step',['autoResearch'=>true]),'Siegentscheidung stoppt Rundenlauf');
cheatReject(fn()=>testOperation($s,'eval',['code'=>'phpinfo();']),'Keine freie Codeausführung');cheatReject(fn()=>testOperation($s,'era',['era'=>99]),'Unbekannte Epoche abgewiesen');
echo "$checks Cheat-/Epochen-/Prüfpunktprüfungen bestanden.\n";
