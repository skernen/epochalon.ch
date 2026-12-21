<?php
declare(strict_types=1);
require_once __DIR__.'/content.php';
require_once __DIR__.'/antiquity.php';
require_once __DIR__.'/medieval.php';
require_once __DIR__.'/modern.php';require_once __DIR__.'/industrial.php';require_once __DIR__.'/information.php';require_once __DIR__.'/future.php';
require_once __DIR__.'/coastal.php';
function gameRules(): array {
    static $r;if($r)return $r;
    $spec=[
      'F-B1'=>['food',2],'L1-B1'=>['food',4],'T-Z1'=>['worker',2],
      'L2-I1'=>['farm',1],'L2-Z2'=>['settler',0],'L3-I1'=>['irrigation',1],'L4-I1'=>['farm',2],
      'H1-B1'=>['production',1],'H1-I2'=>['quarry',2],'H2-B1'=>['storage',10],'H3-I1'=>['mine',2],'H3-B2'=>['production',2],'H4-B1'=>['workerProductionPercent',20],
      'B1-B1'=>['housing',2],'B2-I1'=>['levee',1],'B2-Z2'=>['worker',3],'B3-I1'=>['road',1],'B4-B1'=>['housing',4],
      'V1-Z1'=>['ship',1],'V2-Z1'=>['ship',2],'V3-Z1'=>['ship',2],'V3-B2'=>['harbour',1],'V4-Z1'=>['ship',3],'V4-B2'=>['shipProductionPercent',20],
      'W1-Z1'=>['scout',1],'W2-B1'=>['knowledge',1],'W3-B1'=>['knowledge',1],'W4-Z1'=>['surveyor',1],
      'G1-B1'=>['specialist',2],'G2-Z1'=>['trader',2],'G2-B2'=>['market',1],'G3-B1'=>['foodTransfer',3],'G4-B1'=>['knowledge',2],
      'M1-M1'=>['military',1],'M2-M1'=>['military',2],'M2-B2'=>['defensePercent',10],'M3-M1'=>['military',3],'M4-B1'=>['barracks',1],
      'K1-Z1'=>['healer',1],'K1-B2'=>['health',1],'K2-Z1'=>['healer',2],'K3-B1'=>['growthPercent',-10],'K4-B1'=>['health',2],
    ];
    $extra=antiquityRules()+medievalRules()+modernRules()+industrialRules()+informationRules()+futureRules()+extractionRules()+fieldPierRules();$r=[];$definitions=effects()['effects'];$definitions[]=['unlocks'=>array_merge([industrialRules()['H11-I2-coal']],array_values(extractionRules()),array_values(fieldPierRules()))];foreach($definitions as $e)foreach($e['unlocks'] as $o)if(isset($spec[$o['id']])||isset($extra[$o['id']])) {
        if(isset($extra[$o['id']])){$o+=$extra[$o['id']];$op=$o['op'];$value=$o['value'];}else [$op,$value]=$spec[$o['id']];$unit=in_array($o['type'],['Z','M']);
        $o+=['op'=>$op,'value'=>$value,'cost'=>$o['type']==='I'?6:($unit?16:12),'work'=>6,'asset'=>$unit?($op==='ship'?'boat':($op==='military'?'warrior':($op==='settler'?'settler':'worker'))):($op==='mine'||$op==='quarry'?'mine':'village'),'attack'=>$op==='military'?$value:0,'defense'=>$op==='military'?$value:0,'speed'=>$op==='ship'?$value*2:4,'capacity'=>$op==='ship'?($o['id']==='V1-Z1'||$o['id']==='V2-Z1'?1:($o['id']==='V3-Z1'?2:3)):0,'scope'=>$o['type']==='B'?'city':($o['type']==='I'?'tile':'unit')];
        if($op==='settler')$o['cost']=24;if($op==='mine'){$o['resources']??=['copper'];$o['variants']=array_map(fn($resource)=>['id'=>$o['id'].'-'.$resource,'resource'=>$resource],$o['resources']);}$o['baseAsset']=$o['asset'];$o['asset']='content-'.$o['id'];if($o['id']==='V13-Z1')$o['upkeep']=2;$o['speed']*=3;$r[$o['id']]=$o;
    }$r['V3-I1']['asset']='content-V3-B2';return $r;
}
function ruleAlias(string $id): string {return ['worker'=>'T-Z1','settler'=>'L2-Z2','warrior'=>'M1-M1','workshop'=>'H1-B1','housing'=>'B1-B1','road'=>'B3-I1','farm'=>'L2-I1','mine'=>'H3-I1'][$id]??$id;}
function unitRule(array $u): array {return gameRules()[ruleAlias($u['type'])]??gameRules()['L2-Z2'];}
function researchCost(string $id): int {return 8+4*(int)substr($id,1);}
function usableRules(array $c,string $type): array {
    $r=gameRules();$available=array_filter($r,fn($o)=>$o['type']===$type&&in_array($o['researchId'],$c['done'],true));
    return array_values(array_filter($available,function($o)use($available){foreach($available as $n)if($n['replaces']===$o['id'])return false;return true;}));
}
function cityBonus(array $city,string $op): int {
    // Pure derived values only; never key by city ID (different games may reuse it).
    static $cache=[];$key=implode(',',$city['buildings']).'|'.implode(',',$city['power']['powered']??[]);
    if(!isset($cache[$key])){if(count($cache)>=256)$cache=[];$values=[];foreach(activeBuildings($city) as $o){$values[$o['op']]=($values[$o['op']]??0)+$o['value'];foreach($o['bonuses']??[] as $name=>$value)$values[$name]=($values[$name]??0)+$value;if($o['op']==='barracks')$values['defensePercent']=($values['defensePercent']??0)+10;}$cache[$key]=$values;}
    return $cache[$key][$op]??0;
}
function difficultyProfiles(): array {return ['easy'=>['name'=>'Einsteiger','development'=>75,'attack'=>75,'diplomacyAccept'=>85],'normal'=>['name'=>'Normal','development'=>100,'attack'=>100,'diplomacyAccept'=>70],'hard'=>['name'=>'Herausforderung','development'=>125,'attack'=>125,'diplomacyAccept'=>55]];}
