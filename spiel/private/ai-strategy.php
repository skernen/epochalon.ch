<?php
declare(strict_types=1);

// Planning uses the same last-known terrain as human route previews.
function aiKnownWorld(array $s,int $slot):array {
    $s=copyGameState($s);
    $c=$s['civs'][$slot];
    foreach($s['tiles'] as $k=>$t)if(!isset($c['visible'][$k]))$s['tiles'][$k]=$c['memory'][$k]??array_replace($t,['ground'=>'unknown','resource'=>null,'owner'=>null,'improvements'=>[]]);
    $s['cities']=array_values(array_filter($s['cities'],fn($c)=>$c['owner']===$slot));
    $s['units']=array_values(array_filter($s['units'],fn($u)=>$u['owner']===$slot||isset($s['civs'][$slot]['visible'][$u['y']*$s['w']+$u['x']])));
    return $s;
}

// Four-way paths also work for power/data. Prefer existing roads; never cross unknown land.
function aiBuildPath(array $s,int $slot,int $start,int $end):array {
    return aiPathFromTree(aiBuildTree($s,$slot,$start,$end),$start,$end);
}
function aiPathFromTree(array $tree,int $start,int $end):array {
    if(!isset($tree['distance'][$end]))return [];$path=[$end];while($path[0]!==$start)array_unshift($path,$tree['previous'][$path[0]]);return $path;
}
function aiBuildTree(array $s,int $slot,int $start,?int $end=null):array {
    // Ohne Ziel einmal alle erreichbaren Ziele bestimmen. Kosten, Nachbarreihenfolge
    // und Gleichstände entsprechen der bisherigen einzelnen Dijkstra-Suche.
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
    return ['distance'=>$distance,'previous'=>$previous];
}
function aiNetworkPlan(array $state,int $slot,?array $knowledge=null):array {
    $s=$knowledge??aiKnownWorld($state,$slot);$tasks=[];$done=$s['civs'][$slot]['done'];$rules=gameRules();$cities=$s['cities'];
    $add=function(int $key,string $job,int $priority)use(&$tasks,$done,$rules){if(!in_array($rules[$job]['researchId'],$done,true))return;$id=$key.':'.$job;if(!isset($tasks[$id])||$tasks[$id]['priority']>$priority)$tasks[$id]=['key'=>$key,'job'=>$job,'priority'=>$priority];};
    $roadJob=in_array('B11',$done,true)?'B11-I2':'B3-I1';
    $road=function(array $path,int $priority)use($s,$add,$roadJob){foreach($path as $key){$t=$s['tiles'][$key];if($t['river']&&!in_array('bridge',$t['improvements'],true)){$add($key,'B5-I1',$priority);break;}if(!$t['road']){$add($key,$roadJob,$priority);break;}}};
    foreach($cities as $city){
        $start=$city['y']*$s['w']+$city['x'];$access=localResourceAccess($s,$city);$wanted=['copper'=>12,'iron'=>10,'coal'=>14];
        $tree=null;$pathTo=function(int $end)use($s,$slot,$start,&$tree):array{if($tree===null)$tree=aiBuildTree($s,$slot,$start);return aiPathFromTree($tree,$start,$end);};
        if($city['queue'])foreach($rules[$city['queue']]['requires']??[] as $resource)$wanted[$resource]=5;
        foreach($wanted as $resource=>$priority){if(in_array($resource,$access,true))continue;$mine=null;foreach($rules as $r)if($r['op']==='mine'&&in_array($resource,$r['resources'],true)&&in_array($r['researchId'],$done,true))$mine=$r;if(!$mine)continue;
            $target=null;$best=PHP_INT_MAX;$path=[];foreach($s['tiles'] as $key=>$t)if(isset($s['civs'][$slot]['seen'][$key])&&$t['resource']===$resource&&($t['owner']===null||$t['owner']===$slot)&&!($t['damaged']??false)){
                $candidate=$pathTo($key);$cost=count($candidate);if($cost&&$cost<$best){$best=$cost;$target=$key;$path=$candidate;}
            }
            if($target!==null){$road($path,$priority);$t=$s['tiles'][$target];if(!in_array($mine['id'],$t['improvements'],true))$add($target,$mine['id'],$priority+2);}
        }
        foreach($cities as $to)if($to['id']>$city['id']){
            $path=$pathTo($to['y']*$s['w']+$to['x']);if(!$path)continue;$road($path,20);
            $ready=true;foreach($path as $key)if(!$s['tiles'][$key]['road']||($s['tiles'][$key]['river']&&!in_array('bridge',$s['tiles'][$key]['improvements'],true)))$ready=false;if(!$ready)continue;
            // Construct continuous, owned segments before attempting electrical upgrades.
            foreach(['B12-I1'=>25,'B10-I1'=>30,'W13-I1'=>35,'B13-I1'=>40] as $job=>$priority){
                if(!in_array($rules[$job]['researchId'],$done,true))continue;
                if($job==='B12-I1'&&!array_filter([$city,$to],fn($c)=>in_array('H12-B1',$c['buildings'],true)))continue;
                if($job==='W13-I1'&&(!cityBonus($city,'dataNode')||!cityBonus($to,'dataNode')))continue;
                if($job==='B13-I1'&&!cityBonus($city,'station'))continue;
                foreach($path as $key)if(!in_array($job,$s['tiles'][$key]['improvements'],true)){$add($key,$job,$priority);break;}
            }
        }
    }
    uasort($tasks,fn($a,$b)=>[$a['priority'],$a['key'],$a['job']]<=>[$b['priority'],$b['key'],$b['job']]);return array_slice(array_values($tasks),0,48);
}

function aiCommandTry(array &$s,int $slot,string $action,array $p):bool {
    try{$s=command($s,$slot,$action,$p);return true;}catch(RuntimeException $e){return false;}
}
function aiWorkerCount(array $s,int $slot,array $city):int {
    return count(array_filter($s['units'],fn($u)=>$u['owner']===$slot&&unitRule($u)['op']==='worker'&&!$u['aboard']&&worldDistance($s,$u,$city)<=2));
}
function aiMoveCarrier(array &$s,int $slot,array $carrier,array $city):bool {
    if(unitRule($carrier)['op']==='train')return aiCommandTry($s,$slot,'route',['unit'=>$carrier['id'],'x'=>$city['x'],'y'=>$city['y']]);
    $choices=[];foreach(neighbourKeys($s,$city['x'],$city['y']) as $k)if(isset($s['civs'][$slot]['seen'][$k])&&navigableWater($s['tiles'][$k],unitRule($carrier)))$choices[]=$k;
    usort($choices,fn($a,$b)=>[worldDistance($s,$s['tiles'][$a],$carrier),$a]<=>[worldDistance($s,$s['tiles'][$b],$carrier),$b]);
    foreach(array_slice($choices,0,3) as $key)if(aiCommandTry($s,$slot,'route',['unit'=>$carrier['id'],'x'=>$key%$s['w'],'y'=>intdiv($key,$s['w'])]))return true;return false;
}
function aiTransport(array &$s,int $slot):array {
    $managed=[];$cities=array_values(array_filter($s['cities'],fn($c)=>$c['owner']===$slot));
    foreach(array_column($s['units'],'id') as $id){$index=null;foreach($s['units'] as $k=>$u)if($u['id']===$id&&$u['owner']===$slot)$index=$k;if($index===null)continue;$u=$s['units'][$index];$op=unitRule($u)['op'];
        if($op==='trader'&&!$u['route']){foreach($cities as $from)if(cityBonus($from,'market')&&tradeSlotsUsed($s,$from['id'])<tradeCapacity($from))foreach($cities as $to)if($to['id']!==$from['id']&&cityBonus($to,'market')&&isset(connectedTiles($s,$from)[$to['y']*$s['w']+$to['x']])){
            $exists=false;foreach($s['trade'] as $r)if($r['from']===$from['id']&&$r['to']===$to['id'])$exists=true;if($exists)continue;
            $action=$u['x']===$from['x']&&$u['y']===$from['y']?'trade':'route';$p=$action==='trade'?['from'=>$from['id'],'to'=>$to['id']]:['x'=>$from['x'],'y'=>$from['y']];if(aiCommandTry($s,$slot,$action,['unit'=>$id]+$p)){$managed[$id]=true;continue 3;}
        }}
        if(!in_array($op,['train','ship'],true)||!unitRule($u)['capacity']||$u['job'])continue;
        $cargo=array_values(array_filter($s['units'],fn($p)=>$p['aboard']===$id));$mission=$u['aiTransport']??null;$target=$mission?diplomaticCity($s,$mission):null;
        if($mission&&(!$target||$target['owner']!==$slot)){unset($s['units'][$index]['aiTransport']);$s['units'][$index]['route']=[];$target=null;}
        if($u['route']){$managed[$id]=true;continue;}
        if($cargo&&$target){$arrived=$op==='train'?($u['x']===$target['x']&&$u['y']===$target['y']):worldDistance($s,$u,$target)<=1;
            if($arrived){foreach($cargo as $p)aiCommandTry($s,$slot,$op==='train'?'alightTrain':'disembark',['unit'=>$p['id'],'x'=>$target['x'],'y'=>$target['y']]);$remaining=array_filter($s['units'],fn($p)=>$p['aboard']===$id);if(!$remaining)unset($s['units'][findUnit($s,$slot,$id)]['aiTransport']);$managed[$id]=true;continue;}
            if(aiMoveCarrier($s,$slot,$u,$target)){$managed[$id]=true;continue;}
        }
        if($cargo){foreach($cities as $to)if(aiMoveCarrier($s,$slot,$u,$to)){$s['units'][findUnit($s,$slot,$id)]['aiTransport']=$to['id'];$managed[$id]=true;break;}continue;}
        $from=null;foreach($cities as $c)if(($op==='train'?($c['x']===$u['x']&&$c['y']===$u['y']&&ownStation($s,$slot,$u['x'],$u['y'])):worldDistance($s,$u,$c)<=1)&&aiWorkerCount($s,$slot,$c)>=2)$from=$c;if(!$from)continue;
        foreach($cities as $to){if($to['id']===$from['id']||aiWorkerCount($s,$slot,$to)>0)continue;$reserved=false;foreach($s['units'] as $other)if(($other['aiTransport']??null)===$to['id']&&$other['owner']===$slot)$reserved=true;if($reserved)continue;
            // Validate a known destination route before boarding; a failed route never consumes a worker.
            $trial=copyGameState($s);if(!aiMoveCarrier($trial,$slot,$u,$to))continue;
            foreach($s['units'] as $worker)if($worker['owner']===$slot&&unitRule($worker)['op']==='worker'&&!$worker['job']&&!$worker['route']&&!$worker['aboard']&&!isset($worker['group'])&&!isset($worker['transit'])&&$worker['x']===$from['x']&&$worker['y']===$from['y']){
                $action=$op==='train'?'boardTrain':'embark';$p=['unit'=>$worker['id'],$op==='train'?'train':'ship'=>$id];if(!aiCommandTry($s,$slot,$action,$p))continue;
                $s['units'][findUnit($s,$slot,$id)]['aiTransport']=$to['id'];aiMoveCarrier($s,$slot,$s['units'][findUnit($s,$slot,$id)],$to);$managed[$id]=true;$managed[$worker['id']]=true;break 2;
            }
        }
    }
    return $managed;
}
function aiStrategy(array &$s,int $slot):array {
    $managed=aiTransport($s,$slot);$knowledge=aiKnownWorld($s,$slot);$tasks=aiNetworkPlan($s,$slot,$knowledge);$reserved=[];
    $damage=array_filter($knowledge['tiles'],fn($t)=>($t['damaged']??false)&&$t['owner']===$slot);
    foreach($s['units'] as $u)if($u['owner']===$slot&&unitRule($u)['op']==='protection'&&!$u['job']&&!$u['route']&&!$u['aboard']){
        uasort($damage,fn($a,$b)=>worldDistance($s,$a,$u)<=>worldDistance($s,$b,$u));
        foreach($damage as $key=>$t){$near=worldDistance($s,$t,$u)<=1;$action=$near?'work':'route';$p=['unit'=>$u['id'],'x'=>$t['x'],'y'=>$t['y']];if($near)$p['job']='repair';if(aiCommandTry($s,$slot,$action,$p)){$managed[$u['id']]=true;unset($damage[$key]);break;}}
    }
    foreach($s['units'] as $u)if($u['owner']===$slot){if($u['job'])$reserved[($u['job']['tile']??($u['y']*$s['w']+$u['x'])).':'.$u['job']['type']]=true;if($u['route']){$end=$u['route'][count($u['route'])-1];foreach($tasks as $task)if($task['key']===$end)$reserved[$end.':'.$task['job']]=true;$managed[$u['id']]=true;}}
    $routeBudget=12;
    foreach(array_column($s['units'],'id') as $id){$k=null;foreach($s['units'] as $index=>$u)if($u['id']===$id&&$u['owner']===$slot)$k=$index;if($k===null||isset($managed[$id]))continue;$u=$s['units'][$k];if(unitRule($u)['op']!=='worker'||$u['job']||$u['aboard']||isset($u['transit'])||isset($u['group'])||($u['workList']??[]))continue;
        $options=$tasks;usort($options,fn($a,$b)=>[$a['priority'],worldDistance($s,['x'=>$a['key']%$s['w'],'y'=>intdiv($a['key'],$s['w'])],$u),$a['key']]<=>[$b['priority'],worldDistance($s,['x'=>$b['key']%$s['w'],'y'=>intdiv($b['key'],$s['w'])],$u),$b['key']]);
        foreach($options as $task){$key=$task['key'];$reservation=$key.':'.$task['job'];if(isset($reserved[$reservation]))continue;$x=$key%$s['w'];$y=intdiv($key,$s['w']);$here=$x===$u['x']&&$y===$u['y'];if(!$here&&$routeBudget--<=0)break;$action=$here?'work':'route';$p=$here?['job'=>$task['job']]:['x'=>$x,'y'=>$y];if(aiCommandTry($s,$slot,$action,['unit'=>$id]+$p)){$managed[$id]=true;$reserved[$reservation]=true;break;}}
    }
    return $managed;
}
function aiBuildWeight(array $s,int $slot,array $city,array $rule,int $weight):int {
    $op=$rule['op'];$cities=array_values(array_filter($s['cities'],fn($c)=>$c['owner']===$slot));
    if($rule['type']==='B'){
        if($op==='food'&&$city['foodNet']<1)$weight+=30;
        if($op==='housing'&&$city['population']>=2+cityBonus($city,'housing'))$weight+=25;
        if($op==='powerGeneration'&&!($city['power']['gridGeneration']??0))$weight+=35;
        if($op==='powerReceiver'&&!array_intersect(['H12-B1','B12-B2','B15-B1'],$city['buildings']))$weight+=25;
        if(in_array($op,['station','dataNode','market','containerTerminal'],true)&&count($cities)>1)$weight+=18;
        if($op==='charger'&&cityBonus($city,'containerTerminal'))$weight+=12;
        if($op==='health'&&($city['health']??0)<0)$weight+=20;
    }
    if($op==='train'&&!array_filter($cities,fn($to)=>$to['id']!==$city['id']&&ownStation($s,$slot,$to['x'],$to['y'])&&in_array($to['id'],railReachableStations($s,$city,(bool)($rule['electric']??false)),true)))return 0;
    return $weight;
}
