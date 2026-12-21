<?php
require_once __DIR__.'/small-world.php';
require __DIR__.'/../spiel/private/engine.php';
$s=smallGame(2027,'easy');$start=$s['units'][0];$s=command($s,0,'found',['unit'=>1]);$military=false;$mine=false;$epochTurn=null;$workerBuilt=false;$priorities=['F','T','H1','L1','L2','B1','H2','B2','H3','B3','M1'];
for($round=0;$round<180;$round++){
 $c=$s['civs'][0];if(!$c['active']){$available=choices($c['done'],true);if($available){$id=$available[0]['id'];foreach($priorities as $preferred)if(in_array($preferred,array_column($available,'id'),true)){$id=$preferred;break;}$s=command($s,0,'research',['id'=>$id]);}}
 $own=array_values(array_filter($s['units'],fn($u)=>$u['owner']===0));$workers=array_values(array_filter($own,fn($u)=>unitRule($u)['op']==='worker'));$soldiers=array_filter($own,fn($u)=>unitRule($u)['op']==='military');if($workers)$workerBuilt=true;if($soldiers)$military=true;
 $city=$s['cities'][0];if($city['owner']!==0)throw new RuntimeException('Testsiedlung verloren.');
 if(!$city['queue']){$options=buildOptions($s,0,$city);$pick=null;foreach($options as $o){if(!$workers&&$o['id']==='T-Z1'){$pick=$o['id'];break;}if(!$military&&$o['type']==='M')$pick=$o['id'];}if(!$pick)foreach($options as $o)if($o['type']==='B'&&in_array($o['id'],['H1-B1','B1-B1','F-B1'],true)){$pick=$o['id'];break;}if($pick)$s=command($s,0,'build',['city'=>$city['id'],'type'=>$pick]);}
 foreach($workers as $w){if($w['job'])continue;$target=null;foreach(neighbourKeys($s,$city['x'],$city['y']) as $k){$t=$s['tiles'][$k];if($t['resource']==='copper'&&!$t['river']&&!isWater($t)){$target=$t;break;}}if(!$target)throw new RuntimeException('Kein erschliessbares Kupfer in Gründungsnähe.');
  if($w['x']!==$target['x']||$w['y']!==$target['y']){if(max(abs($w['x']-$target['x']),abs($w['y']-$target['y']))<=1)try{$s=command($s,0,'move',['unit'=>$w['id'],'dx'=>$target['x']-$w['x'],'dy'=>$target['y']-$w['y']]);}catch(RuntimeException $e){}continue;}
  $actions=array_column(unitActions($s,0,$w),'id');if(!$target['road']&&in_array('B3-I1',$actions,true))$s=command($s,0,'work',['unit'=>$w['id'],'job'=>'B3-I1']);elseif(!$target['mine']&&in_array('H3-I1',$actions,true))$s=command($s,0,'work',['unit'=>$w['id'],'job'=>'H3-I1']);
 }
 $s=command($s,0,'turn',[]);if(in_array('copper',resourceAccess($s,$s['cities'][0]),true))$mine=true;if($s['civs'][0]['era']===1&&!$epochTurn)$epochTurn=$s['turn'];
 if($workerBuilt&&$military&&$mine&&$epochTurn&&$s['turn']>$epochTurn+2){echo 'Frische Partie: Gründung, Arbeitstrupp, Strasse, angeschlossene Erzgrube, militärische Einheit, Wachstum, Produktion und erster Epochenwechsel; danach weitergespielt. Runde '.$s['turn'].".\n";exit(0);}
}
throw new RuntimeException('A-Szenario nicht vollständig erreicht.');
