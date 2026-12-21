<?php
declare(strict_types=1);

function victoryTypes():array{return ['domination'=>'Weltherrschaft','science'=>'Wissenschaftssieg','diplomacy'=>'Diplomatiesieg'];}
function victoryDefaults():array {
    $enabled=array_keys(victoryTypes());
    return ['enabled'=>$enabled,'result'=>null,'continued'=>[],'projects'=>[],'trust'=>[],'proposal'=>null,'nextProposal'=>1,'cooldown'=>[],'community'=>null,'settledTurn'=>0];
}
function spaceStages():array{return [
    ['name'=>'Orbitalmodule','cost'=>120],['name'=>'Lebenserhaltung','cost'=>160],
    ['name'=>'Transport und Aufbau im All','cost'=>200],['name'=>'Bemannte Inbetriebnahme','cost'=>120],
];}
function livingCivilizations(array $s):array {
    $alive=[];foreach($s['cities'] as $c)$alive[$c['owner']]=true;foreach($s['units'] as $u)if(unitRule($u)['op']==='settler')$alive[$u['owner']]=true;$ids=array_keys($alive);sort($ids);return $ids;
}
function trustKey(int $a,int $b):string{return min($a,$b).':'.max($a,$b);}
function worldTrust(array $s,int $a,int $b):int{return $s['victory']['trust'][trustKey($a,$b)]??0;}
function victoryPaused(array $s,int $slot):bool{return ($s['victory']['result']??null)!==null&&$s['civs'][$slot]['kind']==='human'&&!in_array($slot,$s['victory']['continued'],true);}
function spaceProjectAt(array $s,int $city):bool {
    foreach($s['victory']['projects']??[] as $slot=>$p)if($p['active']&&$p['stage']<count(spaceStages())&&$p['city']===$city&&diplomaticCity($s,$city)['owner']===$slot)return true;return false;
}
function spaceBlock(array $s,int $slot,array $city):?string {
    if(!in_array('science',$s['victory']['enabled'],true))return 'Wissenschaftssieg ist für diese Partie ausgeschaltet.';
    if($city['owner']!==$slot)return 'Eigener Projektort erforderlich.';
    if(!researchComplete($s['civs'][$slot]))return 'Zuerst alle Entdeckungen erforschen.';
    if(!in_array('W16-B1',$city['power']['powered']??[],true))return 'Ein tatsächlich versorgtes autonomes Labor am Projektort fehlt.';
    return null;
}
function worldProposalBlock(array $s,int $slot):?string {
    if(!in_array('diplomacy',$s['victory']['enabled'],true))return 'Diplomatiesieg ist für diese Partie ausgeschaltet.';
    if(($s['victory']['proposal']['status']??null)==='pending')return 'Eine weltweite Abstimmung läuft bereits.';
    if(($s['victory']['cooldown'][$slot]??0)>$s['turn'])return 'Neuer Antrag frühestens in Runde '.$s['victory']['cooldown'][$slot].'.';
    $centre=false;foreach($s['cities'] as $city)if($city['owner']===$slot&&cityBonus($city,'conference'))$centre=true;
    if(!$centre||!in_array('G12',$s['civs'][$slot]['done'],true))return 'Eigenes Konferenzzentrum und Forschung G12 erforderlich.';
    $alive=livingCivilizations($s);if(count($alive)<2||!in_array($slot,$alive,true))return 'Mindestens zwei bestehende Zivilisationen erforderlich.';
    foreach($alive as $other)if($other!==$slot&&(!hasEmbassy($s,$slot,$other)||worldTrust($s,$slot,$other)<10))return 'Mit jeder anderen bestehenden Zivilisation zehn Runden lang eine aktive Botschaft unterhalten.';
    return null;
}
function worldCommunityPeace(array $s,int $a,int $b):bool {
    $c=$s['victory']['community']??null;return $c&&in_array($a,$c['members'],true)&&in_array($b,$c['members'],true)&&$a!==$b;
}
function maintainWorldProposal(array &$s):void {
    $p=$s['victory']['proposal'];if(!$p||$p['status']!=='pending')return;$invalid=$p['members']!==livingCivilizations($s);
    $centre=false;foreach($s['cities'] as $c)if($c['owner']===$p['leader']&&cityBonus($c,'conference'))$centre=true;
    foreach($p['members'] as $other)if($other!==$p['leader']&&(!hasEmbassy($s,$p['leader'],$other)||worldTrust($s,$p['leader'],$other)<10))$invalid=true;
    $status=$invalid||!$centre?'cancelled':($p['expires']<=$s['turn']?'expired':null);
    if($status){$s['victory']['proposal']['status']=$status;$s['victory']['cooldown'][$p['leader']]=$s['turn']+20;}
}
function maintainVictoryDiplomacy(array &$s):void {
    foreach(array_keys($s['civs']) as $a)foreach(array_keys($s['civs']) as $b)if($a<$b&&!hasEmbassy($s,$a,$b))$s['victory']['trust'][trustKey($a,$b)]=0;
    maintainWorldProposal($s);
}
function victoryCommand(array &$s,int $slot,string $action,array $p):void {
    if($action==='continueGame'){
        if(!$s['victory']['result']||$s['civs'][$slot]['kind']!=='human'||in_array($slot,$s['victory']['continued'],true))throw new RuntimeException('Kein unbestätigtes Spielergebnis vorhanden.');
        $s['victory']['continued'][]=$slot;return;
    }
    if($action==='startSpaceProject'||$action==='pauseSpaceProject'){
        $project=$s['victory']['projects'][$slot]??null;
        if($action==='pauseSpaceProject'){if(!$project||!$project['active'])throw new RuntimeException('Kein laufendes eigenes Raumstationsprojekt.');$s['victory']['projects'][$slot]['active']=false;return;}
        $city=$s['cities'][findCity($s,$slot,(int)($p['city']??0))];$reason=spaceBlock($s,$slot,$city);if($reason)throw new RuntimeException($reason);
        if($city['queue']||$city['pendingBuilds'])throw new RuntimeException('Die örtliche Bauwarteschlange muss zuerst geleert werden.');
        if($project&&($project['active']||$project['stage']===count(spaceStages())))throw new RuntimeException('Projekt läuft bereits oder die Station ist fertig.');
        $project??=['city'=>$city['id'],'stage'=>0,'progress'=>0,'fraction'=>0,'active'=>false,'reason'=>null,'lastTurn'=>0];
        if($project['city']!==$city['id']){$project['progress']=0;$project['fraction']=0;}$project['city']=$city['id'];$project['active']=true;$project['reason']=null;$s['victory']['projects'][$slot]=$project;return;
    }
    maintainWorldProposal($s);
    if($action==='proposeWorldCommunity'){
        $reason=worldProposalBlock($s,$slot);if($reason)throw new RuntimeException($reason);
        $s['victory']['proposal']=['id'=>$s['victory']['nextProposal']++,'leader'=>$slot,'members'=>livingCivilizations($s),'ballots'=>[$slot=>true],'status'=>'pending','expires'=>$s['turn']+10];return;
    }
    $proposal=$s['victory']['proposal'];
    if(!$proposal||$proposal['status']!=='pending'||($p['proposal']??null)!==$proposal['id']||!in_array($slot,$proposal['members'],true)||isset($proposal['ballots'][$slot])||!is_bool($p['accept']??null))throw new RuntimeException('Offene eigene Stimme und gültige Entscheidung erforderlich.');
    $s['victory']['proposal']['ballots'][$slot]=$p['accept'];
    if(!$p['accept']){$s['victory']['proposal']['status']='rejected';$s['victory']['cooldown'][$proposal['leader']]=$s['turn']+20;return;}
    if(count($s['victory']['proposal']['ballots'])===count($proposal['members'])){
        $s['victory']['proposal']['status']='ratified';$s['victory']['community']=['leader'=>$proposal['leader'],'members'=>$proposal['members'],'turn'=>$s['turn']];
    }
}
function settleSpaceProjects(array &$s):void {
    foreach(array_keys($s['victory']['projects']) as $slot){$p=&$s['victory']['projects'][$slot];if(!$p['active']||$p['stage']===count(spaceStages())||$p['lastTurn']===$s['turn']){unset($p);continue;}$p['lastTurn']=$s['turn'];$city=diplomaticCity($s,$p['city']);
        if(!$city||$city['owner']!==$slot){$p['active']=false;$p['reason']='Projektort verloren. Bereits vollendete Stufen bleiben erhalten.';unset($p);continue;}
        $reason=spaceBlock($s,$slot,$city);if($reason){$p['reason']=$reason;unset($p);continue;}$p['reason']=null;
        $factor=$slot?difficultyProfiles()[$s['difficulty']]['development']:100;$raw=$city['production']*(100+cityBonus($city,'allOrderPercent'))*$factor+$p['fraction'];$p['progress']+=intdiv($raw,10000);$p['fraction']=$raw%10000;
        // At most one stage per round; excess is retained for the next stage.
        $stages=spaceStages();if($p['progress']>=$stages[$p['stage']]['cost']){$p['progress']-=$stages[$p['stage']]['cost'];$p['stage']++;if(!$slot)$s['report'][]='Forschungsstation im All: Stufe '.$p['stage'].' abgeschlossen.';if($p['stage']===count($stages)){$p['active']=false;$p['progress']=0;$p['fraction']=0;}}
        unset($p);
    }
}
function recordVictory(array &$s,int $winner,string $type):void {
    if($s['victory']['result'])return;$s['victory']['result']=['winner'=>$winner,'type'=>$type,'turn'=>$s['turn']-1];$s['report'][]=victoryTypes()[$type].': Zivilisation '.($winner+1).' gewinnt. Du kannst die Partie abschliessen oder freiwillig weiterspielen.';
}
function settleVictory(array &$s):void {
    $turn=$s['turn']-1;if($s['victory']['settledTurn']>=$turn)return;$s['victory']['settledTurn']=$turn;$alive=livingCivilizations($s);
    foreach(array_keys($s['civs']) as $a)foreach(array_keys($s['civs']) as $b)if($a<$b)$s['victory']['trust'][trustKey($a,$b)]=hasEmbassy($s,$a,$b)?min(10,worldTrust($s,$a,$b)+1):0;
    maintainWorldProposal($s);if($s['victory']['result'])return;
    if(in_array('domination',$s['victory']['enabled'],true)&&count($s['civs'])>1&&count($alive)===1&&array_filter($s['cities'],fn($c)=>$c['owner']===$alive[0])){recordVictory($s,$alive[0],'domination');return;}
    $projects=$s['victory']['projects'];ksort($projects);if(in_array('science',$s['victory']['enabled'],true))foreach($projects as $slot=>$p)if($p['stage']===count(spaceStages())){recordVictory($s,$slot,'science');return;}
    $community=$s['victory']['community'];if(in_array('diplomacy',$s['victory']['enabled'],true)&&$community&&$community['members']===$alive)recordVictory($s,$community['leader'],'diplomacy');
}
function victoryView(array $s,int $slot):array {
    $v=$s['victory'];$trust=[];foreach(array_keys($s['civs']) as $other)if($other!==$slot&&hasEmbassy($s,$slot,$other))$trust[$other]=worldTrust($s,$slot,$other);
    $cities=[];foreach($s['cities'] as $city)if($city['owner']===$slot)$cities[]=['id'=>$city['id'],'name'=>$city['name'],'block'=>spaceBlock($s,$slot,$city),'busy'=>(bool)($city['queue']||$city['pendingBuilds'])];
    $proposal=$v['proposal'];if($proposal&&!in_array($slot,$proposal['members'],true))$proposal=null;
    return ['enabled'=>$v['enabled'],'result'=>$v['result'],'paused'=>victoryPaused($s,$slot),'project'=>$v['projects'][$slot]??null,'stages'=>spaceStages(),'researchDone'=>count($s['civs'][$slot]['done']),'researchTotal'=>count(catalog()['nodes']),'cities'=>$cities,'trust'=>$trust,'proposal'=>$proposal,'proposalBlock'=>worldProposalBlock($s,$slot),'community'=>$v['community']];
}
function aiVictory(array &$s,int $slot):void {
    maintainWorldProposal($s);$p=$s['victory']['proposal'];if($p&&$p['status']==='pending'&&in_array($slot,$p['members'],true)&&!isset($p['ballots'][$slot])){
        $project=$s['victory']['projects'][$slot]??null;$accept=(!$project||$project['stage']<2)&&$s['civs'][$slot]['money']>=0&&rnd($s,100)<difficultyProfiles()[$s['difficulty']]['diplomacyAccept'];
        $s=command($s,$slot,'answerWorldCommunity',['proposal'=>$p['id'],'accept'=>$accept]);
    }
    if(!$s['victory']['result']&&worldProposalBlock($s,$slot)===null)$s=command($s,$slot,'proposeWorldCommunity',[]);
    if(in_array('science',$s['victory']['enabled'],true)&&researchComplete($s['civs'][$slot])){
        foreach($s['cities'] as $city)if($city['owner']===$slot&&in_array('W16-B1',$city['buildings'],true)&&($city['powerPriority'][0]??null)!=='W16-B1')$s=command($s,$slot,'powerPriority',['city'=>$city['id'],'ids'=>['W16-B1','H16-B1']]);
        $project=$s['victory']['projects'][$slot]??null;if(!$project||(!$project['active']&&$project['stage']<count(spaceStages())))foreach($s['cities'] as $city)if($city['owner']===$slot&&!$city['queue']&&!$city['pendingBuilds']&&spaceBlock($s,$slot,$city)===null){$s=command($s,$slot,'startSpaceProject',['city'=>$city['id']]);break;}
    }
}
