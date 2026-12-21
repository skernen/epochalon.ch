<?php
declare(strict_types=1);
require_once __DIR__.'/small-world.php';
require __DIR__.'/../spiel/private/engine.php';
$s=smallGame(2027,'easy');$s=command($s,0,'found',['unit'=>1]);$epoch=null;
$researchOrder=['F','T','L1','L2','H1','H2','H3','B1','B2','B3','M1','W1','W2','G1','G2','G3','G4','H4','H5','M2','M3','M4','G5','M5'];
for($n=0;$n<500;$n++){
    $c=$s['civs'][0];if(!$c['active']&&($choices=choices($c['done'],true))){$id=$choices[0]['id'];foreach($researchOrder as $priority)if(in_array($priority,array_column($choices,'id'),true)){$id=$priority;break;}$s=command($s,0,'research',['id'=>$id]);}
    $city=$s['cities'][0];if($city['owner']!==0)throw new RuntimeException('Neuzeit-Testsiedlung verloren.');
    $workers=array_values(array_filter($s['units'],fn($u)=>$u['owner']===0&&unitRule($u)['op']==='worker'));
    if(!$city['queue']){
        $options=buildOptions($s,0,$city);$pick=null;
        if(!$workers)foreach($options as $r)if($r['op']==='worker'){$pick=$r['id'];break;}
        $military=array_filter($s['units'],fn($u)=>$u['owner']===0&&unitRule($u)['op']==='military');
        if(!$pick){$best=null;foreach($options as $r)if($r['op']==='military'&&(!$best||$r['attack']>$best['attack']))$best=$r;
            if($best&&(count($military)<2||!array_filter($military,fn($u)=>unitRule($u)['attack']>=$best['attack'])))$pick=$best['id'];}
        if(!$pick)foreach(['W9-B1','W10-B1','H9-B1','H10-B1','L9-B1','L10-B1','K9-B1','K10-B1','G9-B2','G10-B1','M10-B1','W7-B1','W8-B1','H8-B1','K7-B1','G8-B1','M8-B1','L7-B1','L8-B1','W5-B1','W6-B1','G4-B1','W2-B1','W3-B1','H6-B1','H3-B2','H1-B1','B4-B1','B1-B1','F-B1','K4-B1','K1-B2','K5-B1','K6-B1','M4-B1','H2-B1'] as $id)if(in_array($id,array_column($options,'id'),true)){$pick=$id;break;}
        if($pick)$s=command($s,0,'build',['city'=>$city['id'],'type'=>$pick]);
    }
    foreach($workers as $u){if($u['job'])continue;$target=null;$job=null;
        foreach(['copper'=>'H3-I1','iron'=>'H5-I1'] as $resource=>$mine){if(!in_array(gameRules()[$mine]['researchId'],$s['civs'][0]['done'],true))continue;
            foreach(neighbourKeys($s,$city['x'],$city['y']) as $k){$t=$s['tiles'][$k];if($t['resource']!==$resource||$t['river']||isWater($t))continue;
                if(!$t['road']){$target=$t;$job='B3-I1';break 2;}if(!$t['mine']){$target=$t;$job=$mine;break 2;}}
        }
        if(!$target)continue;
        if($target['x']!==$u['x']||$target['y']!==$u['y']){$dx=$target['x']<=>$u['x'];$dy=$target['y']<=>$u['y'];try{$s=command($s,0,'move',['unit'=>$u['id'],'dx'=>$dx,'dy'=>$dy]);}catch(RuntimeException $e){}continue;}
        if(in_array($job,array_column(unitActions($s,0,$u),'id'),true))$s=command($s,0,'work',['unit'=>$u['id'],'job'=>$job]);
    }
    $s=command($s,0,'turn',[]);
    if($s['civs'][0]['era']>=4&&$epoch===null)$epoch=$s['turn'];
    if($epoch!==null&&$s['turn']>=$epoch+3&&count($s['civs'][0]['done'])===count(implementedResearch())&&in_array('iron',resourceAccess($s,$s['cities'][0]),true)){
        echo 'Frische Partie nur mit Spielbefehlen: '.count($s['civs'][0]['done']).' Entdeckungen, Kupfer und Eisen erschlossen, zwei KI-Gegner, vierter Epochenwechsel in Runde '.$epoch.', weitergespielt bis Runde '.$s['turn'].".\n";exit;
    }
}
throw new RuntimeException('Neuzeit aus frischer Partie nicht vollständig erreicht.');
