<?php
declare(strict_types=1);
function informationRules():array{return [
 'L13-I1'=>['op'=>'drip','value'=>2,'powerDemand'=>1],
 'L14-B1'=>['op'=>'soilFood','value'=>1,'fieldLimit'=>100],
 'H13-B1'=>['op'=>'electronics','value'=>3,'powerDemand'=>1,'bonuses'=>['knowledge'=>3,'production'=>3]],
 'H14-B1'=>['op'=>'production','value'=>10,'powerDemand'=>2,'bonuses'=>['repeatProductionPercent'=>10]],
 'B13-I1'=>['op'=>'electricRail','value'=>1],
 'B13-Z2'=>['op'=>'train','value'=>18,'speed'=>36,'capacity'=>6,'electric'=>true,'cost'=>32,'requires'=>['iron']],
 'B14-B1'=>['op'=>'station','value'=>1,'bonuses'=>['trainRange'=>4]],
 'V13-Z1'=>['op'=>'ship','value'=>5,'capacity'=>0,'ocean'=>true,'containerShip'=>true,'cost'=>24],
 'V13-B2'=>['op'=>'containerTerminal','value'=>1],
 'V14-Z1'=>['op'=>'ship','value'=>7,'capacity'=>0,'sight'=>6,'ocean'=>true],
 'W13-I1'=>['op'=>'dataLine','value'=>1],
 'W13-B2'=>['op'=>'dataNode','value'=>1],
 'W14-B1'=>['op'=>'knowledge','value'=>14,'powerDemand'=>3],
 'G13-B1'=>['op'=>'tradeExtra','value'=>2,'bonuses'=>['seaIncomePercent'=>20]],
 'G14-B1'=>['op'=>'specialist','value'=>2,'specialistSlots'=>2,'queueCapacity'=>6,'powerDemand'=>1],
 'M13-M1'=>['op'=>'airScout','value'=>6,'speed'=>0,'cost'=>24],
 'M13-B2'=>['op'=>'airfield','value'=>1],
 'M14-B1'=>['op'=>'satellite','value'=>1],
 'K13-B1'=>['op'=>'health','value'=>8,'powerDemand'=>2,'bonuses'=>['recoveryMultiplier'=>2,'knowledge'=>4]],
 'K14-B1'=>['op'=>'diseaseShortening','value'=>3,'bonuses'=>['knowledge'=>3]],
];}
function informationPower(array $s,?int $trialCity=null,?string $trialBuilding=null):array{
 $result=[];$tiles=[];$byKey=[];$powerCities=[];foreach($s['cities'] as $c){$buildings=array_values($c['buildings']);if($c['id']===$trialCity&&!in_array($trialBuilding,$buildings,true))$buildings[]=$trialBuilding;$snapshot=['id'=>$c['id'],'owner'=>$c['owner'],'x'=>$c['x'],'y'=>$c['y'],'buildings'=>$buildings,'powerPriority'=>array_values($c['powerPriority']??[]),'batteryCharge'=>$c['batteryCharge']??0,'batteryOutage'=>$c['batteryOutage']??0];$powerCities[]=$snapshot;$byKey[$c['y']*$s['w']+$c['x']]=$snapshot;}
 foreach($powerCities as $origin){if(isset($result[$origin['id']]))continue;$owner=$origin['owner'];$start=$origin['y']*$s['w']+$origin['x'];$queue=[$start];$seen=[$start=>true];$members=[];$generation=0;$wired=false;$rails=[];
  for($i=0;$i<count($queue);$i++){$k=$queue[$i];$t=$s['tiles'][$k];$c=$byKey[$k]??null;if($c&&$c['owner']===$owner){$members[$c['id']]=$c;if(in_array('H12-B1',$c['buildings'],true)&&in_array('coal',resourceAccess($s,$c),true))$generation+=8;}
   $conductor=(bool)array_intersect(['B12-I1','B13-I1'],$t['improvements']);$terminal=$c&&$c['owner']===$owner&&(bool)array_intersect(['H12-B1','B12-B2','B15-B1'],$c['buildings']);if(!$terminal&&!$conductor)continue;if(in_array('B13-I1',$t['improvements'],true)&&railTile($t,$owner)&&!$t['flood'])$rails[]=$k;
   foreach([[0,-1],[1,0],[0,1],[-1,0]] as [$dx,$dy]){$n=worldIndex($s,$t['x']+$dx,$t['y']+$dy);if($n===null||isset($seen[$n]))continue;$p=$s['tiles'][$n];$target=$byKey[$n]??null;$end=$target&&$target['owner']===$owner&&(bool)array_intersect(['H12-B1','B12-B2','B15-B1'],$target['buildings']);if($p['owner']!==$owner||(!(bool)array_intersect(['B12-I1','B13-I1'],$p['improvements'])&&!$end)||$p['flood']||($p['damaged']??false))continue;$seen[$n]=true;$queue[]=$n;$wired=true;}
  }
  ksort($members);$gridGeneration=$generation;$battery=0;if(!$generation)foreach($members as $c)if(in_array('B15-B1',$c['buildings'],true)&&$c['batteryOutage']<3)$battery+=$c['batteryCharge'];$batteryGeneration=min(8,$battery);$generation+=$batteryGeneration;$capacity=$wired?min(8,$generation):$generation;$traction=$rails&&$capacity>=2;$left=$capacity-($traction?2:0);$demand=$rails?2:0;$allocated=[];$fieldOwners=[];$suppressed=[];
  foreach($members as $id=>$c){$allocated[$id]=[];$receiver=(bool)array_intersect(['H12-B1','B12-B2','B15-B1'],$c['buildings']);$priority=array_values(array_unique(array_merge($c['powerPriority']??[],['W10-B1','W14-B1','W12-B1','H16-B1','H15-B1','H14-B1','H13-B1','G14-B1','K16-B1','K13-B1','L16-B1','W16-B1','V16-B2'])));$blocked=[];
   $served=[];$desired=[];foreach($priority as $building){if(!in_array($building,$c['buildings'],true)||isset($blocked[$building]))continue;$need=gameRules()[$building]['powerDemand']??($building==='W10-B1'?1:0);if(!$need)continue;$family=powerFamily($building);if(isset($served[$family]))continue;if(!isset($desired[$family])){$max=$need;foreach($c['buildings'] as $other)if(powerFamily($other)===$family)$max=max($max,gameRules()[$other]['powerDemand']??0);$demand+=$max;$desired[$family]=true;}if($receiver&&$left>=$need){$left-=$need;$allocated[$id][]=$building;$served[$family]=true;$old=gameRules()[$building]['replaces'];while($old){$blocked[$old]=true;$old=gameRules()[$old]['replaces']??null;}}}$suppressed[$id]=array_keys($blocked);
   if($receiver)foreach(connectedTiles($s,$c) as $k=>$_)if(!isset($fieldOwners[$k])&&$s['tiles'][$k]['owner']===$owner&&in_array('L13-I1',$s['tiles'][$k]['improvements'],true)&&in_array($k,cityFieldKeys($s,$c),true))$fieldOwners[$k]=$id;
  }
  foreach($fieldOwners as $k=>$id){$demand++;if($left>0){$tiles[$k]=true;$left--;}}
  foreach($rails as $k)if($traction)$tiles[$k]=true;
  foreach($members as $id=>$c){$consumers=array_values(array_filter($c['buildings'],fn($id)=>isset(gameRules()[$id]['powerDemand'])&&gameRules()[$id]['type']==='B'));if(in_array('W10-B1',$c['buildings'],true))$consumers[]='W10-B1';$result[$id]=['network'=>min(array_keys($members)),'generation'=>$generation,'gridGeneration'=>$gridGeneration,'batteryGeneration'=>$batteryGeneration,'batteryCharge'=>$c['batteryCharge'],'batteryRounds'=>max(0,3-$c['batteryOutage']),'capacity'=>$capacity,'demand'=>$demand,'available'=>$left,'powered'=>$allocated[$id],'outages'=>array_values(array_diff($consumers,$allocated[$id],$suppressed[$id])),'traction'=>$traction,'priority'=>$c['powerPriority']??[]];}
 }
 $result['_tiles']=$tiles;return $result;
}
function powerFamily(string $id):string{while(($old=gameRules()[$id]['replaces']??null)&&isset(gameRules()[$old]['powerDemand']))$id=$old;return $id;}
function tilePowered(array $s,int $key,?array $power=null):bool{return isset(($power??($s['_power']??powerSnapshot($s)))['_tiles'][$key]);}
function dataNetwork(array $s,array $origin):array{
 $start=$origin['y']*$s['w']+$origin['x'];$queue=[$start];$seen=[$start=>true];$cities=[];$nodes=[];foreach($s['cities'] as $c)if($c['owner']===$origin['owner']&&cityBonus($c,'dataNode'))$nodes[$c['y']*$s['w']+$c['x']]=$c;
 for($i=0;$i<count($queue);$i++){$k=$queue[$i];if(isset($nodes[$k]))$cities[]=$nodes[$k];$t=$s['tiles'][$k];foreach([[0,-1],[1,0],[0,1],[-1,0]] as [$dx,$dy]){$n=worldIndex($s,$t['x']+$dx,$t['y']+$dy);if($n===null||isset($seen[$n]))continue;$p=$s['tiles'][$n];if($p['owner']!==$origin['owner']||$p['flood']||($p['damaged']??false)||(!in_array('W13-I1',$p['improvements'],true)&&!isset($nodes[$n])))continue;$seen[$n]=true;$queue[]=$n;}}
 return $cities;
}
function dataKnowledge(array $s,array $city):int{if(!cityBonus($city,'dataNode'))return 0;$n=0;foreach(dataNetwork($s,$city) as $other)if($other['id']!==$city['id']&&in_array('W7-B1',$other['buildings'],true))$n++;return min(5,$n);}
function electricTile(array $s,array $t,int $slot,?array $power=null):bool{return railTile($t,$slot)&&in_array('B13-I1',$t['improvements'],true)&&!$t['flood']&&tilePowered($s,$t['y']*$s['w']+$t['x'],$power);}
function electricDestination(array $s,int $slot,array $city):bool{
 if(!ownStation($s,$slot,$city['x'],$city['y']))return false;$power=powerSnapshot($s);$start=$city['y']*$s['w']+$city['x'];if(!electricTile($s,$s['tiles'][$start],$slot,$power))return false;$queue=[$start];$seen=[$start=>true];for($i=0;$i<count($queue);$i++){$t=$s['tiles'][$queue[$i]];foreach($s['cities'] as $target)if($target['id']!==$city['id']&&ownStation($s,$slot,$t['x'],$t['y'])&&$target['x']===$t['x']&&$target['y']===$t['y'])return true;foreach(neighbourKeys($s,$t['x'],$t['y']) as $k){$p=$s['tiles'][$k];if(isset($seen[$k])||!electricTile($s,$p,$slot,$power))continue;if($p['x']!==$t['x']&&$p['y']!==$t['y']&&(!landPassable($s['tiles'][$t['y']*$s['w']+$p['x']])||!landPassable($s['tiles'][$p['y']*$s['w']+$t['x']])))continue;$seen[$k]=true;$queue[]=$k;}}
 return false;
}
function seaPath(array $s,array $from,array $to,bool $known=false):bool{
 $owner=$from['owner'];$queue=[];$seen=[];foreach(neighbourKeys($s,$from['x'],$from['y']) as $k)if((isWater($s['tiles'][$k])||$s['tiles'][$k]['river'])&&$s['tiles'][$k]['ground']!=='ice'){$queue[]=$k;$seen[$k]=true;}
 $ends=array_flip(neighbourKeys($s,$to['x'],$to['y']));$boat=['type'=>'V13-Z1','owner'=>$owner,'x'=>0,'y'=>0];
 for($i=0;$i<count($queue);$i++){$k=$queue[$i];if($known&&!isset($s['civs'][$owner]['seen'][$k]))continue;if(isset($ends[$k]))return true;$t=$s['tiles'][$k];$boat['x']=$t['x'];$boat['y']=$t['y'];foreach(neighbourKeys($s,$t['x'],$t['y']) as $n)if(!isset($seen[$n])&&moveCost($s,$boat,$s['tiles'][$n]['x'],$s['tiles'][$n]['y'])!==null){$seen[$n]=true;$queue[]=$n;}}
 return false;
}
function seaTradeCommand(array &$s,int $slot,array $p):void{
 $k=findUnit($s,$slot,(int)($p['unit']??0));$u=$s['units'][$k];$from=$s['cities'][findCity($s,$slot,(int)($p['from']??0))];$to=$s['cities'][findCity($s,$slot,(int)($p['to']??0))];
 if((unitRule($u)['electricShip']??false)&&!portsCharged($s,$from,$to))throw new RuntimeException('Versorgte Ladestationen an beiden Routenenden erforderlich.');
 if(!(unitRule($u)['containerShip']??false)||$u['aboard']||$u['mp']<6||$from['id']===$to['id']||!cityBonus($from,'containerTerminal')||!cityBonus($to,'containerTerminal')||worldDistance($s,$u,$from)>1||tradeSlotsUsed($s,$from['id'])>=tradeCapacity($from)||!seaPath($s,$from,$to,true))throw new RuntimeException('Eigenes Containerschiff, zwei verbundene Terminals und freier Handelsplatz erforderlich.');foreach($s['trade'] as $r)if($r['from']===$from['id']&&$r['to']===$to['id']&&($r['kind']??'land')==='sea')throw new RuntimeException('Seeroute besteht bereits.');
 $s['trade'][]=['owner'=>$slot,'from'=>$from['id'],'to'=>$to['id'],'income'=>4,'sourceType'=>unitRule($u)['id'],'kind'=>'sea'];array_splice($s['units'],$k,1);
}
function intelligenceCommand(array &$s,int $slot,string $action,array $p):void{
 $x=$p['x']??null;$y=$p['y']??null;if(!is_int($x)||!is_int($y)||worldIndex($s,$x,$y)===null)throw new RuntimeException('Aufklärungsziel ausserhalb der Welt.');
 if($action==='airRecon'){$k=findUnit($s,$slot,(int)($p['unit']??0));$u=$s['units'][$k];$city=$s['cities'][findCity($s,$slot,(int)($u['home']??0))];if(unitRule($u)['op']!=='airScout'||!cityBonus($city,'airfield')||$u['x']!==$city['x']||$u['y']!==$city['y']||($u['reconTurn']??0)===$s['turn']||worldDistance($s,['x'=>$x,'y'=>$y],$city)>unitRule($u)['value'])throw new RuntimeException('Freies Aufklärungsflugzeug am eigenen Flugplatz und Ziel im Radius sechs erforderlich.');$s['units'][$k]['reconTurn']=$s['turn'];$radius=1;}
 else{$k=findCity($s,$slot,(int)($p['city']??0));if(!cityBonus($s['cities'][$k],'satellite')||($s['cities'][$k]['satelliteTurn']??0)===$s['turn'])throw new RuntimeException('Eigenes Satellitenzentrum mit freier Aufklärung erforderlich.');$s['cities'][$k]['satelliteTurn']=$s['turn'];$radius=1;}
 $s['recon'][]=['owner'=>$slot,'x'=>$x,'y'=>$y,'radius'=>$radius,'expires'=>$s['turn']];
}
function powerPriorityCommand(array &$s,int $slot,array $p):void{$k=findCity($s,$slot,(int)($p['city']??0));$ids=$p['ids']??null;if(!is_array($ids)||!array_is_list($ids)||count($ids)>32||count(array_unique($ids))!==count($ids))throw new RuntimeException('Stromprioritäten ungültig.');foreach($ids as $id)if(!is_string($id)||!isset(gameRules()[$id])||gameRules()[$id]['type']!=='B'||!in_array(gameRules()[$id]['researchId'],$s['civs'][$slot]['done'],true)||(!isset(gameRules()[$id]['powerDemand'])&&$id!=='W10-B1'))throw new RuntimeException('Stromverbraucher nicht verfügbar.');$s['cities'][$k]['powerPriority']=$ids;}
function canElectrify(array $s,array $t,int $slot):bool{if(!railTile($t,$slot))return false;$key=$t['y']*$s['w']+$t['x'];$s['tiles'][$key]['improvements'][]='B13-I1';return electricTile($s,$s['tiles'][$key],$slot);}
function canDrip(array $s,array $t,int $slot):bool{if(!$t['farm']||!landPassable($t)||$t['owner']!==$slot)return false;$key=$t['y']*$s['w']+$t['x'];$s['tiles'][$key]['improvements'][]='L13-I1';return tilePowered($s,$key);}
function localInfrastructure(array $s,int $slot,array $t):array{
 $rules=usableRules($s['civs'][$slot],'I');foreach(['B10-I1','L3-I1'] as $id)if(in_array(gameRules()[$id]['researchId'],$s['civs'][$slot]['done'],true)&&!in_array($id,array_column($rules,'id'),true))$rules[]=gameRules()[$id];
 return array_values(array_filter($rules,fn($r)=>!($r['id']==='B10-I1'&&in_array('B13-I1',$t['improvements'],true))&&!($r['id']==='L3-I1'&&in_array('L13-I1',$t['improvements'],true)&&canDrip($s,$t,$slot))));
}
function canUpgradeElectric(array $s,array $u):bool{
 $city=ownStation($s,$u['owner'],$u['x'],$u['y']);if(!$city||!electricDestination($s,$u['owner'],$city))return false;$v=$u;$v['type']='B13-Z2';foreach($u['route']??[] as $key){$t=$s['tiles'][$key];if(moveCost($s,$v,$t['x'],$t['y'])===null)return false;$v['x']=$t['x'];$v['y']=$t['y'];}return true;
}
function railReachableStations(array $s,array $city,bool $electric):array{
 $owner=$city['owner'];$power=$electric?powerSnapshot($s):null;$ok=fn($t)=>$electric?electricTile($s,$t,$owner,$power):railTile($t,$owner);$start=$city['y']*$s['w']+$city['x'];if(!$ok($s['tiles'][$start]))return [];$queue=[$start];$seen=[$start=>true];$ids=[];
 for($i=0;$i<count($queue);$i++){$t=$s['tiles'][$queue[$i]];foreach($s['cities'] as $c)if($c['id']!==$city['id']&&$c['x']===$t['x']&&$c['y']===$t['y']&&ownStation($s,$owner,$c['x'],$c['y']))$ids[]=$c['id'];foreach(neighbourKeys($s,$t['x'],$t['y']) as $k){$p=$s['tiles'][$k];if(isset($seen[$k])||!$ok($p))continue;if($p['x']!==$t['x']&&$p['y']!==$t['y']&&(!landPassable($s['tiles'][$t['y']*$s['w']+$p['x']])||!landPassable($s['tiles'][$p['y']*$s['w']+$t['x']])))continue;$seen[$k]=true;$queue[]=$k;}}
 return $ids;
}
function steamStillNeeded(array $s,array $city):bool{return (bool)array_diff(railReachableStations($s,$city,false),railReachableStations($s,$city,true));}
function aiInformation(array &$s,int $slot):void{
 foreach($s['cities'] as $city)if($city['owner']===$slot){if(cityBonus($city,'satellite')&&($city['satelliteTurn']??0)!==$s['turn']){$candidates=[];foreach($s['tiles'] as $key=>$t)if(!isset($s['civs'][$slot]['seen'][$key]))$candidates[]=$key;if($candidates){$key=$candidates[rnd($s,count($candidates))];try{$s=command($s,$slot,'satelliteRecon',['city'=>$city['id'],'x'=>$key%$s['w'],'y'=>intdiv($key,$s['w'])]);}catch(RuntimeException $e){}}}
  foreach(['W14-B1','H14-B1','K13-B1','G14-B1'] as $id)if(in_array(gameRules()[$id]['researchId'],$s['civs'][$slot]['done'],true)&&!in_array($id,$city['buildings'],true)&&($city['powerPriority'][0]??null)!==$id){try{$s=command($s,$slot,'powerPriority',['city'=>$city['id'],'ids'=>[$id]]);}catch(RuntimeException $e){}break;}
 }
 foreach($s['units'] as $u)if($u['owner']===$slot){if(unitRule($u)['op']==='airScout'&&($u['reconTurn']??0)!==$s['turn']){$city=diplomaticCity($s,$u['home']??0);if(!$city||$city['owner']!==$slot)continue;$targets=[];for($dy=-unitRule($u)['value'];$dy<=unitRule($u)['value'];$dy++)for($dx=-unitRule($u)['value'];$dx<=unitRule($u)['value'];$dx++){$key=worldIndex($s,$city['x']+$dx,$city['y']+$dy);if($key!==null&&!isset($s['civs'][$slot]['seen'][$key]))$targets[]=$key;}if($targets){$key=$targets[rnd($s,count($targets))];try{$s=command($s,$slot,'airRecon',['unit'=>$u['id'],'x'=>$key%$s['w'],'y'=>intdiv($key,$s['w'])]);}catch(RuntimeException $e){}}}
  if(unitRule($u)['containerShip']??false)foreach($s['cities'] as $from)if($from['owner']===$slot&&worldDistance($s,$from,$u)<=1)foreach($s['cities'] as $to)if($to['owner']===$slot&&$to['id']!==$from['id']){try{$s=command($s,$slot,'seaTrade',['unit'=>$u['id'],'from'=>$from['id'],'to'=>$to['id']]);continue 3;}catch(RuntimeException $e){}}
 }
}
