<?php
declare(strict_types=1);
function ferryPath(array $s,int $slot,array $from,array $to): ?array {
    if($from['id']===$to['id']||$from['owner']!==$slot||$to['owner']!==$slot||!in_array('V5-B2',$from['buildings'],true)||!in_array('V5-B2',$to['buildings'],true))return null;
    $queue=[[$from['x'],$from['y'],[]]];$seen=[];
    for($i=0;$i<count($queue);$i++){
        [$x,$y,$path]=$queue[$i];
        foreach([[0,-1],[1,0],[0,1],[-1,0]] as [$dx,$dy]){
            $nx=worldX($s,$x+$dx);$ny=$y+$dy;$k=worldIndex($s,$nx,$ny);if($k===null)continue;
            if($nx===$to['x']&&$ny===$to['y']&&count($path)>0)return $path;
            $t=$s['tiles'][$k];if(count($path)>=3||isset($seen[$k])||!isset($s['civs'][$slot]['seen'][$k])||!in_array($t['ground'],['water','shallow'],true))continue;
            $seen[$k]=true;$queue[]=[$nx,$ny,[...$path,$k]];
        }
    }return null;
}
function ferryCities(array $s,array $line): ?array {
    $from=null;$to=null;foreach($s['cities'] as $city){if($city['id']===$line['from'])$from=$city;if($city['id']===$line['to'])$to=$city;}
    if(!$from||!$to||$from['owner']!==$line['owner']||$to['owner']!==$line['owner']||!in_array('V5-B2',$from['buildings'],true)||!in_array('V5-B2',$to['buildings'],true))return null;
    foreach($line['path'] as $k)if(!in_array($s['tiles'][$k]['ground'],['water','shallow'],true))return null;
    return [$from,$to];
}
function orderFerry(array &$s,int $slot,int $unitIndex,int $target): void {
    $u=$s['units'][$unitIndex];$from=null;$to=null;
    foreach($s['cities'] as $city){if($city['owner']===$slot&&$city['x']===$u['x']&&$city['y']===$u['y'])$from=$city;if($city['id']===$target)$to=$city;}
    if(unitRule($u)['op']!=='worker'||!in_array('V5',$s['civs'][$slot]['done'],true)||!$from||!$to||$u['aboard']||isset($u['transit']))throw new RuntimeException('Arbeitstrupp am eigenen Fähranleger erforderlich.');
    $path=ferryPath($s,$slot,$from,$to);if(!$path)throw new RuntimeException('Zwei eigene Fähranleger und höchstens drei erkundete Wasserfelder erforderlich.');
    foreach($s['ferries'] as $line)if($line['owner']===$slot&&in_array($from['id'],[$line['from'],$line['to']],true)&&in_array($to['id'],[$line['from'],$line['to']],true))throw new RuntimeException('Fährlinie besteht bereits.');
    $s['units'][$unitIndex]['job']=['type'=>'V5-I1','remaining'=>6,'from'=>$from['id'],'to'=>$to['id'],'path'=>$path];$s['units'][$unitIndex]['route']=[];
}
function availableFerry(array $s,array $u,int $target): ?array {
    foreach($s['ferries']??[] as $line){if($line['owner']!==$u['owner'])continue;$cities=ferryCities($s,$line);if(!$cities)continue;foreach([$cities,array_reverse($cities)] as [$from,$to])if($from['x']===$u['x']&&$from['y']===$u['y']&&$to['id']===$target)return ['from'=>$from,'to'=>$to,'path'=>$line['path']];}return null;
}
function beginFerryCrossing(array &$s,int $slot,int $unitIndex,int $target): void {
    $u=$s['units'][$unitIndex];$line=availableFerry($s,$u,$target);
    if(!$line||$u['mp']<=0||$u['aboard']||isset($u['transit'])||in_array(unitRule($u)['op'],['ship','train'],true))throw new RuntimeException('Keine nutzbare Fährverbindung oder Bewegung verfügbar.');
    $s['units'][$unitIndex]['transit']=['from'=>$line['from']['id'],'to'=>$target,'arrivalTurn'=>$s['turn']+1];$s['units'][$unitIndex]['mp']=0;$s['units'][$unitIndex]['job']=null;$s['units'][$unitIndex]['lastActionTurn']=$s['turn'];
}
function finishFerryCrossings(array &$s): void {
    foreach($s['units'] as &$u){if(!isset($u['transit'])||$u['transit']['arrivalTurn']>$s['turn']+1)continue;
        $ports=[];foreach($s['cities'] as $city)$ports[$city['id']]=$city;$from=$ports[$u['transit']['from']]??null;$to=$ports[$u['transit']['to']]??null;
        $water=false;foreach($s['ferries'] as $line)if($line['owner']===$u['owner']&&in_array($u['transit']['from'],[$line['from'],$line['to']],true)&&in_array($u['transit']['to'],[$line['from'],$line['to']],true)){$water=true;foreach($line['path'] as $key)if(!in_array($s['tiles'][$key]['ground'],['water','shallow'],true))$water=false;}
        $safe=function(?array $port)use($s,$u):bool{if(!$port||$port['owner']!==$u['owner']||!in_array('V5-B2',$port['buildings'],true))return false;foreach($s['units'] as $enemy)if($enemy['owner']!==$u['owner']&&!isset($enemy['transit'])&&$enemy['x']===$port['x']&&$enemy['y']===$port['y'])return false;return true;};
        if($water&&$safe($to)){$u['x']=$to['x'];$u['y']=$to['y'];}
        elseif($safe($from)){$u['route']=[];if(!$u['owner'])$s['report'][]='Fährüberfahrt unterbrochen: Anleger oder Wasserweg nicht mehr nutzbar.';}
        else{$u['transit']['arrivalTurn']=$s['turn']+2;$u['mp']=0;if(!$u['owner'])$s['report'][]='Fähre wartet: Kein sicherer eigener Anleger erreichbar.';continue;}
        unset($u['transit']);$u['mp']=0;$u['lastActionTurn']=$s['turn'];
    }unset($u);
}
