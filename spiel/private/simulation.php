<?php
declare(strict_types=1);
require_once __DIR__.'/victory.php';require_once __DIR__.'/activation.php';
function createGame(int $seed,string $difficulty='normal',array $world=[],?string $nation=null): array {
    if(!isset(difficultyProfiles()[$difficulty]))throw new RuntimeException('Schwierigkeit ungültig.');
    if($nation!==null)requireNation($nation);
    $s=['ruleVersion'=>13,'contentVersion'=>'0.2','seed'=>$seed,'rng'=>$seed,'turn'=>1,'version'=>0,'phase'=>'orders','w'=>32,'h'=>20,'tiles'=>[],'civs'=>[],'units'=>[],'cities'=>[],'report'=>[],'difficulty'=>$difficulty,'recon'=>[],'conferences'=>[],'nextConferenceId'=>1,'groups'=>[],'nextGroupId'=>1,'trade'=>[],'ferries'=>[],'diplomacy'=>['nextId'=>1,'offers'=>[],'embassies'=>[],'treaties'=>[]],'nextUnit'=>4];
    $s['w']=$world['w']??160;$s['h']=$world['h']??100;$s['wrapX']=$world['wrapX']??true;
    if(!is_int($s['w'])||!is_int($s['h'])||$s['w']<32||$s['w']>200||$s['h']<20||$s['h']>120||!is_bool($s['wrapX']))throw new RuntimeException('Ungültige Weltparameter.');
    $starts=generateWorld($s);foreach($starts as $i=>[$x,$y]){$s['civs'][]=['slot'=>$i,'kind'=>$i?'ai':'human','done'=>[],'active'=>null,'knowledge'=>0,'money'=>10,'culture'=>0,'era'=>0,'seen'=>[],'memory'=>[],'budget'=>[40,40,20],'income'=>[0,0,0]];$s['units'][]=['id'=>$i+1,'owner'=>$i,'type'=>'settler','x'=>$x,'y'=>$y,'mp'=>12,'job'=>null,'hp'=>100,'experience'=>0,'aboard'=>null,'route'=>[],'home'=>null];}
    if($nation!==null)assignNations($s,$nation);
    $s['victory']=victoryDefaults();ensureIndustrialCoal($s);reveal($s);return $s;
}
function hydrate(array &$s): void {
    if(!in_array($s['ruleVersion']??null,[1,2,3,4,5,6,7,8,9,10,11,12,13],true))throw new RuntimeException('Regelversion nicht unterstützt.');
    if($s['ruleVersion']===1){ensureLegacyIron($s);$s['previousRuleVersion']=1;$s['ruleVersion']=2;}
    if($s['ruleVersion']===2){$s['previousRuleVersion']??=2;$s['ruleVersion']=3;}
    if($s['ruleVersion']===3){$s['previousRuleVersion']??=3;$s['ruleVersion']=4;}
    if($s['ruleVersion']===4){foreach($s['units'] as &$u)$u['mp']*=3;unset($u);$s['ruleVersion']=5;$s['previousRuleVersion']??=4;ensureIndustrialCoal($s);}
    if($s['ruleVersion']===5){$s['previousRuleVersion']??=5;$s['ruleVersion']=6;}
    if($s['ruleVersion']===6){$s['previousRuleVersion']??=6;$s['ruleVersion']=7;}
    if($s['ruleVersion']===7){$s['previousRuleVersion']??=7;$s['ruleVersion']=8;}
    if($s['ruleVersion']===8){$s['previousRuleVersion']??=8;$s['ruleVersion']=9;}
    $s['victory']??=victoryDefaults();
    if($s['ruleVersion']===9){$s['previousRuleVersion']??=9;$s['ruleVersion']=10;$s['victory']['enabled']=array_keys(victoryTypes());}
    if($s['ruleVersion']===10){$s['previousRuleVersion']??=10;$s['ruleVersion']=11;}
    if($s['ruleVersion']===11){$s['previousRuleVersion']??=11;$s['ruleVersion']=12;}
    if($s['ruleVersion']===12){$s['previousRuleVersion']??=12;$s['ruleVersion']=13;}
    $s['wrapX']??=false;
    $s+=['difficulty'=>'normal','nextUnit'=>max(array_merge([3],array_column($s['units'],'id')))+1,'recon'=>[],'conferences'=>[],'nextConferenceId'=>1,'groups'=>[],'nextGroupId'=>1,'trade'=>[],'ferries'=>[],'diplomacy'=>['nextId'=>1,'offers'=>[],'embassies'=>[],'treaties'=>[]]];
    foreach($s['civs'] as &$c)$c+=['nation'=>'legacy','nationContacts'=>[],'budget'=>[40,40,20],'income'=>[0,0,0]];unset($c);
    $tileDefaults=['improvements'=>[],'owner'=>null,'surveyed'=>false,'flood'=>false,'farm'=>false,'road'=>false,'mine'=>false,'river'=>false,'resource'=>null,'vegetation'=>null,'relief'=>null,'damaged'=>false];
    foreach($s['tiles'] as $tileKey=>$t){$before=$t;$missing=array_diff_key($tileDefaults,$t);if($missing)$t+=$missing;foreach(['farm'=>'L2-I1','road'=>'B3-I1','mine'=>'H3-I1'] as $flag=>$id)if($t[$flag]&&!in_array($id,$t['improvements'],true)){ $equivalent=false;foreach($t['improvements'] as $existing)if((gameRules()[$existing]['op']??null)===$flag)$equivalent=true;if(!$equivalent)$t['improvements'][]=$id;}if($t['owner']===null&&($t['farm']||$t['mine']))foreach($s['cities'] as $city)if(worldDistance($s,$city,$t)<=1){$t['owner']=$city['owner'];break;}if($t!==$before)$s['tiles'][$tileKey]=$t;}unset($t,$before,$missing);
    foreach($s['units'] as &$u){$u+=['standby'=>false,'pausedTurn'=>0,'deferredTurn'=>0,'deferredOrder'=>0,'route'=>[],'hp'=>100,'experience'=>0,'aboard'=>null,'home'=>null,'workList'=>[],'workListReason'=>null];if($u['job']&&in_array($u['job']['type'],['road','farm','mine'],true)){$u['job']['type']=ruleAlias($u['job']['type']);$u['job']['remaining']*=2;}}unset($u);
    foreach($s['cities'] as &$city){$city['buildings']=array_map('ruleAlias',$city['buildings']);if($city['queue'])$city['queue']=ruleAlias($city['queue']);$city+=['specialists'=>0,'worked'=>[],'chronicle'=>[],'health'=>0,'foodNet'=>0,'production'=>2,'growthIn'=>null,'access'=>[],'queueReason'=>null,'progressFraction'=>0,'remainingTurns'=>null,'pendingBuilds'=>[],'residentDoctors'=>0,'residentScholars'=>0,'knowledgeRemainder'=>0,'moneyRemainder'=>0,'seedRemainder'=>0,'productionRemainder'=>0,'productionCredit'=>0,'diseaseRounds'=>($city['disease']??false)?1:0,'diseaseReductionApplied'=>0,'diseaseLossRemainder'=>0,'lastCompleted'=>null,'seaRemainder'=>0,'powerPriority'=>[],'batteryCharge'=>0,'batteryOutage'=>0,'vote'=>null,'voteFoodRemainder'=>0,'voteProductionRemainder'=>0,'explainRemainder'=>0];}unset($city);
}
function isWater(array $t): bool {return in_array($t['ground'],['water','shallow','ice'],true)||isShipCanal($t);}
function findUnit(array $s,int $slot,int $id): int {foreach($s['units'] as $k=>$u)if($u['id']===$id&&$u['owner']===$slot)return $k;throw new RuntimeException('Eigene Einheit nicht verfügbar.');}
function findCity(array $s,int $slot,int $id): int {foreach($s['cities'] as $k=>$c)if($c['id']===$id&&$c['owner']===$slot)return $k;throw new RuntimeException('Eigener Ort nicht verfügbar.');}
function hasWater(array $s,array $t): bool {if($t['river'])return true;foreach(neighbourKeys($s,$t['x'],$t['y']) as $n)if(isWater($s['tiles'][$n])||$s['tiles'][$n]['river'])return true;return false;}
function cityFieldKeys(array $s,array $city): array {$radius=$s['civs'][$city['owner']]['culture']>=60?2:1;$out=[];for($dy=-$radius;$dy<=$radius;$dy++)for($dx=-$radius;$dx<=$radius;$dx++)if($dx||$dy){$k=worldIndex($s,$city['x']+$dx,$city['y']+$dy);if($k!==null)$out[]=$k;}return $out;}
function connectedTiles(array $s,array $city): array {
    $start=$city['y']*$s['w']+$city['x'];$seen=[$start=>true];$q=[$start];
    for($i=0;$i<count($q);$i++){$t=$s['tiles'][$q[$i]];foreach(neighbourKeys($s,$t['x'],$t['y']) as $n){$p=$s['tiles'][$n];if(isset($seen[$n])||($p['damaged']??false)||(!$p['road']&&!array_intersect(['B10-I1','B13-I1'],$p['improvements']))||!landPassable($p)||($p['owner']!==null&&$p['owner']!==$city['owner']))continue;if($p['x']!==$t['x']&&$p['y']!==$t['y']&&(!landPassable($s['tiles'][$t['y']*$s['w']+$p['x']])||!landPassable($s['tiles'][$p['y']*$s['w']+$t['x']])))continue;if($p['river']&&!in_array('bridge',$p['improvements'],true))continue;$seen[$n]=true;$q[]=$n;}}
    return $seen;
}
function localResourceAccess(array $s,array $city): array {
    $out=[];foreach(connectedTiles($s,$city) as $k=>$_){$t=$s['tiles'][$k];if($t['owner']!==$city['owner'])continue;foreach($t['improvements'] as $id){$r=gameRules()[$id]??null;if($t['mine']&&$r&&$r['op']==='mine'&&in_array($r['researchId'],$s['civs'][$city['owner']]['done'],true)&&in_array($t['resource'],$r['resources'],true))$out[$t['resource']]=true;}if($t['resource']==='copper'&&$t['mine']&&in_array('H3',$s['civs'][$city['owner']]['done'],true))$out['copper']=true;if(in_array('H1-I2',$t['improvements'],true)&&in_array('H1',$s['civs'][$city['owner']]['done'],true))$out['stone']=true;}return array_keys($out);
}
function resourceAccess(array $s,array $city):array{
 $resources=array_fill_keys(localResourceAccess($s,$city),true);$net=connectedTiles($s,$city);
 foreach($s['diplomacy']['treaties']??[] as $t){$from=null;$to=null;if($t['a']===$city['owner']){$from=diplomaticCity($s,$t['from']);$to=diplomaticCity($s,$t['to']);}elseif($t['b']===$city['owner']){$from=diplomaticCity($s,$t['to']);$to=diplomaticCity($s,$t['from']);}if(!$from||!$to||!isset($net[$from['y']*$s['w']+$from['x']])||!treatyUsable($s,$t))continue;
  foreach(localResourceAccess($s,$to) as $resource){$knows=$resource==='stone'&&in_array('H1',$s['civs'][$city['owner']]['done'],true);foreach(gameRules() as $r)if($r['op']==='mine'&&in_array($resource,$r['resources'],true)&&in_array($r['researchId'],$s['civs'][$city['owner']]['done'],true))$knows=true;if($knows)$resources[$resource]=true;}
 }
 return array_keys($resources);
}
function buildOptions(array $s,int $slot,array $city): array {
    refreshPower($s);$city=$s['cities'][findCity($s,$slot,$city['id'])];$out=[];$access=resourceAccess($s,$city);foreach(gameRules() as $r){$type=$r['type'];if(!in_array($type,['B','Z','M'],true)||!in_array($r['researchId'],$s['civs'][$slot]['done'],true))continue;if($type==='B'&&in_array($r['id'],$city['buildings'],true))continue;
        if(in_array($r['op'],['ship','containerTerminal','charger','harbour','shipProductionPercent','navalRecovery','lighthouse'],true)&&!hasWater($s,$s['tiles'][$city['y']*$s['w']+$city['x']]))continue;
        if(buildBlockReason($s,$city,$r)!==null)continue;$out[]=$r;
    }$usable=$out;return array_values(array_filter($out,function($r)use($usable,$city,$s){foreach($usable as $next)if($next['replaces']===$r['id']&&!($r['id']==='B10-Z3'&&steamStillNeeded($s,$city))&&!($r['id']==='V15-Z1'&&!electricSeaUsable($s,$city,true)))return false;foreach(activeBuildings($city) as $built)if(($built['replaces']??null)===$r['id'])return false;return true;}));
}
function unitActions(array $s,int $slot,array $u): array {
    $r=unitRule($u);$t=$s['tiles'][$u['y']*$s['w']+$u['x']];$out=pierActions($s,$slot,$u);
    if($r['op']==='protection')foreach([$u['y']*$s['w']+$u['x'],...neighbourKeys($s,$u['x'],$u['y'])] as $key){$target=$s['tiles'][$key];if(($target['damaged']??false)&&$target['owner']===$slot)$out[]=['id'=>'repair','name'=>'Infrastruktur reparieren · '.$target['x'].', '.$target['y'],'x'=>$target['x'],'y'=>$target['y']];}
    if($t['owner']!==null&&$t['owner']!==$slot)return $out;
    if($r['op']==='supply'&&!isWater($t)&&!in_array('M6-I2',$t['improvements'],true)&&in_array('M6',$s['civs'][$slot]['done'],true))$out[]=['id'=>'M6-I2','name'=>'Versorgungsposten errichten'];
    if($r['op']==='worker'&&landPassable($t)){
        if(in_array('B8',$s['civs'][$slot]['done'],true))foreach([$u['y']*$s['w']+$u['x'],...neighbourKeys($s,$u['x'],$u['y'])] as $key){$target=$s['tiles'][$key];if(!in_array('B8-I1',$target['improvements'],true)&&($target['owner']===null||$target['owner']===$slot)&&lockSite($s,$target))$out[]=['id'=>'B8-I1','name'=>'Schleuse errichten · '.$target['x'].', '.$target['y'],'x'=>$target['x'],'y'=>$target['y']];}
        if(in_array('B5',$s['civs'][$slot]['done'],true))foreach(neighbourKeys($s,$u['x'],$u['y']) as $key){$target=$s['tiles'][$key];if(isShipCanal($target)&&!in_array('bridge',$target['improvements'],true)&&($target['owner']===null||$target['owner']===$slot))$out[]=['id'=>'B5-I1','name'=>'Kanalbrücke errichten · '.$target['x'].', '.$target['y'],'x'=>$target['x'],'y'=>$target['y']];}
        if($t['vegetation'])$out[]=['id'=>'clear','name'=>'Wald roden'];
        foreach(localInfrastructure($s,$slot,$t) as $o){if(in_array($o['id'],$t['improvements'],true)||in_array($o['op'],['ferry','supplyPost','lock','pier'],true))continue;if($o['op']==='drip'&&!canDrip($s,$t,$slot))continue;if($o['op']==='electricRail'&&!canElectrify($s,$t,$slot))continue;if($o['op']==='dataLine'&&(!landPassable($t)||$t['owner']!==$slot))continue;if($o['op']==='railDepot'&&!railTile($t,$slot))continue;if($o['op']==='powerLine'&&(!landPassable($t)||$t['owner']!==$slot))continue;if($o['op']==='millCanal'&&!canExtendMillCanal($s,$t,$slot))continue;if($o['op']==='shipCanal'&&!canExtendShipCanal($s,$t,$slot))continue;if($o['op']==='rail'&&(!landPassable($t)||($t['river']&&!in_array('bridge',$t['improvements'],true))))continue;if($o['op']==='mine'&&!in_array($t['resource'],$o['resources'],true))continue;if($o['op']==='quarry'&&!$t['relief']&&$t['resource']!=='stone')continue;if(in_array($o['op'],['farm','irrigation'],true)&&!in_array($t['ground'],['grass','steppe','marsh'],true)&&!in_array('L6-I1',$t['improvements'],true))continue;if($o['op']==='soil'&&($t['ground']!=='sand'||$t['relief']||!hasWater($s,$t)))continue;if(in_array($o['op'],['irrigation','levee'],true)&&!hasWater($s,$t))continue;if($o['op']==='bridge'&&((!$t['river']&&!isShipCanal($t))||in_array('bridge',$t['improvements'],true)))continue;if($o['op']==='road'&&(($t['river']&&!in_array('bridge',$t['improvements'],true))||$t['road']))continue;$out[]=['id'=>$o['id'],'name'=>$o['name']];}
    }if($r['op']==='surveyor'&&!$t['surveyed'])$out[]=['id'=>'survey','name'=>'Standort vermessen'];return $out;
}
function splitYield(int $total,array $budget): array {
    $out=[];$rest=[];foreach($budget as $i=>$v){$out[$i]=intdiv($total*$v,100);$rest[$i]=($total*$v)%100;}$missing=$total-array_sum($out);for($n=0;$n<$missing;$n++){$key=array_search(max($rest),$rest,true);$out[$key]++;$rest[$key]=-1;}return $out;
}
require_once __DIR__.'/economy.php';
require_once __DIR__.'/orders.php';
