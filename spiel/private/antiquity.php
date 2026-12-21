<?php
declare(strict_types=1);
// Explizite Daten für den ersten B-Ausbauschritt. Freitexte werden nie ausgeführt.
function antiquityRules(): array {
    return [
        'L5-B1'=>['op'=>'ploughFood','value'=>1],
        'L6-I1'=>['op'=>'soil','value'=>1],
        'H5-I1'=>['op'=>'mine','value'=>3,'resources'=>['copper','iron']],
        'H6-B1'=>['op'=>'production','value'=>3,'requires'=>['iron']],
        'B5-I1'=>['op'=>'bridge','value'=>1],
        'B6-I1'=>['op'=>'waterPipe','value'=>1],
        'B6-B2'=>['op'=>'waterHousing','value'=>2],
        'V5-I1'=>['op'=>'ferry','value'=>3],
        'V5-B2'=>['op'=>'harbour','value'=>1,'ferryPier'=>true],
        'V6-B1'=>['op'=>'lighthouse','value'=>3],
        'W5-B1'=>['op'=>'knowledge','value'=>3,'calendar'=>true],
        'W6-B1'=>['op'=>'knowledge','value'=>3],
        'G5-B1'=>['op'=>'satisfaction','value'=>1],
        'G6-B1'=>['op'=>'specialist','value'=>2,'specialistSlots'=>2,'queueCapacity'=>3],
        'M5-M1'=>['op'=>'military','value'=>4,'startingExperience'=>1,'upkeep'=>2,'requires'=>['iron']],
        'M6-M1'=>['op'=>'supply','value'=>2,'defense'=>1],
        'M6-I2'=>['op'=>'supplyPost','value'=>2],
        'K5-B1'=>['op'=>'health','value'=>1,'bonuses'=>['knowledge'=>2]],
        'K6-B1'=>['op'=>'knowledge','value'=>2],
        'K6-Z2'=>['op'=>'doctor','value'=>2],
    ];
}
function activeBuildings(array $city): array {
    $rules=gameRules();$active=[];
    foreach($city['buildings'] as $id){$id=ruleAlias($id);if(isset($rules[$id])&&(!isset($rules[$id]['powerDemand'])||in_array($id,$city['power']['powered']??[],true)))$active[$id]=$rules[$id];}
    foreach($active as $r){$old=$r['replaces'];while($old&&isset($rules[$old])){unset($active[$old]);$old=$rules[$old]['replaces'];}}
    return $active;
}
function specialistSlots(array $city): int {
    $slots=0;foreach(activeBuildings($city) as $r)if($r['op']==='specialist')$slots=max($slots,$r['specialistSlots']??1);return $slots;
}
function queueCapacity(array $city): int {
    $slots=1;foreach(activeBuildings($city) as $r)$slots=max($slots,$r['queueCapacity']??1);return $slots;
}
function waterSupply(array $s,array $city): bool {
    $start=$city['y']*$s['w']+$city['x'];$queue=[$start];$seen=[$start=>true];
    for($i=0;$i<count($queue);$i++){
        $t=$s['tiles'][$queue[$i]];if(hasWater($s,$t))return true;
        foreach(neighbourKeys($s,$t['x'],$t['y']) as $k){$n=$s['tiles'][$k];
            if(isset($seen[$k])||$n['owner']!==$city['owner']||!in_array('B6-I1',$n['improvements'],true))continue;
            // Wasserleitungen queren keine diagonalen Wasserecken.
            if($n['x']!==$t['x']&&$n['y']!==$t['y']&&(isWater($s['tiles'][$t['y']*$s['w']+$n['x']])||isWater($s['tiles'][$n['y']*$s['w']+$t['x']])))continue;
            $seen[$k]=true;$queue[]=$k;
        }
    }return false;
}
function buildBlockReason(array $s,array $city,array $rule): ?string {
    if(($rule['electricShip']??false)&&!electricSeaUsable($s,$city))return 'Zwei schiffbar verbundene eigene Terminals mit versorgten Ladestationen fehlen.';
    if($rule['op']==='airScout'&&!cityBonus($city,'airfield'))return 'Eigener Flugplatz fehlt.';
    if(($rule['electric']??false)&&!electricDestination($s,$city['owner'],$city))return 'Durchgehend versorgte elektrische Verbindung zu einem zweiten Bahnhof fehlt.';
    if(isset($rule['powerDemand'])&&!powerCanServe($s,$city,$rule['id']))return 'Stromversorgung oder freie Netzkapazität fehlt.';
    if(in_array($rule['op'],['station','train'],true)&&!railTile($s['tiles'][$city['y']*$s['w']+$city['x']],$city['owner']))return 'Eigene Bahnstrecke am Ort fehlt.';
    if($rule['op']==='train'&&!cityBonus($city,'station'))return 'Eigener Bahnhof fehlt.';
    if($rule['diplomaticOnly']??false)return 'Botschaften werden durch angenommene Gesandtenangebote gegründet.';
    if($rule['op']==='waterMill'&&!civicWaterNetwork($s,$city,'B7-I1',$city['owner']))return 'Kein durchgehender eigener Mühlkanal zu einer Wasserquelle.';
    $requires=$rule['requires']??(in_array($rule['id'],['H3-B2','M3-M1'],true)?['copper']:[]);
    foreach($requires as $resource)if(!in_array($resource,resourceAccess($s,$city),true))return 'Rohstoffquelle fehlt oder ist nicht angeschlossen: '.(['iron'=>'Eisen','copper'=>'Kupfer'][$resource]??$resource).'.';
    if($rule['op']==='waterHousing'&&!waterSupply($s,$city))return 'Keine durchgehende eigene Wasserleitung zu einer Quelle.';
    return null;
}
function startNextBuild(array &$s,array &$city): void {
    if($city['queue']||!$city['pendingBuilds'])return;
    $id=$city['pendingBuilds'][0];$allowed=array_column(buildOptions($s,$city['owner'],$city),'id');
    if(!in_array($id,$allowed,true)){$city['queueReason']=buildBlockReason($s,$city,gameRules()[$id])??'Wartender Auftrag ist vor Ort abgelöst oder nicht mehr verfügbar.';return;}
    array_shift($city['pendingBuilds']);$city['queue']=$id;$city['progress']=0;$city['progressFraction']=0;$city['queueReason']=null;
}
function updateCivilizationEra(array &$s,int $slot): void {
    $c=&$s['civs'][$slot];$eras=catalog()['eras'];
    for($next=$c['era']+1;$next<count($eras);$next++){
        $branches=[];foreach(catalog()['nodes'] as $n)if($n['branch']&&in_array($n['id'],$c['done'],true)&&array_search($n['era'],$eras,true)>=$next)$branches[$n['branch']]=true;
        if(count($branches)<4)break;$c['era']=$next;if(!$slot)$s['report'][]='Deine Gesellschaft erreicht die Epoche '.$eras[$next].'.';
    }unset($c);
}
function ploughCount(array $s,array $city): int {
    return count(array_filter($city['worked'],fn($k)=>in_array('L4-I1',$s['tiles'][$k]['improvements'],true)));
}
function ensureLegacyIron(array &$s): void {
    $occupied=[];foreach($s['cities'] as $city)$occupied[$city['y']*$s['w']+$city['x']]=true;
    foreach(array_keys($s['civs']) as $slot){
        $start=null;foreach(array_merge($s['cities'],$s['units']) as $p)if($p['owner']===$slot&&!isWater($s['tiles'][$p['y']*$s['w']+$p['x']])){$start=$p['y']*$s['w']+$p['x'];break;}if($start===null)continue;
        $queue=[$start];$seen=[$start=>true];$candidate=null;$found=false;
        for($i=0;$i<count($queue);$i++){$k=$queue[$i];$t=$s['tiles'][$k];if($t['resource']==='iron'){$found=true;break;}
            if($candidate===null&&!isset($occupied[$k])&&$t['resource']===null&&!$t['river']&&($t['owner']===null||$t['owner']===$slot))$candidate=$k;
            foreach([[0,-1],[1,0],[0,1],[-1,0]] as [$dx,$dy]){$n=worldIndex($s,$t['x']+$dx,$t['y']+$dy);if($n!==null&&!isset($seen[$n])&&!isWater($s['tiles'][$n])){$seen[$n]=true;$queue[]=$n;}}
        }
        if(!$found&&$candidate!==null)$s['tiles'][$candidate]['resource']='iron';
    }
}
