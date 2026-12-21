<?php
require_once __DIR__.'/small-world.php';
require_once __DIR__.'/keep-http-opponents.php';
// Ausschliesslich in der isolierten HTTP-Suite mit zufälligem Testpräfix.
if(!preg_match('/^it[a-f0-9]{8}_$/D',$c['prefix']))throw new RuntimeException('Temporäres Testpräfix erforderlich.');
require_once $sourceGame.'/private/engine.php';
[$status,$body]=request('api.php',json_encode(['action'=>'new','nation'=>'steinmark','difficulty'=>'easy']),$csrf);$midGame=(int)(json_decode($body,true)['id']??0);if(!$midGame)throw new RuntimeException('Mittelalter-Testpartie fehlt.');
$mid=smallGame(2027,'easy');foreach($mid['tiles'] as &$t){$t['ground']='grass';$t['river']=false;$t['relief']=null;$t['vegetation']=null;$t['resource']=null;}unset($t);
$mid['units'][0]['x']=8;$mid['units'][0]['y']=8;$mid=command($mid,0,'found',['unit'=>1]);$mid['units']=[];foreach($mid['civs'] as &$civ){$civ['done']=implementedResearch();$civ['active']=null;}unset($civ);$mid['civs'][2]['kind']='human';
$mid['cities'][0]['buildings']=['G2-B2','G8-B1'];$other=$mid['cities'][0];$other['id']=2;$other['owner']=1;$other['name']='HTTP-Partnerort';$other['x']=12;$mid['cities'][]=$other;
for($x=8;$x<=12;$x++){$mid['tiles'][8*32+$x]['road']=true;$mid['tiles'][8*32+$x]['owner']=$x<11?0:1;}
$mid['units'][]=['id'=>4,'owner'=>0,'type'=>'G7-Z1','x'=>11,'y'=>8,'mp'=>4,'job'=>null,'route'=>[],'hp'=>100,'experience'=>0,'aboard'=>null,'home'=>1];$mid['nextUnit']=5;$mid['rng']=1;$mid['version']=0;reveal($mid);
keepHttpOpponents($mid);$q=$pdo->prepare('UPDATE `'.$c['prefix'].'games` SET state=?,version=0 WHERE id=?');$q->execute([json_encode($mid,JSON_THROW_ON_ERROR),$midGame]);
$proposal=['game'=>$midGame,'commandId'=>bin2hex(random_bytes(16)),'version'=>0,'action'=>'offerEmbassy','params'=>['unit'=>4,'city'=>2]];
[$status,$first]=request('api.php',json_encode($proposal),$csrf);$midView=json_decode($first,true);ok($status===200&&$midView['diplomacy']['offers'][0]['status']==='pending'&&!$midView['diplomacy']['embassies'],'HTTP: Botschaftsangebot benötigt Zustimmung');
[$status,$again]=request('api.php',json_encode($proposal),$csrf);ok($status===200&&$again===$first,'HTTP: Wiederholtes Botschaftsangebot liefert identische Quittung');
$invalid=['game'=>$midGame,'commandId'=>bin2hex(random_bytes(16)),'version'=>$midView['version'],'action'=>'answerDiplomacy','slot'=>1,'params'=>['offer'=>1,'accept'=>true,'slot'=>1]];
[$status]=request('api.php',json_encode($invalid),$csrf);ok($status===400,'HTTP: Eingeschleuster Teilnehmerplatz kann Zustimmung nicht vortäuschen');
$turn=['game'=>$midGame,'commandId'=>bin2hex(random_bytes(16)),'version'=>$midView['version'],'action'=>'turn','params'=>[]];
[$status,$firstTurn]=request('api.php',json_encode($turn),$csrf);$midView=json_decode($firstTurn,true);ok($status===200&&count($midView['diplomacy']['embassies'])===1&&$midView['diplomacy']['offers'][0]['status']==='accepted','HTTP: KI nimmt über gespeicherten Rundenbefehl Botschaft an');
[$status,$again]=request('api.php',json_encode($turn),$csrf);ok($status===200&&$again===$firstTurn,'HTTP: Wiederholte Runde gründet keine zweite Botschaft');
$treaty=['game'=>$midGame,'commandId'=>bin2hex(random_bytes(16)),'version'=>$midView['version'],'action'=>'offerTreaty','params'=>['from'=>1,'to'=>2]];
[$status,$body]=request('api.php',json_encode($treaty),$csrf);$midView=json_decode($body,true);ok($status===200&&end($midView['diplomacy']['offers'])['status']==='pending','HTTP: Handelsangebot zwischen real verbundenen Märkten');
[$status,$body]=request('api.php',json_encode(['game'=>$midGame,'commandId'=>bin2hex(random_bytes(16)),'version'=>$midView['version'],'action'=>'turn','params'=>[]]),$csrf);$midView=json_decode($body,true);ok($status===200&&count($midView['diplomacy']['treaties'])===1&&$midView['diplomacy']['treaties'][0]['usable'],'HTTP: Bestätigter Vertrag ist mit realer Verbindung nutzbar');
[$status,$body]=request('api.php?catalog=1');$defs=json_decode($body,true);ok($status===200&&count($defs['implementedResearch'])===130&&array_keys($defs['rules'])===array_keys(gameRules()),'HTTP: Hilfe enthält neuen Umfang ohne Forschungsgrenze aufzuheben');
unset($mid,$midView,$proposal,$invalid,$turn,$treaty);
