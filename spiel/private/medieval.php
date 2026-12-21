<?php
declare(strict_types=1);
function medievalRules(): array {
    return [
        'L7-B1'=>['op'=>'ploughFood','value'=>2],
        'L8-B1'=>['op'=>'growthRetention','value'=>10],
        'H7-B1'=>['op'=>'production','value'=>1,'bonuses'=>['knowledge'=>1]],
        'H8-B1'=>['op'=>'production','value'=>2,'bonuses'=>['knowledge'=>2]],
        'B7-I1'=>['op'=>'millCanal','value'=>1],
        'B7-B2'=>['op'=>'waterMill','value'=>2],
        'B8-I1'=>['op'=>'lock','value'=>1],
        'V7-Z1'=>['op'=>'ship','value'=>3,'capacity'=>0,'sight'=>4],
        'V8-Z1'=>['op'=>'ship','value'=>4,'capacity'=>4,'ocean'=>true],
        'W7-B1'=>['op'=>'knowledgePercent','value'=>25],
        'W7-Z2'=>['op'=>'scholar','value'=>2],
        'W8-B1'=>['op'=>'printing','value'=>2],
        'G7-Z1'=>['op'=>'envoy','value'=>1],
        'G7-B2'=>['op'=>'embassy','value'=>1,'diplomaticOnly'=>true,'cost'=>0],
        'G8-B1'=>['op'=>'moneyPercent','value'=>25],
        'M7-M1'=>['op'=>'ship','value'=>3,'capacity'=>0,'attack'=>4,'defense'=>4,'upkeep'=>2],
        'M7-B2'=>['op'=>'navalRecovery','value'=>2],
        'M8-B1'=>['op'=>'barracks','value'=>2],
        'K7-B1'=>['op'=>'health','value'=>4,'bonuses'=>['recoveryMultiplier'=>2]],
        'K8-I1'=>['op'=>'sewer','value'=>2],
    ];
}
// Neue Netze benutzen vier unmittelbare Nachbarn; eine Leitung muss vorhanden
// sein. Natürliche Wasserberührung allein ersetzt Mühlkanal/Kanalisation nicht.
function civicWaterNetwork(array $s,array $point,string $id,int $owner): bool {
    $start=$point['y']*$s['w']+$point['x'];$queue=[$start];$seen=[$start=>true];
    for($i=0;$i<count($queue);$i++){$t=$s['tiles'][$queue[$i]];
        if($t['owner']===$owner&&in_array($id,$t['improvements'],true)&&hasWater($s,$t))return true;
        foreach([[0,-1],[1,0],[0,1],[-1,0]] as [$dx,$dy]){$k=worldIndex($s,$t['x']+$dx,$t['y']+$dy);if($k===null||isset($seen[$k]))continue;$n=$s['tiles'][$k];
            if($n['owner']!==$owner||!in_array($id,$n['improvements'],true)||isWater($n))continue;$seen[$k]=true;$queue[]=$k;
        }
    }return false;
}
function canExtendMillCanal(array $s,array $t,int $slot): bool {
    if(isWater($t)||$t['relief'])return false;if(hasWater($s,$t))return true;
    foreach(neighbourKeys($s,$t['x'],$t['y']) as $k){$n=$s['tiles'][$k];if(abs(worldDeltaX($s,$t['x'],$n['x']))+abs($n['y']-$t['y'])===1&&$n['owner']===$slot&&in_array('B7-I1',$n['improvements'],true))return true;}return false;
}
function waterLevel(array $t): int {return (int)($t['waterLevel']??($t['river']&&$t['relief']?1:0));}
function navigableWater(array $t,array $rule): bool {
    if(($t['damaged']??false)&&isShipCanal($t))return false;
    if($t['ground']==='ice'||(!isWater($t)&&!$t['river']))return false;
    if($t['ground']==='water'&&!($rule['ocean']??false))return false;
    return true;
}
function shipWaterEdge(array $s,array $from,array $to,array $u): bool {
    $rule=unitRule($u);if(!navigableWater($from,$rule)||!navigableWater($to,$rule))return false;
    $difference=abs(waterLevel($from)-waterLevel($to));if(!$difference)return true;if($difference!==1)return false;
    foreach([$from,$to] as $t)if(in_array('B8-I1',$t['improvements'],true)&&($t['owner']===null||$t['owner']===$u['owner']||hasEmbassy($s,$u['owner'],$t['owner'])))return true;
    return false;
}
function lockSite(array $s,array $t): bool {
    if(($t['damaged']??false)&&isShipCanal($t))return false;
    if($t['ground']==='ice'||(!isWater($t)&&!$t['river']))return false;
    foreach(neighbourKeys($s,$t['x'],$t['y']) as $k){$n=$s['tiles'][$k];if(abs(worldDeltaX($s,$t['x'],$n['x']))+abs($n['y']-$t['y'])===1&&(isWater($n)||$n['river'])&&$n['ground']!=='ice'&&abs(waterLevel($n)-waterLevel($t))===1)return true;}return false;
}
function localYieldShare(int $national,int $index,int $cities): int {return $cities?intdiv($national,$cities)+($index<$national%$cities?1:0):0;}
function localPercentBonus(int $base,int $percent,int &$remainder): int {
    $raw=$base*$percent+$remainder;$remainder=$raw%100;return intdiv($raw,100);
}
function recoveryAtCity(array $s,array $u,int $base): int {
    foreach($s['cities'] as $city)if($city['owner']===$u['owner']){
        $distance=worldDistance($s,$city,$u);
        if($distance===0&&!($u['aboard']??null)&&cityBonus($city,'fullRecovery'))$base=100;
        if($distance===0&&cityBonus($city,'recoveryMultiplier'))$base=max($base,20);
        if(unitRule($u)['op']==='ship'&&$distance<=1&&cityBonus($city,'navalRecovery'))$base=max($base,20);
    }return $base;
}
function destroyUnitWithCargo(array &$s,int $id): void {
    foreach($s['units'] as $u)if($u['id']===$id||($u['aboard']??null)===$id)compensateTradingUnit($s,$u);
    $s['units']=array_values(array_filter($s['units'],fn($u)=>$u['id']!==$id&&($u['aboard']??null)!==$id));
    cleanGroups($s);
}
