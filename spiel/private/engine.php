<?php
declare(strict_types=1);
require_once __DIR__.'/content.php';require_once __DIR__.'/rules.php';require_once __DIR__.'/world.php';
require_once __DIR__.'/city-names.php';
require_once __DIR__.'/combat-view.php';
function rnd(array &$s,int $max): int {$s['rng']=($s['rng']*1664525+1013904223)&0xffffffff;return $s['rng']%$max;}
function reveal(array &$s): void {
    foreach($s['civs'] as $i=>&$c){$visible=[];
        foreach(array_merge($s['units'],$s['cities']) as $p)if($p['owner']===$i&&!($p['aboard']??null)&&!isset($p['transit'])){
            $radius=isset($p['type'])&&unitRule($p)['op']==='scout'?3:(isset($p['type'])?(unitRule($p)['sight']??2):2);
            for($dy=-$radius;$dy<=$radius;$dy++)for($dx=-$radius;$dx<=$radius;$dx++){$k=worldIndex($s,$p['x']+$dx,$p['y']+$dy);if($k!==null){$visible[$k]=true;$c['seen'][$k]=true;$c['memory'][$k]=$s['tiles'][$k];}}
        }
        foreach($s['cities'] as $city)if($city['owner']===$i&&cityBonus($city,'lighthouse')){for($dy=-cityBonus($city,'lighthouse');$dy<=cityBonus($city,'lighthouse');$dy++)for($dx=-cityBonus($city,'lighthouse');$dx<=cityBonus($city,'lighthouse');$dx++){$k=worldIndex($s,$city['x']+$dx,$city['y']+$dy);if($k!==null&&in_array($s['tiles'][$k]['ground'],['water','shallow'],true)){$visible[$k]=true;$c['seen'][$k]=true;$c['memory'][$k]=$s['tiles'][$k];}}}
        foreach($s['recon']??[] as $scan)if($scan['owner']===$i&&$scan['expires']>=$s['turn'])for($dy=-$scan['radius'];$dy<=$scan['radius'];$dy++)for($dx=-$scan['radius'];$dx<=$scan['radius'];$dx++){$k=worldIndex($s,$scan['x']+$dx,$scan['y']+$dy);if($k!==null){$visible[$k]=true;$c['seen'][$k]=true;$c['memory'][$k]=$s['tiles'][$k];}}
        if($i===0&&($s['test']['enabled']??false)===true&&($s['test']['reveal']??false)===true)foreach($s['tiles'] as $key=>$tile){$visible[$key]=true;$c['seen'][$key]=true;$c['memory'][$key]=$tile;}
        $c['nationContacts']??=[];foreach(array_merge($s['units'],$s['cities']) as $contact)if($contact['owner']!==$i&&!($contact['aboard']??null)&&!isset($contact['transit'])&&isset($visible[$contact['y']*$s['w']+$contact['x']]))$c['nationContacts'][$contact['owner']]=civilizationNation($s,$contact['owner']);
        $c['visible']=$visible;$c['cityMemory']??=[];foreach($c['cityMemory'] as $id=>$p)if(isset($visible[$p['y']*$s['w']+$p['x']]))unset($c['cityMemory'][$id]);
        foreach($s['cities'] as $city)if(isset($visible[$city['y']*$s['w']+$city['x']]))$c['cityMemory'][$city['id']]=array_intersect_key($city,array_flip(['id','owner','name','x','y','population']));
    }unset($c);
    wakeStandbyOnContact($s);
}
function playerView(array $s,int $slot=0): array {
    if(($s['test']['enabled']??false)===true)$s['test']['civilizations']=array_map(fn($c)=>array_intersect_key($c,array_flip(['slot','kind','era','money','knowledge','culture'])),$s['civs']);
    if(isset($s['test']['snapshots']))$s['test']['snapshots']=array_map(fn($snapshot)=>['id'=>$snapshot['id'],'label'=>$snapshot['label'],'turn'=>$snapshot['state']['turn']],$s['test']['snapshots']);
    $s=copyGameState($s);
    hydrate($s);refreshPower($s);$activation=activationView($s,$slot);$victory= victoryView($s,$slot);$arrivals=arrivalTradeOffers($s,$slot);$combatIndex=combatTargetIndex($s,$slot);$s['recon']=array_values(array_filter($s['recon'],fn($r)=>$r['owner']===$slot));$s['conferences']=array_values(array_filter($s['conferences'],fn($p)=>in_array($slot,$p['members'],true)));$diplomacy=diplomaticView($s,$slot);foreach($s['units'] as &$u){if($u['owner']===$slot){$u['attackTargets']=combatTargets($s,$slot,$u,$combatIndex);if(isset($arrivals[$u['id']]))$u['arrivalTrade']=$arrivals[$u['id']];$u['actions']=unitActions($s,$slot,$u);$u['ferryTargets']=[];$u['crossTargets']=[];$u['embassyTargets']=[];
        foreach($s['cities'] as $target){$line=availableFerry($s,$u,$target['id']);if($line)$u['crossTargets'][]=['id'=>$target['id'],'name'=>$target['name']];
            if(unitRule($u)['op']==='envoy'&&!isset($u['diplomacyOffer'])&&$target['owner']!==$slot&&worldDistance($s,$u,$target)<=1&&isset($s['civs'][$slot]['visible'][$target['y']*$s['w']+$target['x']])&&!hasEmbassy($s,$slot,$target['owner']))$u['embassyTargets'][]=['id'=>$target['id'],'name'=>$target['name']];
            if(unitRule($u)['op']==='worker'&&in_array('V5',$s['civs'][$slot]['done'],true)&&!$line)foreach($s['cities'] as $from)if($from['x']===$u['x']&&$from['y']===$u['y']&&ferryPath($s,$slot,$from,$target))$u['ferryTargets'][]=['id'=>$target['id'],'name'=>$target['name']];
        }
        $u['canSupplyPulse']=(unitRule($u)['supplyTrain']??false)&&railTile($s['tiles'][$u['y']*$s['w']+$u['x']],$slot)&&in_array('M11-I2',$s['tiles'][$u['y']*$s['w']+$u['x']]['improvements'],true);$u['trainTargets']=[];$u['railTargets']=[];$u['canAlightTrain']=false;
        if(!$u['aboard']&&!isset($u['transit'])&&!isset($u['group'])&&ownStation($s,$slot,$u['x'],$u['y']))foreach($s['units'] as $train)if($train['owner']===$slot&&unitRule($train)['op']==='train'&&$train['x']===$u['x']&&$train['y']===$u['y']&&!in_array(unitRule($u)['op'],['ship','train','airScout'],true)&&count(array_filter($s['units'],fn($p)=>$p['aboard']===$train['id']))<unitRule($train)['capacity'])$u['trainTargets'][]=$train['id'];
        if($u['aboard'])foreach($s['units'] as $carrier)if($carrier['id']===$u['aboard']&&unitRule($carrier)['op']==='train')$u['canAlightTrain']=(bool)ownStation($s,$slot,$u['x'],$u['y']);
        if(unitRule($u)['op']==='train')foreach($s['cities'] as $target)if(ownStation($s,$slot,$target['x'],$target['y'])&&($u['x']!==$target['x']||$u['y']!==$target['y'])){try{routeTo($s,$u,$target['x'],$target['y']);$u['railTargets'][]=['name'=>$target['name'],'x'=>$target['x'],'y'=>$target['y']];}catch(RuntimeException $e){}}
    }$u['definition']=unitRule($u);}unset($u);
    foreach($s['cities'] as &$city)if($city['owner']===$slot){$city['dataKnowledge']=dataKnowledge($s,$city);$city['canSatellite']=cityBonus($city,'satellite')&&($city['satelliteTurn']??0)!==$s['turn'];$city['options']=buildOptions($s,$slot,$city);$city['era']=$s['civs'][$slot]['era'];$city['queueCapacity']=queueCapacity($city);$city['specialistSlots']=specialistSlots($city);$city['waterConnected']=waterSupply($s,$city);$city['millConnected']=civicWaterNetwork($s,$city,'B7-I1',$slot);$city['sewerConnected']=civicWaterNetwork($s,$city,'K8-I1',$slot);$city['treatyTargets']=[];$city['hostedEmbassies']=[];
        foreach($s['cities'] as $other)if($other['owner']!==$slot&&isset($s['civs'][$slot]['cityMemory'][$other['id']])&&in_array('G7',$s['civs'][$slot]['done'],true)&&treatyUsable($s,['a'=>$slot,'b'=>$other['owner'],'from'=>$city['id'],'to'=>$other['id']]))$city['treatyTargets'][]=['id'=>$other['id'],'name'=>$other['name']];
        foreach($s['diplomacy']['embassies'] as $e)if($e['city']===$city['id']&&embassyUsable($s,$e))$city['hostedEmbassies'][]=$e['a'];
    }unset($city);
    foreach($s['cities'] as &$city)if($city['owner']===$slot){$city['tradeCapacity']=tradeCapacity($city);$city['tradeUsed']=tradeSlotsUsed($s,$city['id']);}unset($city);
    $s['groups']=array_values(array_filter($s['groups'],fn($g)=>$g['owner']===$slot));
    $power=powerSnapshot($s);$c=$s['civs'][$slot];$s['tiles']=array_map(fn($t)=>isset($c['visible'][$t['y']*$s['w']+$t['x']])?$t:($c['memory'][$t['y']*$s['w']+$t['x']]??['x'=>$t['x'],'y'=>$t['y'],'ground'=>'unknown']),$s['tiles']);
    foreach($s['tiles'] as &$tile){$key=$tile['y']*$s['w']+$tile['x'];if(($tile['owner']??null)===$slot&&isset($c['visible'][$key])){if(in_array('L13-I1',$tile['improvements']??[],true))$tile['irrigationPowered']=tilePowered($s,$key,$power);if(in_array('B13-I1',$tile['improvements']??[],true))$tile['electricPowered']=tilePowered($s,$key,$power);}}unset($tile);
    foreach(['units','cities'] as $key)$s[$key]=array_values(array_filter($s[$key],fn($p)=>$p['owner']===$slot||(!($p['aboard']??null)&&!isset($p['transit'])&&isset($c['visible'][$p['y']*$s['w']+$p['x']]))));
    foreach($s['units'] as &$u)if($u['owner']!==$slot)$u=array_intersect_key($u,array_flip(['id','owner','type','x','y','hp','definition']));unset($u);
    $known=[];foreach($s['cities'] as $city){if($city['owner']!==$slot)$city=array_intersect_key($city,array_flip(['id','owner','name','x','y','population']));$known[$city['id']]=$city;}
    foreach($c['cityMemory']??[] as $id=>$city)if(!isset($known[$id])){$city=array_intersect_key($city,array_flip(['id','owner','name','x','y','population']));$city['lastKnown']=true;$known[$id]=$city;}$s['cities']=array_values($known);
    $s['activation']=$activation;$s['victory']=$victory;$s['diplomacy']=$diplomacy;$s['trade']=array_values(array_filter($s['trade'],fn($r)=>$r['owner']===$slot));$s['ferries']=array_values(array_filter($s['ferries'],fn($r)=>$r['owner']===$slot));$c['nationName']=nationName($c['nation']);$c['nationNames']=[];foreach(array_unique([$c['nation'],...array_values($c['nationContacts'])]) as $nationId)$c['nationNames'][$nationId]=nationName($nationId);$c['groupCapacity']=groupCapacity($s,$slot);$c['formationCapacity']=formationCapacity($s,$slot);$s['civs']=[$c];unset($s['rng'],$s['seed'],$s['nextUnit'],$s['nextGroupId'],$s['nextConferenceId']);$s['rules']=gameRules();$s['implementedResearch']=implementedResearch();$s['eras']=catalog()['eras'];$s['choices']=$c['active']?[]:choices($c['done'],true);return $s;
}
function found(array &$s,int $slot,int $uid,mixed $name=null): void {
    $k=findUnit($s,$slot,$uid);$u=$s['units'][$k];if(unitRule($u)['op']!=='settler')throw new RuntimeException('Kein eigener Siedler ausgewählt.');
    foreach($s['cities'] as $city)if(worldDistance($s,$city,$u)<3)throw new RuntimeException('Zu nahe an einem Ort.');
    $name=$name===null?((civilizationNation($s,$slot)!=='legacy'||($s['civs'][$slot]['kind']??'human')==='ai')?automaticCityName($s,$slot):(['Morgenau','Felsenried','Sonnenfurt'][$slot%3].' '.(count($s['cities'])+1))):validateCityName($name);
    $s['cities'][]=['id'=>count($s['cities'])+1,'owner'=>$slot,'name'=>$name,'x'=>$u['x'],'y'=>$u['y'],'population'=>1,'food'=>0,'buildings'=>[],'queue'=>null,'progress'=>0];array_splice($s['units'],$k,1);
}
function legacyCommand(array $s,int $slot,string $action,array $p): array {
    if($action==='found')found($s,$slot,(int)($p['unit']??0),array_key_exists('name',$p)?validateCityName($p['name']):null);
    elseif($action==='research'){$c=&$s['civs'][$slot];if($c['active']||!in_array($p['id']??'',array_column(choices($c['done'],true),'id'),true))throw new RuntimeException('Forschung nicht verfügbar.');$c['active']=$p['id'];unset($c);}
    else throw new RuntimeException('Ungültige Grundaktion.');$s['version']++;reveal($s);return $s;
}
require_once __DIR__.'/simulation.php';
