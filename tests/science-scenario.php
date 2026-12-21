<?php
declare(strict_types=1);
require_once __DIR__.'/small-world.php';
require __DIR__.'/../spiel/private/engine.php';
$s=smallGame(2027,'easy');$s=command($s,0,'found',['unit'=>1]);$epoch=null;$finished=null;
$researchOrder=['F','T','L1','L2','H1','H2','H3','B1','B2','B3','M1','W1','W2','G1','G2','G3','G4','H4','H5','M2','M3','M4','G5','M5'];
function ownRoadPath(array $s,array $u,array $target):array{foreach($s['tiles'] as $k=>&$tile)if($tile['owner']!==null&&$tile['owner']!==0&&($tile['x']!==$u['x']||$tile['y']!==$u['y'])){$tile['ground']='water';$tile['river']=false;$s['civs'][0]['memory'][$k]=$tile;}unset($tile);return routeTo($s,$u,$target['x'],$target['y']);}
for($n=0;$n<500;$n++){
    $c=$s['civs'][0];if(!$c['active']&&($choices=choices($c['done'],true))){$id=$choices[0]['id'];foreach($researchOrder as $priority)if(in_array($priority,array_column($choices,'id'),true)){$id=$priority;break;}$s=command($s,0,'research',['id'=>$id]);}
    $city=$s['cities'][0];if($city['owner']!==0)throw new RuntimeException('Zukunft-Testsiedlung verloren.');
    $workers=array_values(array_filter($s['units'],fn($u)=>$u['owner']===0&&unitRule($u)['op']==='worker'));
    if(!$city['queue']){
        foreach(['W16-B1','H16-B1','H15-B1','K16-B1','L16-B1','W14-B1','H14-B1','G14-B1','K13-B1'] as $powered)if(in_array(gameRules()[$powered]['researchId'],$s['civs'][0]['done'],true)&&!in_array($powered,$city['buildings'],true)){if(($city['powerPriority'][0]??null)!==$powered)$s=command($s,0,'powerPriority',['city'=>$city['id'],'ids'=>[$powered]]);break;} $options=buildOptions($s,0,$city);$pick=null;
        if(!$workers)foreach($options as $r)if($r['op']==='worker'){$pick=$r['id'];break;}
        $military=array_filter($s['units'],fn($u)=>$u['owner']===0&&unitRule($u)['op']==='military');
        if(!$pick){$best=null;foreach($options as $r)if($r['op']==='military'&&(!$best||$r['attack']>$best['attack']))$best=$r;
            if($best&&(count($military)<2||!array_filter($military,fn($u)=>unitRule($u)['attack']>=$best['attack'])))$pick=$best['id'];}
        if(!$pick)foreach(['W16-B1','H16-B1','H15-B1','L16-B1','B15-B1','B16-B1','W15-B1','G15-B1','G16-B1','K15-B1','K16-B1','M16-B2','L15-B2','W14-B1','H14-B1','G14-B1','K13-B1','W13-B2','L14-B1','H13-B1','M13-B2','M14-B1','K14-B1','H11-B1','H12-B1','W11-B1','W12-B1','L11-B1','L12-B2','G11-B1','G12-B1','K11-B1','K12-B1','W9-B1','W10-B1','H9-B1','H10-B1','L9-B1','L10-B1','K9-B1','K10-B1','G9-B2','G10-B1','M10-B1','W7-B1','W8-B1','H8-B1','K7-B1','G8-B1','M8-B1','L7-B1','L8-B1','W5-B1','W6-B1','G4-B1','W2-B1','W3-B1','H6-B1','H3-B2','H1-B1','B4-B1','B1-B1','F-B1','K4-B1','K1-B2','K5-B1','K6-B1','M4-B1','H2-B1'] as $id)if(in_array($id,array_column($options,'id'),true)){$pick=$id;break;}
        if($pick)$s=command($s,0,'build',['city'=>$city['id'],'type'=>$pick]);
    }
    foreach($workers as $u){if($u['job'])continue;$target=null;$job=null;
        foreach(['copper'=>'H3-I1','iron'=>'H5-I1','coal'=>'H11-I2-coal'] as $resource=>$mine){if(!in_array(gameRules()[$mine]['researchId'],$s['civs'][0]['done'],true))continue;
            foreach(neighbourKeys($s,$city['x'],$city['y']) as $k){$t=$s['tiles'][$k];if($t['resource']!==$resource||$t['river']||isWater($t))continue;
                if(!$t['road']){$target=$t;$job=in_array('B11',$s['civs'][0]['done'],true)?'B11-I2':'B3-I1';break 2;}if(!$t['mine']){$target=$t;$job=$mine;break 2;}}
        }
        if(!$target&&in_array('H11',$s['civs'][0]['done'],true)&&!in_array('coal',resourceAccess($s,$city),true)){
            $here=$s['tiles'][$u['y']*$s['w']+$u['x']];$actions=array_column(unitActions($s,0,$u),'id');
            if(!$here['road']&&in_array('B5-I1',$actions,true)){$s=command($s,0,'work',['unit'=>$u['id'],'job'=>'B5-I1']);continue;}
            if(!$here['road']&&in_array('B11-I2',$actions,true)){$s=command($s,0,'work',['unit'=>$u['id'],'job'=>'B11-I2']);continue;}
            if($here['resource']==='coal'&&!$here['mine']&&in_array('H11-I2-coal',$actions,true)){$s=command($s,0,'work',['unit'=>$u['id'],'job'=>'H11-I2-coal']);continue;}
            $candidates=[];foreach($s['tiles'] as $k=>$tile)if(isset($s['civs'][0]['seen'][$k])&&!isWater($tile)&&($tile['owner']===null||$tile['owner']===0)){
                $frontier=false;foreach(neighbourKeys($s,$tile['x'],$tile['y']) as $n)if(!isset($s['civs'][0]['seen'][$n]))$frontier=true;
                if($tile['resource']==='coal'||$frontier)$candidates[]=$tile;
            }
            usort($candidates,fn($a,$b)=>(($a['resource']==='coal'?0:1000)+abs($a['x']-$u['x'])+abs($a['y']-$u['y']))<=>(($b['resource']==='coal'?0:1000)+abs($b['x']-$u['x'])+abs($b['y']-$u['y'])));
            if(array_filter($s['tiles'],fn($tile)=>$tile['owner']===0&&$tile['mine']&&$tile['resource']==='coal'))$candidates=[$s['tiles'][$city['y']*$s['w']+$city['x']]];
            foreach($candidates as $tile)try{$path=ownRoadPath($s,$u,$tile);if($path['path']){$next=$s['tiles'][$path['path'][0]];$s=command($s,0,'move',['unit'=>$u['id'],'dx'=>$next['x']-$u['x'],'dy'=>$next['y']-$u['y']]);break;}}catch(RuntimeException $e){}
            continue;
        }
        if(!$target)continue;
        if($target['x']!==$u['x']||$target['y']!==$u['y']){$dx=$target['x']<=>$u['x'];$dy=$target['y']<=>$u['y'];try{$s=command($s,0,'move',['unit'=>$u['id'],'dx'=>$dx,'dy'=>$dy]);}catch(RuntimeException $e){}continue;}
        if(in_array($job,array_column(unitActions($s,0,$u),'id'),true))$s=command($s,0,'work',['unit'=>$u['id'],'job'=>$job]);
    }

    if(researchComplete($s['civs'][0])&&in_array('W16-B1',$s['cities'][0]['buildings'],true)&&in_array('H16-B1',$s['cities'][0]['buildings'],true))$s=command($s,0,'powerPriority',['city'=>1,'ids'=>['W16-B1','H16-B1']]);
    $s=command($s,0,'beginTurn',[]);while($s['phase']==='ai')$s=command($s,0,'continueTurn',[]);
    if(researchComplete($s['civs'][0])&&$finished===null)$finished=$s['turn'];
    if($s['civs'][0]['era']>=7&&$epoch===null)$epoch=$s['turn'];
    if($epoch!==null&&$finished!==null&&$s['turn']>=$finished+5&&count($s['civs'][0]['done'])===count(implementedResearch())&&in_array('coal',resourceAccess($s,$s['cities'][0]),true)&&in_array('H12-B1',$s['cities'][0]['buildings'],true)&&in_array('W16-B1',$s['cities'][0]['buildings'],true)&&in_array('H16-B1',$s['cities'][0]['buildings'],true)&&in_array('W16-B1',$s['cities'][0]['power']['powered'],true)&&in_array('H16-B1',$s['cities'][0]['power']['powered'],true)){
        $researchEnd=$finished;$spaceStart=$s['turn'];
        while($s['cities'][0]['pendingBuilds'])$s=command($s,0,'cancelQueued',['city'=>1,'index'=>0]);
        if($s['cities'][0]['queue'])$s=command($s,0,'cancelBuild',['city'=>1]);
        $s=command($s,0,'startSpaceProject',['city'=>1]);
        for($launchTurn=0;$launchTurn<100&&!$s['victory']['result'];$launchTurn++){$s=command($s,0,'beginTurn',[]);while($s['phase']==='ai')$s=command($s,0,'continueTurn',[]);}
        if(($s['victory']['result']['winner']??null)!==0||($s['victory']['result']['type']??null)!=='science')throw new RuntimeException('Forschungsstation aus frischer Partie nicht als Wissenschaftssieg abgeschlossen.');
        $result=$s['victory']['result'];$s=command($s,0,'continueGame',[]);$s=command($s,0,'beginTurn',[]);while($s['phase']==='ai')$s=command($s,0,'continueTurn',[]);
        if($s['victory']['result']!==$result)throw new RuntimeException('Fortsetzung überschreibt Sieg.');
        echo 'Wissenschaftssieg aus frischer Partie: Seed 2027, Einsteiger, zwei KI; 130 Entdeckungen bis Runde '.$researchEnd.', Projektstart '.$spaceStart.', Raumstation und Sieg Runde '.$result['turn'].', freiwillig weiter bis Runde '.$s['turn'].".\n";exit;
    }
}
throw new RuntimeException('Zukunft aus frischer Partie nicht vollständig erreicht.');
