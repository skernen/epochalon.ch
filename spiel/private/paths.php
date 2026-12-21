<?php
declare(strict_types=1);
function moveCost(array $s,array $u,int $x,int $y): ?int {
    if(unitRule($u)['op']==='airScout')return null;
    $k=worldIndex($s,$x,$y);if($k===null)return null;$x=worldX($s,$x);$dx=worldDeltaX($s,$u['x'],$x);$dy=$y-$u['y'];if(abs($dx)>1||abs($dy)>1||!($dx||$dy))return null;
    $t=$s['tiles'][$k];$r=unitRule($u);$water=isWater($t)||$t['river'];
    if($r['op']==='ship'){if(!$water||!navigableWater($t,$r))return null;if(in_array(ruleAlias($u['type']),['V1-Z1','V2-Z1'],true)&&!$t['river']&&!isShipCanal($t)&&($t['waterKind']??'sea')!=='lake')return null;
        $from=$s['tiles'][$u['y']*$s['w']+$u['x']];if(!shipWaterEdge($s,$from,$t,$u))return null;
        // Schiffe dürfen Landecken diagonal schneiden; Wasserübergänge behalten ihre Schleusen-/Gewässerprüfung.
        if($dx&&$dy)foreach([[$u['x']+$dx,$u['y']],[$u['x'],$u['y']+$dy]] as [$a,$b]){$p=$s['tiles'][worldIndex($s,$a,$b)];if(!isWater($p)&&!$p['river'])continue;if(!shipWaterEdge($s,$from,$p,$u)||!shipWaterEdge($s,$p,$t,$u))return null;}
    }elseif(!landPassable($t))return null;
    // Freie Landeinheiten dürfen Wasserecken schneiden. Gleise und Strassen überbrücken dadurch keine Wasserlücke.
    $waterCorner=false;
    if($r['op']!=='ship'&&$dx&&$dy)foreach([[$u['x']+$dx,$u['y']],[$u['x'],$u['y']+$dy]] as [$a,$b]){$p=$s['tiles'][worldIndex($s,$a,$b)];if(!landPassable($p)){if($r['op']==='train'||!landPassable($s['tiles'][$u['y']*$s['w']+$u['x']]))return null;$waterCorner=true;}}
    if($r['electric']??false){$power=$s['_power']??powerSnapshot($s);if(!electricTile($s,$s['tiles'][$u['y']*$s['w']+$u['x']],$u['owner'],$power)||!electricTile($s,$t,$u['owner'],$power))return null;}
    if($r['op']==='train')return railTile($s['tiles'][$u['y']*$s['w']+$u['x']],$u['owner'])&&railTile($t,$u['owner'])?6:null;
    $from=$s['tiles'][$u['y']*$s['w']+$u['x']];return $r['op']==='ship'?6:(!$waterCorner&&$from['road']&&$t['road']&&!($from['damaged']??false)&&!($t['damaged']??false)&&(!$t['river']||in_array('bridge',$t['improvements'],true))&&(!$from['river']||in_array('bridge',$from['improvements'],true))?(in_array('B11-I2',$from['improvements'],true)&&in_array('B11-I2',$t['improvements'],true)?2:3):($t['relief']||$t['river']?12:6));
}
function routeTo(array $s,array $u,int $x,int $y,?array $members=null): array {
    $x=worldX($s,$x);
    $target=worldIndex($s,$x,$y);if($target===null||!isset($s['civs'][$u['owner']]['seen'][$target]))throw new RuntimeException('Ziel zuerst erkunden.');
    if(unitRule($u)['op']==='train'&&!ownStation($s,$u['owner'],$x,$y))throw new RuntimeException('Zugziel benötigt einen eigenen angeschlossenen Bahnhof.');
    if($members)$s['_routeKnowledge']=true;
    $knowledge=$s['civs'][$u['owner']];foreach($s['tiles'] as $key=>$tile)if(!isset($knowledge['visible'][$key])&&isset($knowledge['memory'][$key]))$s['tiles'][$key]=$knowledge['memory'][$key];
    if((unitRule($u)['electric']??false)||$members&&array_filter($members,fn($m)=>unitRule($m)['electric']??false))$s['_power']=powerSnapshot($s);
    $start=$u['y']*$s['w']+$u['x'];$max=$members?min(array_map(fn($m)=>unitMovement($s,$m),$members)):unitMovement($s,$u);$remaining=$members?min($max,...array_column($members,'mp')):$u['mp'];$labels=[$start=>[0,$remaining]];$prev=[];$open=new SplPriorityQueue();$open->setExtractFlags(SplPriorityQueue::EXTR_BOTH);$open->insert($start,[-($max-$remaining),-$start]);
    while(!$open->isEmpty()){$entry=$open->extract();$best=$entry['data'];$score=-$entry['priority'][0];if($score!==$labels[$best][0]*10000+($max-$labels[$best][1]))continue;if($best===$target)break;
        $p=$s['tiles'][$best];$v=$u;$v['x']=$p['x'];$v['y']=$p['y'];$links=[];
        if(!$members&&!in_array(unitRule($u)['op'],['ship','train'],true))foreach($s['ferries']??[] as $line)foreach([$line['from'],$line['to']] as $targetCity){$f=availableFerry($s,$v,$targetCity);if($f)$links[$f['to']['y']*$s['w']+$f['to']['x']]=true;}
        foreach(array_unique([...neighbourKeys($s,$p['x'],$p['y']),...array_keys($links)]) as $k){if(!isset($s['civs'][$u['owner']]['seen'][$k]))continue;$t=$s['tiles'][$k];[$turn,$mp]=$labels[$best];
            if(isset($links[$k])){if($mp<=0)$turn++;$turn++;$mp=0;}else{$cost=$members?groupMoveCost($s,$members,$v['x'],$v['y'],$t['x'],$t['y']):moveCost($s,$v,$t['x'],$t['y']);$nextMax=$members?min(array_map(function($m)use($s,$v){$m['x']=worldX($s,$v['x']+($m['_fx']??0));$m['y']=$v['y']+($m['_fy']??0);return unitMovement($s,$m);},$members)):unitMovement($s,$v);if($cost===null||$cost>$nextMax)continue;if($cost>$mp){$turn++;$mp=$nextMax;}$mp-=$cost;}
            $candidate=$turn*10000+($max-$mp);$old=isset($labels[$k])?$labels[$k][0]*10000+($max-$labels[$k][1]):PHP_INT_MAX;if($candidate<$old){$labels[$k]=[$turn,$mp];$prev[$k]=$best;$open->insert($k,[-$candidate,-$k]);}}
    }
    if(!isset($labels[$target]))throw new RuntimeException('Kein zulässiger erkundeter Weg.');$path=[];$k=$target;while($k!==$start){array_unshift($path,$k);$k=$prev[$k];}return ['path'=>$path,'arrivalTurn'=>$s['turn']+$labels[$target][0],'remaining'=>$labels[$target][1]];
}
function stepUnit(array &$s,int $slot,int $id,int $x,int $y,bool $capture=true): bool {
    $x=worldX($s,$x);
    $k=findUnit($s,$slot,$id);$u=$s['units'][$k];if(isset($u['transit']))throw new RuntimeException('Fährüberfahrt läuft.');if($u['aboard'])throw new RuntimeException('Einheit zuerst ausschiffen.');
    if(!isset($u['group'])&&!in_array(unitRule($u)['op'],['ship','train'],true))foreach($s['cities'] as $city)if($city['x']===$x&&$city['y']===$y&&availableFerry($s,$u,$city['id'])){if($u['mp']<=0)return false;beginFerryCrossing($s,$slot,$k,$city['id']);return true;}
    $cost=moveCost($s,$u,$x,$y);if($cost===null)throw new RuntimeException('Unzulässiger Schritt.');if($cost>$u['mp'])return false;$s['units'][$k]['lastActionTurn']=$s['turn'];
    foreach(array_merge($s['units'],$s['cities']) as $other)if($other['owner']!==$slot&&$other['x']===$x&&$other['y']===$y&&(worldCommunityPeace($s,$slot,$other['owner'])||hasEmbassy($s,$slot,$other['owner'])||conferencePeace($s,$slot,$other['owner'])))throw new RuntimeException('Friedenspartner dürfen nicht angegriffen werden. Eine dauerhafte Weltgemeinschaft bleibt auch nach Auflösung der Botschaft geschützt.');
    $defender=null;$defense=-1;foreach($s['units'] as $e=>$enemy)if($enemy['owner']!==$slot&&$enemy['x']===$x&&$enemy['y']===$y&&!$enemy['aboard']&&!isset($enemy['transit'])){$score=unitRule($enemy)['defense']*(100+10*min(5,$enemy['experience']))*$enemy['hp'];if($score>$defense){$defense=$score;$defender=$e;}}
    foreach($s['units'] as $e=>$enemy)if($e===$defender){
        $a=unitRule($u)['attack']*(100+10*min(5,$u['experience']))*$u['hp']/10000;$d=unitRule($enemy)['defense']*(100+10*min(5,$enemy['experience']))*$enemy['hp']/10000;if(!$a)throw new RuntimeException('Zivile Einheiten dürfen nicht angreifen.');$factor=$slot?difficultyProfiles()[$s['difficulty']]['attack']:100;$a=$a*$factor;foreach($s['cities'] as $city)if($city['owner']===$enemy['owner']&&$city['x']===$x&&$city['y']===$y)$d=$d*(100+cityBonus($city,'defensePercent'))/100;
        foreach($s['cities'] as $city)if($city['owner']===$enemy['owner']&&$city['x']===$x&&$city['y']===$y)$d=$d*(100+(unitRule($enemy)['cityDefensePercent']??0))/100;
        wakeStandbyUnderAttack($s,$enemy['owner'],$x,$y);
        $win=$d<=0||rnd($s,10000)<(int)(10000*$a/($a+$d*100));
        if(!$win){$lost=$s['units'][$k]['id'];destroyUnitWithCargo($s,$lost);if(!$slot)$s['report'][]='Ein Angriff ist gescheitert.';return true;}
        destroyUnitWithCargo($s,$enemy['id']);$k=findUnit($s,$slot,$id);$s['units'][$k]['hp']=max(10,$s['units'][$k]['hp']-35);$s['units'][$k]['experience']++;foreach($s['units'] as $remaining)if($remaining['owner']!==$slot&&$remaining['x']===$x&&$remaining['y']===$y&&!$remaining['aboard']&&!isset($remaining['transit'])){$s['units'][$k]['mp']-=$cost;return true;}break;
    }
    if($capture)foreach($s['cities'] as &$city)if($city['owner']!==$slot&&$city['x']===$x&&$city['y']===$y){if(!unitRule($s['units'][$k])['attack'])throw new RuntimeException('Fremder Ort kann nur militärisch betreten werden.');$city['owner']=$slot;$city['queue']=null;$city['pendingBuilds']=[];$city['progress']=0;$city['progressFraction']=0;$city['queueReason']=null;$s['tiles'][$y*$s['w']+$x]['owner']=$slot;if(!$slot)$s['report'][]='Ort übernommen: '.$city['name'];}unset($city);
    $s['units'][$k]['x']=$x;$s['units'][$k]['y']=$y;$s['units'][$k]['mp']-=$cost;foreach($s['units'] as &$p)if($p['aboard']===$id){$p['x']=$x;$p['y']=$y;}unset($p);return true;
}
function runRoute(array &$s,int $slot,int $id): void {
    for($i=0;$i<32;$i++){try{$k=findUnit($s,$slot,$id);}catch(RuntimeException $e){return;}if(!$s['units'][$k]['route']||isset($s['units'][$k]['transit']))return;$next=$s['units'][$k]['route'][0];$t=$s['tiles'][$next];
        foreach($s['units'] as $enemy)if($enemy['owner']!==$slot&&!$enemy['aboard']&&!isset($enemy['transit'])&&$enemy['x']===$t['x']&&$enemy['y']===$t['y']){$s['units'][$k]['route']=[];if(!$slot)$s['report'][]='Wegauftrag wegen fremder Einheit angehalten.';return;}
        try{if(!stepUnit($s,$slot,$id,$t['x'],$t['y']))return;$k=findUnit($s,$slot,$id);array_shift($s['units'][$k]['route']);}catch(RuntimeException $e){$s['units'][$k]['route']=[];if(!$slot)$s['report'][]='Wegauftrag unterbrochen: '.$e->getMessage();return;}
    }
}
