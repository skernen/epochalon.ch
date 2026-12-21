<?php
declare(strict_types=1);
function modernRules(): array {
    return [
        'L9-B1'=>['op'=>'growthRetention','value'=>20],
        'L10-B1'=>['op'=>'soilFood','value'=>1,'fieldLimit'=>2],
        'H9-B1'=>['op'=>'production','value'=>5,'requires'=>['iron']],
        'H10-B1'=>['op'=>'productionPercent','value'=>15],
        'B9-I1'=>['op'=>'shipCanal','value'=>1],
        'B10-I1'=>['op'=>'rail','value'=>1],
        'B10-B2'=>['op'=>'station','value'=>1],
        'B10-Z3'=>['op'=>'train','value'=>12,'speed'=>24,'capacity'=>4,'cost'=>24,'requires'=>['iron']],
        'V9-Z1'=>['op'=>'ship','value'=>3,'capacity'=>0,'sight'=>4,'ocean'=>true],
        'V10-Z1'=>['op'=>'ship','value'=>5,'capacity'=>5,'ocean'=>true],
        'W9-B1'=>['op'=>'knowledge','value'=>5],
        'W10-B1'=>['op'=>'physicalKnowledge','value'=>3,'poweredValue'=>6],
        'G9-Z1'=>['op'=>'trader','value'=>4,'speed'=>6,'cost'=>24],
        'G9-B2'=>['op'=>'tradeExtra','value'=>1],
        'G10-B1'=>['op'=>'insurance','value'=>50],
        'M9-M1'=>['op'=>'military','value'=>3,'attack'=>2,'cityDefensePercent'=>25],
        'M10-B1'=>['op'=>'groupOrders','value'=>1],
        'K9-B1'=>['op'=>'diseaseChancePercent','value'=>50],
        'K10-B1'=>['op'=>'diseaseShortening','value'=>2],
    ];
}
function isShipCanal(array $t): bool {return in_array('B9-I1',$t['improvements']??[],true);}
function landPassable(array $t): bool {return !isWater($t)||(isShipCanal($t)&&in_array('bridge',$t['improvements'],true)&&!($t['damaged']??false));}
function canExtendShipCanal(array $s,array $t,int $slot): bool {
    if(isWater($t)||$t['relief']||in_array($t['ground'],['snow','ice'],true))return false;
    foreach($s['cities'] as $city)if($city['x']===$t['x']&&$city['y']===$t['y'])return false;
    foreach($s['units'] as $unit)if($unit['x']===$t['x']&&$unit['y']===$t['y']&&unitRule($unit)['op']!=='worker')return false;
    if(hasWater($s,$t))return true;
    foreach(neighbourKeys($s,$t['x'],$t['y']) as $key){$n=$s['tiles'][$key];if($n['owner']===$slot&&isShipCanal($n))return true;}return false;
}
function railTile(array $t,int $owner): bool {
    return !($t['damaged']??false)&&$t['owner']===$owner&&(bool)array_intersect(['B10-I1','B13-I1'],$t['improvements'])&&landPassable($t)&&(!$t['river']||in_array('bridge',$t['improvements'],true)&&!($t['damaged']??false));
}
function ownStation(array $s,int $owner,int $x,int $y): ?array {
    foreach($s['cities'] as $city)if($city['owner']===$owner&&$city['x']===$x&&$city['y']===$y&&cityBonus($city,'station')&&railTile($s['tiles'][$y*$s['w']+$x],$owner))return $city;return null;
}
function tradeCapacity(array $city): int {return 1+cityBonus($city,'tradeExtra');}
function tradeSlotsUsed(array $s,int $city): int {
    $count=0;foreach($s['trade'] as $route)if($route['from']===$city)$count++;
    foreach($s['diplomacy']['treaties'] as $t)if($t['from']===$city||$t['to']===$city)$count++;
    return $count;
}
function settleDisease(array &$s,array &$city): int {
    $shortening=cityBonus($city,'diseaseShortening');
    if($city['diseaseRounds']>0){$extra=max(0,$shortening-$city['diseaseReductionApplied']);$city['diseaseRounds']=max(1,$city['diseaseRounds']-$extra);$city['diseaseReductionApplied']=max($shortening,$city['diseaseReductionApplied']);}
    elseif($city['population']>3){$chance=max(1,6-$city['health'])*100;if(cityBonus($city,'diseaseChancePercent'))$chance=intdiv($chance*cityBonus($city,'diseaseChancePercent'),100);
        if(rnd($s,10000)<$chance){$city['diseaseRounds']=max(1,4-$shortening);$city['diseaseReductionApplied']=$shortening;}
    }
    $city['disease']=$city['diseaseRounds']>0;if(!$city['disease'])return 0;$city['diseaseRounds']--;
    if(!$city['owner'])$s['report'][]=$city['name'].': Krankheit kostet diese Runde 1 Produktion; '.$city['diseaseRounds'].' Folgerunden verbleiben.';
    return 1;
}
function compensateTradingUnit(array &$s,array $u): void {
    $r=unitRule($u);if($r['op']!=='trader'&&!($r['containerShip']??false))return;
    foreach($s['cities'] as &$city)if($city['id']===($u['home']??null)&&$city['owner']===$u['owner']){
        $credit=intdiv($r['cost']*cityBonus($city,'insurance'),100);$city['productionCredit']+=$credit;
        if($credit&&!$u['owner'])$s['report'][]=$city['name'].': Versicherung schreibt '.$credit.' Produktion für verlorene '.$r['name'].' gut.';
    }unset($city);
}
function boardTrain(array &$s,int $slot,int $index,int $carrier): void {
    $u=$s['units'][$index];$train=$s['units'][findUnit($s,$slot,$carrier)];
    if(unitRule($train)['op']!=='train'||in_array(unitRule($u)['op'],['ship','train','airScout'],true)||$u['aboard']||isset($u['transit'])||isset($u['group'])||$u['mp']<6||$u['x']!==$train['x']||$u['y']!==$train['y']||!ownStation($s,$slot,$u['x'],$u['y']))throw new RuntimeException('Einsteigen benötigt eigenen Bahnhof, Zug und Bewegung.');
    if(count(array_filter($s['units'],fn($p)=>$p['aboard']===$carrier))>=unitRule($train)['capacity'])throw new RuntimeException('Zug ist voll.');
    $s['units'][$index]['aboard']=$carrier;$s['units'][$index]['mp']=0;$s['units'][$index]['job']=null;$s['units'][$index]['route']=[];
}
function alightTrain(array &$s,int $slot,int $index): void {
    $u=$s['units'][$index];if(!$u['aboard']||$u['mp']<6)throw new RuntimeException('Aussteigen benötigt Bewegung und einen Bahnhof.');$train=$s['units'][findUnit($s,$slot,$u['aboard'])];
    if(unitRule($train)['op']!=='train'||!ownStation($s,$slot,$train['x'],$train['y']))throw new RuntimeException('Aussteigen nur am eigenen angeschlossenen Bahnhof.');
    $s['units'][$index]['aboard']=null;$s['units'][$index]['mp']=0;
}
