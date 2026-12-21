<?php
declare(strict_types=1);
function fieldPierRules():array{return ['V3-I1'=>['id'=>'V3-I1','name'=>'Bootssteg (Küstenfeld)','type'=>'I','researchId'=>'V3','replaces'=>null,'condition'=>'Ab Ruderbooten durch jede freie Einheit am eigenen oder benachbarten Küstenfeld baubar; keine Ortschaft erforderlich.','op'=>'pier','value'=>1,'cost'=>2,'work'=>2,'asset'=>'village']];}
function pierCoast(array $s,array $t):bool{
    if(isWater($t))return false;
    if($t['river'])return true;
    foreach(neighbourKeys($s,$t['x'],$t['y']) as $key)if(isWater($s['tiles'][$key])||$s['tiles'][$key]['river'])return true;
    return false;
}
function fieldPierAt(array $s,array $t):bool{return in_array('V3-I1',$t['improvements'],true)&&pierCoast($s,$t);}
function canBuildFieldPier(array $s,int $slot,array $u,array $target):bool{
    return in_array('V3',$s['civs'][$slot]['done'],true)&&!$u['aboard']&&!isset($u['transit'])&&!isset($u['group'])&&!isset($u['diplomacyOffer'])&&worldDistance($s,$u,$target)<=1&&isset($s['civs'][$slot]['visible'][$target['y']*$s['w']+$target['x']])&&pierCoast($s,$target)&&!in_array('V3-I1',$target['improvements'],true);
}
function pierActions(array $s,int $slot,array $u):array{
    if(!in_array('V3',$s['civs'][$slot]['done'],true)||$u['aboard']||isset($u['transit'])||isset($u['group'])||isset($u['diplomacyOffer']))return [];
    $out=[];foreach([$u['y']*$s['w']+$u['x'],...neighbourKeys($s,$u['x'],$u['y'])] as $key){$t=$s['tiles'][$key];if(canBuildFieldPier($s,$slot,$u,$t))$out[]=['id'=>'V3-I1','name'=>'Bootssteg errichten · '.$t['x'].', '.$t['y'].' · 1 Arbeitsrunde','x'=>$t['x'],'y'=>$t['y']];}return $out;
}
function canEmbarkFromPier(array $s,int $slot,array $u):bool{
    if(fieldPierAt($s,$s['tiles'][$u['y']*$s['w']+$u['x']]))return true;
    foreach($s['cities'] as $city)if($city['owner']===$slot&&$city['x']===$u['x']&&$city['y']===$u['y']&&cityBonus($city,'harbour'))return true;
    return false;
}
