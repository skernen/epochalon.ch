<?php
declare(strict_types=1);
function industrialRules():array{return [
 'L11-B1'=>['op'=>'fertilizer','value'=>1],
 'L12-Z1'=>['op'=>'worker','value'=>2,'farmWorkMultiplier'=>2],
 'L12-B2'=>['op'=>'farmProduction','value'=>1],
 'H11-B1'=>['op'=>'production','value'=>7,'requires'=>['iron'],'bonuses'=>['repeatProductionPercent'=>10]],
 'H12-B1'=>['op'=>'powerGeneration','value'=>8,'requires'=>['coal']],
 'B11-Z1'=>['op'=>'worker','value'=>2,'roadWorkMultiplier'=>2],
 'B11-I2'=>['op'=>'road','value'=>1,'highway'=>true],
 'B12-I1'=>['op'=>'powerLine','value'=>8],
 'B12-B2'=>['op'=>'powerReceiver','value'=>1],
 'V11-Z1'=>['op'=>'ship','value'=>7,'capacity'=>6,'ocean'=>true],
 'V12-B1'=>['op'=>'lighthouse','value'=>5],
 'W11-B1'=>['op'=>'knowledge','value'=>6],
 'W12-B1'=>['op'=>'knowledge','value'=>10,'powerDemand'=>2],
 'G11-B1'=>['op'=>'satisfaction','value'=>2,'upkeep'=>1],
 'G12-B1'=>['op'=>'conference','value'=>1],
 'M11-M1'=>['op'=>'train','value'=>12,'speed'=>24,'capacity'=>0,'defense'=>2,'supplyTrain'=>true,'cost'=>24,'requires'=>['iron']],
 'M11-I2'=>['op'=>'railDepot','value'=>1],
 'M12-M1'=>['op'=>'supply','value'=>2,'defense'=>2,'roadBonus'=>2],
 'M12-M2'=>['op'=>'military','value'=>6,'attack'=>6,'roadBonus'=>2,'requires'=>['iron']],
 'K11-B1'=>['op'=>'health','value'=>6,'bonuses'=>['recoveryMultiplier'=>2]],
 'K12-B1'=>['op'=>'diseaseLossPercent','value'=>50],
 'K12-Z2'=>['op'=>'healer','value'=>2,'adjacentRecovery'=>true],
 'H11-I2-coal'=>['id'=>'H11-I2-coal','name'=>'Kohlebergwerk','type'=>'I','researchId'=>'H11','replaces'=>null,'condition'=>null,'op'=>'mine','value'=>3,'resources'=>['coal']],
];}
// Rein abgeleitet; keine Buchung, kein Zufall und keine globale Zwischenspeicherung.
function powerSnapshot(array $s):array{return informationPower($s);}
function refreshPower(array &$s):void{$power=powerSnapshot($s);foreach($s['cities'] as &$c)$c['power']=$power[$c['id']];unset($c);}
function powerCanServe(array $s,array $city,string $id):bool{if(!array_intersect(['H12-B1','B12-B2','B15-B1'],$city['buildings']))return false;$p=informationPower($s,$city['id'],$id)[$city['id']];return in_array($id,$p['powered'],true);}
function ensureIndustrialCoal(array &$s):void{
 foreach(array_keys($s['civs']) as $slot){$home=null;foreach(array_merge($s['cities'],$s['units']) as $p)if($p['owner']===$slot&&!isWater($s['tiles'][$p['y']*$s['w']+$p['x']])){$home=$p;break;}if(!$home)continue;$queue=[$home['y']*$s['w']+$home['x']];$seen=[$queue[0]=>true];$candidate=null;$found=false;
  for($i=0;$i<count($queue);$i++){$t=$s['tiles'][$queue[$i]];if($t['resource']==='coal'&&worldDistance($s,$t,$home)<=2){$found=true;break;}if($candidate===null&&$queue[$i]!==$queue[0]&&$t['resource']===null&&!$t['river']&&($t['owner']===null||$t['owner']===$slot)&&!array_filter($s['cities'],fn($c)=>$c['x']===$t['x']&&$c['y']===$t['y']))$candidate=$queue[$i];foreach([[0,-1],[1,0],[0,1],[-1,0]] as [$dx,$dy]){$k=worldIndex($s,$t['x']+$dx,$t['y']+$dy);if($k!==null&&!isset($seen[$k])&&!isWater($s['tiles'][$k])){$seen[$k]=true;$queue[]=$k;}}}
  if(!$found&&$candidate!==null)$s['tiles'][$candidate]['resource']='coal';
 }
}
function unitMovement(array $s,array $u):int{$r=unitRule($u);return $r['speed']+(($r['op']==='train'&&($station=ownStation($s,$u['owner'],$u['x'],$u['y'])))?6*cityBonus($station,'trainRange'):0)+((($r['roadBonus']??0)&&$s['tiles'][$u['y']*$s['w']+$u['x']]['road'])?6:0);}
function supplyDepotPulse(array &$s,int $slot,int $id):void{
 $k=findUnit($s,$slot,$id);$u=$s['units'][$k];$tile=$u['y']*$s['w']+$u['x'];if(!(unitRule($u)['supplyTrain']??false)||$u['mp']<6||!railTile($s['tiles'][$tile],$slot)||!in_array('M11-I2',$s['tiles'][$tile]['improvements'],true))throw new RuntimeException('Versorgungszug mit Bewegung am eigenen Bahndepot erforderlich.');
 $city=['x'=>$u['x'],'y'=>$u['y'],'owner'=>$slot];$net=connectedTiles($s,$city);foreach($net as $key=>$_)if($s['tiles'][$key]['owner']===$slot&&in_array('M6-I2',$s['tiles'][$key]['improvements'],true)){$s['tiles'][$key]['supplyUntil']=$s['turn']+1;$s['tiles'][$key]['supplyOwner']=$slot;}$s['units'][$k]['mp']=0;
}
function conferenceUsable(array $s,array $p):bool{foreach($p['members'] as $owner){$city=diplomaticCity($s,$p['cities'][$owner]);if(!$city||$city['owner']!==$owner||!in_array('G12-B1',$city['buildings'],true))return false;}return true;}
function conferenceCommand(array &$s,int $slot,string $action,array $p):void{
 if($action==='offerConference'){$ids=$p['cities']??[];if(!is_array($ids)||count($ids)<3||count($ids)>count($s['civs']))throw new RuntimeException('Mindestens drei verschiedene Zivilisationen erforderlich.');$cities=[];foreach($ids as $id){if(!is_int($id))throw new RuntimeException('Orts-ID ungültig.');$c=diplomaticCity($s,$id);if(!$c||!in_array('G12-B1',$c['buildings'],true)||isset($cities[$c['owner']])||($c['owner']!==$slot&&!isset($s['civs'][$slot]['cityMemory'][$id])))throw new RuntimeException('Bekannte Konferenzzentren verschiedener Zivilisationen erforderlich.');$cities[$c['owner']]=$id;}if(!isset($cities[$slot]))throw new RuntimeException('Eigenes Konferenzzentrum erforderlich.');ksort($cities);if(count($s['conferences'])>=64)throw new RuntimeException('Zu viele Konferenzen.');foreach($s['conferences'] as $old)if(in_array($old['status'],['pending','active'],true)&&$old['members']===array_keys($cities))throw new RuntimeException('Abkommen besteht bereits.');$s['conferences'][]=['id'=>$s['nextConferenceId']++,'members'=>array_keys($cities),'cities'=>$cities,'accepted'=>[$slot],'status'=>'pending','expires'=>$s['turn']+10];return;}
 foreach($s['conferences'] as &$c)if($c['id']===($p['conference']??0)&&in_array($slot,$c['members'],true)){if($action==='leaveConference'&&in_array($c['status'],['active','pending'],true)){$c['status']='ended';return;}if($action==='answerConference'&&$c['status']==='pending'&&!in_array($slot,$c['accepted'],true)&&conferenceUsable($s,$c)){if(($p['accept']??null)!==true){$c['status']='rejected';return;}$c['accepted'][]=$slot;if(count($c['accepted'])===count($c['members']))$c['status']='active';return;}}unset($c);throw new RuntimeException('Abkommen nicht verfügbar.');
}
function maintainConferences(array &$s):void{foreach($s['conferences'] as &$p){if(in_array($p['status'],['active','pending'],true)&&!conferenceUsable($s,$p))$p['status']='ended';elseif($p['status']==='pending'&&$p['expires']<=$s['turn'])$p['status']='expired';}unset($p);}
function conferencePeace(array $s,int $a,int $b):bool{foreach($s['conferences']??[] as $p)if($p['status']==='active'&&in_array($a,$p['members'],true)&&in_array($b,$p['members'],true)&&conferenceUsable($s,$p))return true;return false;}
