<?php
declare(strict_types=1);
// Referenz 0.16.2: unabhängiger Vergleich von Wegen und alten Spielständen.
function baselineaiBuildPath(array $s,int $slot,int $start,int $end):array {
    $distance=[$start=>0];$previous=[];$open=new SplPriorityQueue();$open->setExtractFlags(SplPriorityQueue::EXTR_BOTH);$open->insert($start,[0,-$start]);
    while(!$open->isEmpty()){$entry=$open->extract();$best=$entry['data'];$score=-$entry['priority'][0];if($score!==$distance[$best])continue;if($best===$end)break;
        $t=$s['tiles'][$best];
        foreach([[0,-1],[1,0],[0,1],[-1,0]] as [$dx,$dy]){
            $n=worldIndex($s,$t['x']+$dx,$t['y']+$dy);if($n===null||!isset($s['civs'][$slot]['seen'][$n]))continue;$p=$s['tiles'][$n];
            if(!landPassable($p)||($p['owner']!==null&&$p['owner']!==$slot)||($p['damaged']??false))continue;
            if($p['river']&&!in_array('bridge',$p['improvements'],true)&&!in_array('B5',$s['civs'][$slot]['done'],true))continue;
            $cost=($p['road']?1:5)+($p['relief']?2:0)+($p['river']&&!in_array('bridge',$p['improvements'],true)?6:0);
            if($score+$cost<($distance[$n]??PHP_INT_MAX)){$distance[$n]=$score+$cost;$previous[$n]=$best;$open->insert($n,[-$distance[$n],-$n]);}
        }
    }
    if(!isset($distance[$end]))return [];$path=[$end];while($path[0]!==$start)array_unshift($path,$previous[$path[0]]);return $path;
}
function baselinehydrate(array &$s): void {
    if(!in_array($s['ruleVersion']??null,[1,2,3,4,5,6,7,8,9,10,11,12],true))throw new RuntimeException('Regelversion nicht unterstützt.');
    if($s['ruleVersion']===1){ensureLegacyIron($s);$s['previousRuleVersion']=1;$s['ruleVersion']=2;}
    if($s['ruleVersion']===2){$s['previousRuleVersion']??=2;$s['ruleVersion']=3;}
    if($s['ruleVersion']===3){$s['previousRuleVersion']??=3;$s['ruleVersion']=4;}
    if($s['ruleVersion']===4){foreach($s['units'] as &$u)$u['mp']*=3;unset($u);$s['ruleVersion']=5;$s['previousRuleVersion']??=4;ensureIndustrialCoal($s);}
    if($s['ruleVersion']===5){$s['previousRuleVersion']??=5;$s['ruleVersion']=6;}
    if($s['ruleVersion']===6){$s['previousRuleVersion']??=6;$s['ruleVersion']=7;}
    if($s['ruleVersion']===7){$s['previousRuleVersion']??=7;$s['ruleVersion']=8;}
    if($s['ruleVersion']===8){$s['previousRuleVersion']??=8;$s['ruleVersion']=9;}
    $s['victory']??=victoryDefaults();
    if($s['ruleVersion']===9){$s['previousRuleVersion']??=9;$s['ruleVersion']=10;$s['victory']['enabled']=array_keys(victoryTypes());}
    if($s['ruleVersion']===10){$s['previousRuleVersion']??=10;$s['ruleVersion']=11;}
    if($s['ruleVersion']===11){$s['previousRuleVersion']??=11;$s['ruleVersion']=12;}
    $s['wrapX']??=false;
    $s+=['difficulty'=>'normal','nextUnit'=>max(array_merge([3],array_column($s['units'],'id')))+1,'recon'=>[],'conferences'=>[],'nextConferenceId'=>1,'groups'=>[],'nextGroupId'=>1,'trade'=>[],'ferries'=>[],'diplomacy'=>['nextId'=>1,'offers'=>[],'embassies'=>[],'treaties'=>[]]];
    foreach($s['civs'] as &$c)$c+=['budget'=>[40,40,20],'income'=>[0,0,0]];unset($c);
    foreach($s['tiles'] as &$t){$t+=['improvements'=>[],'owner'=>null,'surveyed'=>false,'flood'=>false,'farm'=>false,'road'=>false,'mine'=>false,'river'=>false,'resource'=>null,'vegetation'=>null,'relief'=>null,'damaged'=>false];foreach(['farm'=>'L2-I1','road'=>'B3-I1','mine'=>'H3-I1'] as $flag=>$id)if($t[$flag]&&!in_array($id,$t['improvements'],true)){ $equivalent=false;foreach($t['improvements'] as $existing)if((gameRules()[$existing]['op']??null)===$flag)$equivalent=true;if(!$equivalent)$t['improvements'][]=$id;}if($t['owner']===null&&($t['farm']||$t['mine']))foreach($s['cities'] as $city)if(worldDistance($s,$city,$t)<=1){$t['owner']=$city['owner'];break;}}unset($t);
    foreach($s['units'] as &$u){$u+=['pausedTurn'=>0,'deferredTurn'=>0,'deferredOrder'=>0,'route'=>[],'hp'=>100,'experience'=>0,'aboard'=>null,'home'=>null,'workList'=>[],'workListReason'=>null];if($u['job']&&in_array($u['job']['type'],['road','farm','mine'],true)){$u['job']['type']=ruleAlias($u['job']['type']);$u['job']['remaining']*=2;}}unset($u);
    foreach($s['cities'] as &$city){$city['buildings']=array_map('ruleAlias',$city['buildings']);if($city['queue'])$city['queue']=ruleAlias($city['queue']);$city+=['specialists'=>0,'worked'=>[],'chronicle'=>[],'health'=>0,'foodNet'=>0,'production'=>2,'growthIn'=>null,'access'=>[],'queueReason'=>null,'progressFraction'=>0,'remainingTurns'=>null,'pendingBuilds'=>[],'residentDoctors'=>0,'residentScholars'=>0,'knowledgeRemainder'=>0,'moneyRemainder'=>0,'seedRemainder'=>0,'productionRemainder'=>0,'productionCredit'=>0,'diseaseRounds'=>($city['disease']??false)?1:0,'diseaseReductionApplied'=>0,'diseaseLossRemainder'=>0,'lastCompleted'=>null,'seaRemainder'=>0,'powerPriority'=>[],'batteryCharge'=>0,'batteryOutage'=>0,'vote'=>null,'voteFoodRemainder'=>0,'voteProductionRemainder'=>0,'explainRemainder'=>0];}unset($city);
}
