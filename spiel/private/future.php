<?php
declare(strict_types=1);
function futureRules():array{return [
 'L15-Z1'=>['op'=>'worker','value'=>2,'farmWorkMultiplier'=>2,'workLists'=>true],
 'L15-B2'=>['op'=>'farmProduction','value'=>1,'fieldsPerProduction'=>1],
 'L16-B1'=>['op'=>'food','value'=>4,'powerDemand'=>1],
 'H15-B1'=>['op'=>'production','value'=>10,'powerDemand'=>2,'upkeep'=>2,'bonuses'=>['allOrderPercent'=>10]],
 'H16-B1'=>['op'=>'production','value'=>10,'powerDemand'=>2,'upkeep'=>1,'bonuses'=>['allOrderPercent'=>10]],
 'B15-B1'=>['op'=>'powerReceiver','value'=>1,'batteryCapacity'=>24],
 'B16-B1'=>['op'=>'housing','value'=>8,'bonuses'=>['residentEnergy'=>1]],
 'V15-Z1'=>['op'=>'ship','value'=>5,'capacity'=>0,'ocean'=>true,'containerShip'=>true,'cost'=>28,'upkeep'=>1],
 'V16-Z1'=>['op'=>'ship','value'=>5,'capacity'=>0,'ocean'=>true,'containerShip'=>true,'electricShip'=>true,'cost'=>32,'upkeep'=>0],
 'V16-B2'=>['op'=>'charger','value'=>1,'powerDemand'=>1],
 'W15-B1'=>['op'=>'explainAI','value'=>25],
 'W16-B1'=>['op'=>'autonomousLab','value'=>12,'powerDemand'=>2],
 'G15-B1'=>['op'=>'vote','value'=>10],
 'G16-B1'=>['op'=>'planning','value'=>15],
 'M15-M1'=>['op'=>'airScout','value'=>10,'speed'=>0,'cost'=>28,'repeatRecon'=>true],
 'M16-M1'=>['op'=>'protection','value'=>2,'attack'=>4,'defense'=>8,'cost'=>24,'upkeep'=>2],
 'M16-B2'=>['op'=>'repairCoordination','value'=>2],
 'K15-B1'=>['op'=>'fullRecovery','value'=>100],
 'K16-B1'=>['op'=>'fullRecovery','value'=>100,'powerDemand'=>2,'bonuses'=>['health'=>4]],
];}
function extractionRules():array{
 $spec=['H1-I3-wood'=>['Holzfällerlager','H1','wood',1],'L5-I2-horses'=>['Gestüt','L5','horses',1],'H13-I2-lithium'=>['Lithiumbergwerk','H13','lithium',3],'H13-I3-rare-earths'=>['Spezialbergwerk','H13','rare-earths',3],'H10-I2-oil'=>['Ölförderanlage','H10','oil',3],'H10-I3-gas'=>['Gasförderanlage','H10','gas',3]];$r=[];
 foreach($spec as $id=>[$name,$research,$resource,$value])$r[$id]=['id'=>$id,'name'=>$name,'type'=>'I','researchId'=>$research,'replaces'=>null,'condition'=>null,'op'=>'mine','value'=>$value,'resources'=>[$resource]];return $r;
}
function researchComplete(array $c):bool{return !array_diff(array_column(catalog()['nodes'],'id'),$c['done']);}
function fieldProduction(array $city,int $fields):int{$sum=0;foreach(activeBuildings($city) as $r)if($r['op']==='farmProduction')$sum+=intdiv($fields,$r['fieldsPerProduction']??2)*$r['value'];return $sum;}
function portsCharged(array $s,array $a,array $b):bool{return cityBonus($a,'containerTerminal')&&cityBonus($b,'containerTerminal')&&in_array('V16-B2',$a['power']['powered']??[],true)&&in_array('V16-B2',$b['power']['powered']??[],true);}
function electricSeaUsable(array $s,array $city,bool $all=false):bool{
 refreshPower($s);$city=$s['cities'][findCity($s,$city['owner'],$city['id'])];$usable=false;foreach($s['cities'] as $other)if($other['owner']===$city['owner']&&$other['id']!==$city['id']&&cityBonus($other,'containerTerminal')&&seaPath($s,$city,$other)){if(portsCharged($s,$city,$other))$usable=true;elseif($all)return false;}return $usable;
}
function hasRepairCoordination(array $s,int $slot):bool{foreach($s['cities'] as $city)if($city['owner']===$slot&&cityBonus($city,'repairCoordination'))return true;return false;}
function futureCommand(array &$s,int $slot,string $action,array $p):void{
 if($action==='vote'){$k=findCity($s,$slot,(int)($p['city']??0));$c=$s['cities'][$k];if(!cityBonus($c,'vote')||!in_array($p['focus']??null,['food','production'],true)||(($c['vote']['remaining']??0)>0&&($c['vote']['owner']??null)===$slot))throw new RuntimeException('Eigenes Bürgerforum ohne laufende Abstimmung und gültiger Schwerpunkt erforderlich.');$s['cities'][$k]['vote']=['owner'=>$slot,'focus'=>$p['focus'],'remaining'=>cityBonus($c,'planning')?15:10];return;}
 $k=findUnit($s,$slot,(int)($p['unit']??0));$u=$s['units'][$k];if($u['aboard']||isset($u['group'])||isset($u['transit']))throw new RuntimeException('Freie eigene Einheit erforderlich.');
 if($action==='setWorkList'){if(!(unitRule($u)['workLists']??false))throw new RuntimeException('Agrarroboter erforderlich.');$tasks=$p['tasks']??null;if(!is_array($tasks)||!array_is_list($tasks)||count($tasks)>16)throw new RuntimeException('Höchstens sechzehn Arbeitsaufträge erlaubt.');foreach($tasks as $t){$key=is_int($t['x']??null)&&is_int($t['y']??null)?(worldPositionValid($s,$t['x'],$t['y'])?worldIndex($s,$t['x'],$t['y']):null):null;$job=$t['job']??null;if($key===null||!isset($s['civs'][$slot]['seen'][$key])||!is_string($job)||(!in_array($job,['clear','survey'],true)&&((gameRules()[$job]['type']??null)!=='I'||!in_array(gameRules()[$job]['researchId'],$s['civs'][$slot]['done'],true))))throw new RuntimeException('Arbeitsliste enthält ein ungültiges oder unbekanntes Ziel.');}$s['units'][$k]['workList']=$tasks;$s['units'][$k]['workListReason']=null;$s['units'][$k]['job']=null;$s['units'][$k]['route']=[];processWorkList($s,$u['id']);return;}
 if(!(unitRule($u)['repeatRecon']??false))throw new RuntimeException('Autonomer Aufklärer erforderlich.');if($action==='stopObservation'){unset($s['units'][$k]['observation'],$s['units'][$k]['observationReason']);return;}
 $x=$p['x']??null;$y=$p['y']??null;$home=diplomaticCity($s,$u['home']??0);if(!is_int($x)||!is_int($y)||worldIndex($s,$x,$y)===null||!$home||$home['owner']!==$slot||!cityBonus($home,'airfield')||worldDistance($s,['x'=>$x,'y'=>$y],$home)>10)throw new RuntimeException('Ziel innerhalb zehn Feldern um den eigenen Heimatflugplatz erforderlich.');$s['units'][$k]['observation']=['x'=>$x,'y'=>$y];$s['units'][$k]['observationReason']=null;if(($u['reconTurn']??0)!==$s['turn'])intelligenceCommand($s,$slot,'airRecon',['unit'=>$u['id'],'x'=>$x,'y'=>$y]);
}
function processWorkList(array &$s,int $id):void{
 $index=null;foreach($s['units'] as $k=>$u)if($u['id']===$id)$index=$k;if($index===null)return;$u=$s['units'][$index];if(!($u['workList']??[])||$u['job']||$u['route']||$u['aboard']||isset($u['group'])||isset($u['transit']))return;$t=$u['workList'][0];
 try{if($u['x']!==$t['x']||$u['y']!==$t['y']){$s=command($s,$u['owner'],'route',['unit'=>$id,'x'=>$t['x'],'y'=>$t['y'],'fromList'=>true]);}else{$s=command($s,$u['owner'],'work',['unit'=>$id,'job'=>$t['job'],'fromList'=>true]);$index=findUnit($s,$u['owner'],$id);array_shift($s['units'][$index]['workList']);}$index=findUnit($s,$u['owner'],$id);$s['units'][$index]['workListReason']=null;}
 catch(RuntimeException $e){$index=findUnit($s,$u['owner'],$id);$s['units'][$index]['workListReason']=$e->getMessage();}
}
function repeatObservations(array &$s):void{foreach($s['units'] as $u)if(isset($u['observation'])&&($u['reconTurn']??0)!==$s['turn']){try{intelligenceCommand($s,$u['owner'],'airRecon',['unit'=>$u['id']]+$u['observation']);$s['units'][findUnit($s,$u['owner'],$u['id'])]['observationReason']=null;}catch(RuntimeException $e){$s['units'][findUnit($s,$u['owner'],$u['id'])]['observationReason']=$e->getMessage();}}}
function settleStorage(array &$s,array $power):void{
 $networks=[];foreach($s['cities'] as $k=>$c){$p=$power[$c['id']];$networks[$p['network']]['power']=$p;$networks[$p['network']]['members'][]=$k;}
 foreach($networks as $net){$p=$net['power'];$spare=$p['available'];$spent=$p['capacity']-$p['available'];foreach($net['members'] as $k){$c=&$s['cities'][$k];if(!in_array('B15-B1',$c['buildings'],true)){unset($c);continue;}if($p['gridGeneration']>0){$c['batteryOutage']=0;$gain=min($spare,24-$c['batteryCharge']);$c['batteryCharge']+=$gain;$spare-=$gain;}else{$eligible=$c['batteryOutage']<3;$c['batteryOutage']=min(3,$c['batteryOutage']+1);$loss=$eligible?min($spent,$c['batteryCharge']):0;$c['batteryCharge']-=$loss;$spent-=$loss;}unset($c);}}
}
function voteBonus(array $city,string $focus):int{return (($city['vote']['owner']??null)===$city['owner']&&($city['vote']['remaining']??0)>0&&$city['vote']['focus']===$focus)?10:0;}
function economicForecast(array $s,int $slot,int $id):array{$k=findCity($s,$slot,$id);if(!cityBonus($s['cities'][$k],'planning')||!cityBonus($s['cities'][$k],'vote'))throw new RuntimeException('Eigenes Planungsinstitut und Bürgerforum erforderlich.');$result=['version'=>$s['version'],'duration'=>15,'variants'=>[]];foreach(['food','production'] as $focus){$trial=copyGameState($s);$trial['cities'][$k]['vote']=['owner'=>$slot,'focus'=>$focus,'remaining'=>15];economy($trial);$c=$trial['cities'][$k];$result['variants'][$focus]=array_intersect_key($c,array_flip(['foodNet','production','knowledgeProduction','moneyProduction']));}return $result;}
function applyDisaster(array &$s,int $key):void{
 $t=&$s['tiles'][$key];if($t['damaged']||!$t['improvements'])return;foreach($s['cities'] as $city)if($city['x']===$t['x']&&$city['y']===$t['y'])return;$t['damaged']=true;$t['damageTurn']=$s['turn'];$t['damageCause']='Hochwasser';if($t['owner']===0)$s['report'][]='Hochwasser: Infrastruktur ausgefallen bei '.$t['x'].', '.$t['y'];unset($t);
}
function aiFuture(array &$s,int $slot):void{
 foreach($s['cities'] as $city)if($city['owner']===$slot&&cityBonus($city,'vote')&&!voteBonus($city,'food')&&!voteBonus($city,'production')){try{$s=command($s,$slot,'vote',['city'=>$city['id'],'focus'=>$city['foodNet']<1?'food':'production']);}catch(RuntimeException $e){}}
 foreach($s['units'] as $u)if($u['owner']===$slot){if((unitRule($u)['repeatRecon']??false)&&!isset($u['observation'])){try{$s=command($s,$slot,'setObservation',['unit'=>$u['id'],'x'=>(($s['wrapX']??false)?worldX($s,$u['x']+6):max(0,min($s['w']-1,$u['x']+6))),'y'=>$u['y']]);}catch(RuntimeException $e){}}
  if(unitRule($u)['op']==='protection'&&!$u['job'])foreach(unitActions($s,$slot,$u) as $a)if($a['id']==='repair'){try{$s=command($s,$slot,'work',['unit'=>$u['id'],'job'=>'repair','x'=>$a['x'],'y'=>$a['y']]);}catch(RuntimeException $e){}break;}
  if((unitRule($u)['workLists']??false)&&!$u['job']&&!($u['workList']??[]))foreach(unitActions($s,$slot,$u) as $a)if(in_array(gameRules()[$a['id']]['op']??null,['farm','road','mine'],true)){try{$s=command($s,$slot,'setWorkList',['unit'=>$u['id'],'tasks'=>[['x'=>$u['x'],'y'=>$u['y'],'job'=>$a['id']]]]);}catch(RuntimeException $e){}break;}
 }
}
function stagedTurn(array $s,int $slot,string $action):array{
 if($action==='beginTurn'){if($s['phase']!=='orders'||isset($s['turnJob']))throw new RuntimeException('Runde wird bereits verarbeitet.');if(!$s['civs'][$slot]['active']&&choices($s['civs'][$slot]['done'],true))throw new RuntimeException('Bitte zuerst eine Forschung wählen.');maintainDiplomacy($s);maintainConferences($s);$s['phase']='ai';$s['turnJob']=['owner'=>$slot,'turn'=>$s['turn'],'nextAi'=>1];}
 else{if($s['phase']!=='ai'||($s['turnJob']['owner']??null)!==$slot||($s['turnJob']['turn']??null)!==$s['turn'])throw new RuntimeException('Keine eigene unterbrochene Runde verfügbar.');$next=$s['turnJob']['nextAi'];$s['internalTurn']=true;
  if($next<count($s['civs'])){if($s['civs'][$next]['kind']==='ai')aiOrders($s,$next);$s['turnJob']['nextAi']++;}
  else{$s['skipAi']=true;advanceTurn($s,$slot);$s['phase']='orders';unset($s['turnJob']);}unset($s['internalTurn'],$s['skipAi']);
 }
 refreshPower($s);$s['version']++;reveal($s);return $s;
}
