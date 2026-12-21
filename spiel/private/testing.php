<?php
declare(strict_types=1);
require_once __DIR__.'/engine.php';require_once __DIR__.'/state-validation.php';
function testInt(array $p,string $key,int $min,int $max):int {
    $v=$p[$key]??null;if(!is_int($v)||$v<$min||$v>$max)throw new RuntimeException('Ungültiger Testwert: '.$key.'.');return $v;
}
function markTestGame(array $s,string $label,int $source=0):array {
    hydrate($s);$s['test']=['schema'=>1,'enabled'=>true,'label'=>testLabel($label),'sourceGame'=>$source,'reveal'=>false,'snapshots'=>[],'nextSnapshot'=>1,'log'=>[]];return $s;
}
function testGrantResearch(array &$s,int $slot,array $ids):void {
    $nodes=array_column(catalog()['nodes'],null,'id');$done=array_fill_keys($s['civs'][$slot]['done'],true);
    $grant=function(string $id)use(&$grant,&$done,$nodes){if(!isset($nodes[$id]))throw new RuntimeException('Unbekannte Entdeckung.');if(isset($done[$id]))return;foreach($nodes[$id]['needs'] as $need)$grant($need);$done[$id]=true;};
    foreach($ids as $id){if(!is_string($id))throw new RuntimeException('Ungültige Entdeckung.');$grant($id);}
    $s['civs'][$slot]['done']=array_values(array_filter(array_column(catalog()['nodes'],'id'),fn($id)=>isset($done[$id])));
    if(in_array($s['civs'][$slot]['active'],$s['civs'][$slot]['done'],true))$s['civs'][$slot]['active']=null;updateCivilizationEra($s,$slot);
}
function testEra(array &$s,int $era,bool $all):void {
    $ids=[];foreach(catalog()['nodes'] as $n)if($n['era']===null||array_search($n['era'],catalog()['eras'],true)<=$era)$ids[]=$n['id'];
    foreach($all?array_keys($s['civs']):[0] as $slot)testGrantResearch($s,$slot,$ids);
}
function testCityIndex(array $s,array $p):int {return findCity($s,0,testInt($p,'city',1,1000000));}
function testPosition(array $s,array $p):array {
    $x=testInt($p,'x',0,$s['w']-1);$y=testInt($p,'y',0,$s['h']-1);return [$x,$y,$y*$s['w']+$x];
}
function testLog(array &$s,string $op):void {$s['test']['log'][]=['turn'=>$s['turn'],'operation'=>$op];$s['test']['log']=array_slice($s['test']['log'],-20);}
function testOperation(array $s,string $op,array $p):array {
    hydrate($s);if(($s['test']['enabled']??false)!==true)throw new RuntimeException('Zuerst eine Testkopie erstellen. Reguläre Partien bleiben unverändert.');
    if($op!=='step'&&$s['phase']!=='orders')throw new RuntimeException('Laufende Runde zuerst abschliessen.');$version=$s['version'];
    if($op==='era')testEra($s,testInt($p,'era',0,7),($p['all']??false)===true);
    elseif($op==='research')testGrantResearch($s,testInt($p,'slot',0,count($s['civs'])-1),[$p['id']??'']);
    elseif($op==='resources'){$slot=testInt($p,'slot',0,count($s['civs'])-1);foreach(['money','knowledge','culture'] as $key)$s['civs'][$slot][$key]=testInt($p,$key,0,1000000);}
    elseif($op==='reveal'){if(!is_bool($p['enabled']??null))throw new RuntimeException('Kartensicht ungültig.');$s['test']['reveal']=$p['enabled'];}
    elseif($op==='opponents'){if(!is_bool($p['paused']??null))throw new RuntimeException('KI-Einstellung ungültig.');foreach($s['civs'] as $slot=>&$c)if($slot!==0)$c['kind']=$p['paused']?'human':'ai';unset($c);}
    elseif($op==='city'){$k=testCityIndex($s,$p);$s['cities'][$k]['population']=testInt($p,'population',1,100);$s['cities'][$k]['food']=testInt($p,'food',0,100000);}
    elseif(in_array($op,['building','removeBuilding'],true)){$k=testCityIndex($s,$p);$r=gameRules()[$p['id']??'']??null;if(!$r||$r['type']!=='B')throw new RuntimeException('Ortsgebäude auswählen.');if($op==='removeBuilding')$s['cities'][$k]['buildings']=array_values(array_diff($s['cities'][$k]['buildings'],[$r['id']]));else{testGrantResearch($s,0,[$r['researchId']]);if(!in_array($r['id'],$s['cities'][$k]['buildings'],true))$s['cities'][$k]['buildings'][]=$r['id'];}}
    elseif($op==='production'){$k=testCityIndex($s,$p);$r=null;foreach(gameRules() as $candidate)if($candidate['type']==='B'&&!in_array($candidate['id'],$s['cities'][$k]['buildings'],true)){$r=$candidate;break;}if(!$r)throw new RuntimeException('Alle Gebäude bereits vorhanden.');testGrantResearch($s,0,[$r['researchId']]);$s['cities'][$k]['queue']=$r['id'];$s['cities'][$k]['progress']=max(0,$r['cost']-1);$s['cities'][$k]['progressFraction']=0;$s['cities'][$k]['pendingBuilds']=[];$s['cities'][$k]['queueReason']=null;}
    elseif($op==='spawn'){
        [$x,$y,$key]=testPosition($s,$p);$slot=testInt($p,'slot',0,count($s['civs'])-1);$r=gameRules()[$p['id']??'']??null;if(!$r||!in_array($r['type'],['Z','M'],true)||count($s['units'])>=2000)throw new RuntimeException('Gültigen Einheitentyp auswählen; höchstens 2000 Einheiten.');
        $tile=$s['tiles'][$key];if($r['op']==='ship'?(!(isWater($tile)||$tile['river'])||$tile['ground']==='ice'):!landPassable($tile))throw new RuntimeException('Einheit passt nicht zum Zielfeld.');
        foreach(array_merge($s['units'],$s['cities']) as $other)if($other['x']===$x&&$other['y']===$y&&$other['owner']!==$slot)throw new RuntimeException('Zielfeld ist durch eine andere Zivilisation besetzt.');
        testGrantResearch($s,$slot,[$r['researchId']]);$home=null;foreach($s['cities'] as $c)if($c['owner']===$slot&&$c['x']===$x&&$c['y']===$y)$home=$c['id'];
        if($r['op']==='airScout'&&$home===null)throw new RuntimeException('Diese Einheit benötigt einen eigenen Heimatort auf dem Zielfeld.');
        if($r['op']==='airScout'){$k=findCity($s,$slot,$home);if(!in_array('M13-B2',$s['cities'][$k]['buildings'],true))$s['cities'][$k]['buildings'][]='M13-B2';testGrantResearch($s,$slot,['M13']);}
        if($r['op']==='train'){$s['tiles'][$key]['owner']=$slot;$rail=($r['electric']??false)?'B13-I1':'B10-I1';if(!in_array($rail,$s['tiles'][$key]['improvements'],true))$s['tiles'][$key]['improvements'][]=$rail;testGrantResearch($s,$slot,[($r['electric']??false)?'B13':'B10']);}
        $s['units'][]=['id'=>$s['nextUnit']++,'owner'=>$slot,'type'=>$r['id'],'x'=>$x,'y'=>$y,'mp'=>$r['speed'],'hp'=>100,'experience'=>0,'job'=>null,'route'=>[],'aboard'=>null,'home'=>$home];
    }
    elseif($op==='unit'){
        $k=findUnit($s,0,testInt($p,'unit',1,1000000));$u=$s['units'][$k];if($u['aboard']||isset($u['transit'])||isset($u['group'])||isset($u['diplomacyOffer']))throw new RuntimeException('Einheit zuerst aussteigen lassen, Gruppe oder Diplomatieauftrag beenden.');
        [$x,$y,$key]=testPosition($s,$p);if(unitRule($u)['op']==='airScout')throw new RuntimeException('Flugzeuge bleiben an ihrem Heimatflugplatz.');
        if(unitRule($u)['op']==='ship'?(!(isWater($s['tiles'][$key])||$s['tiles'][$key]['river'])||$s['tiles'][$key]['ground']==='ice'):!landPassable($s['tiles'][$key]))throw new RuntimeException('Einheit passt nicht zum Zielfeld.');
        foreach(array_merge($s['units'],$s['cities']) as $other)if($other['x']===$x&&$other['y']===$y&&$other['owner']!==0)throw new RuntimeException('Zielfeld ist besetzt.');
        $s['units'][$k]['x']=$x;$s['units'][$k]['y']=$y;$s['units'][$k]['hp']=100;$s['units'][$k]['mp']=unitMovement($s,$s['units'][$k]);$s['units'][$k]['job']=null;$s['units'][$k]['route']=[];$s['units'][$k]['workList']=[];$s['units'][$k]['pausedTurn']=0;$s['units'][$k]['deferredTurn']=0;$s['units'][$k]['deferredOrder']=0;
        foreach($s['units'] as &$cargo)if($cargo['aboard']===$u['id']){$cargo['x']=$x;$cargo['y']=$y;}unset($cargo);
    }
    elseif($op==='tile'){
        [$x,$y,$key]=testPosition($s,$p);$ground=$p['ground']??'';$resource=$p['resource']??null;$id=$p['improvement']??'';
        if(!in_array($ground,['grass','steppe','sand','tundra','snow','ice','marsh','water','shallow'],true)||!in_array($resource,[null,'wood','stone','horses','copper','iron','coal','lithium','rare-earths','oil','gas'],true))throw new RuntimeException('Ungültiges Gelände oder Vorkommen.');
        $candidate=$s['tiles'][$key];if(($p['clear']??false)===true){$candidate['improvements']=[];$candidate['road']=false;$candidate['farm']=false;$candidate['mine']=false;}$candidate['ground']=$ground;foreach($s['cities'] as $c)if($c['x']===$x&&$c['y']===$y&&isWater($candidate))throw new RuntimeException('Ein Ort darf nicht überflutet werden.');
        foreach($s['units'] as $u)if($u['x']===$x&&$u['y']===$y&&!$u['aboard']&&(unitRule($u)['op']==='ship'?(!(isWater($candidate)||$candidate['river'])||$candidate['ground']==='ice'):!landPassable($candidate)))throw new RuntimeException('Gelände passt nicht zur vorhandenen Einheit.');
        if($id!==''&&$id!=='bridge'&&(gameRules()[$id]['type']??null)!=='I')throw new RuntimeException('Ungültige Infrastruktur.');
        $s['tiles'][$key]=$candidate;$s['tiles'][$key]['resource']=$resource;$s['tiles'][$key]['damaged']=($p['damaged']??false)===true;$s['tiles'][$key]['waterKind']=in_array($ground,['water','shallow','ice'],true)?'sea':null;
        if($id!==''){if($id!=='bridge')testGrantResearch($s,0,[gameRules()[$id]['researchId']]);$s['tiles'][$key]['owner']=0;if(!in_array($id,$s['tiles'][$key]['improvements'],true))$s['tiles'][$key]['improvements'][]=$id;$opType=gameRules()[$id]['op']??'';if($opType==='road')$s['tiles'][$key]['road']=true;if($opType==='farm')$s['tiles'][$key]['farm']=true;if($opType==='mine')$s['tiles'][$key]['mine']=true;}
    }
    elseif($op==='snapshot'){
        if(count($s['test']['snapshots'])>=2)throw new RuntimeException('Höchstens zwei Prüfpunkte. Zuerst einen entfernen.');$label=testLabel($p['label']??'Prüfpunkt');$copy=$s;unset($copy['test']['snapshots']);$s['test']['snapshots'][]=['id'=>$s['test']['nextSnapshot']++,'label'=>$label,'state'=>$copy];
    }
    elseif(in_array($op,['restore','dropSnapshot'],true)){
        $id=testInt($p,'snapshot',1,999999);$found=null;foreach($s['test']['snapshots'] as $i=>$snapshot)if($snapshot['id']===$id)$found=$i;if($found===null)throw new RuntimeException('Prüfpunkt nicht vorhanden.');
        if($op==='restore'){$meta=$s['test'];$s=$meta['snapshots'][$found]['state'];$meta['reveal']=$s['test']['reveal'];$s['test']=$meta;}
        else array_splice($s['test']['snapshots'],$found,1);
    }
    elseif($op==='step'){
        if(victoryPaused($s,0))throw new RuntimeException('Siegentscheidung zuerst im Spiel bestätigen.');
        if($s['phase']==='orders'&&!$s['civs'][0]['active']&&choices($s['civs'][0]['done'],true)){
            if(($p['autoResearch']??false)!==true)throw new RuntimeException('Zuerst Forschung wählen oder automatische Testforschung aktivieren.');$s=command($s,0,'research',['id'=>choices($s['civs'][0]['done'],true)[0]['id']]);
        }
        $s=command($s,0,$s['phase']==='ai'?'continueTurn':'beginTurn',[]);
    }
    else throw new RuntimeException('Unbekanntes Testwerkzeug.');
    if($op!=='step')$s['version']=$version+1;elseif($s['version']<=$version)throw new RuntimeException('Rundenschritt ohne Fortschritt.');
    if($op==='restore')$s['version']=$version+1;testLog($s,$op);hydrate($s);reveal($s);refreshPower($s);foreach($s['cities'] as &$city)$city['access']=resourceAccess($s,$city);unset($city);validateGameState($s);return $s;
}
