<?php
declare(strict_types=1);
function standbyMembers(array $s,int $slot,int $id):array {
    $u=$s['units'][findUnit($s,$slot,$id)];
    return isset($u['group'])?array_column(array_filter($s['units'],fn($v)=>$v['owner']===$slot&&($v['group']??null)===$u['group']),'id'):[$id];
}
function wakeUnits(array &$s,array $ids):void {
    foreach($s['units'] as &$u)if(in_array($u['id'],$ids,true)){$u['standby']=false;$u['pausedTurn']=0;$u['deferredTurn']=0;$u['deferredOrder']=0;}unset($u);
}
function standbyCommand(array &$s,int $slot,string $action,int $id):void {
    $ids=standbyMembers($s,$slot,$id);
    if($action==='wakeUnit'){wakeUnits($s,$ids);return;}
    foreach($s['units'] as $u)if(in_array($u['id'],$ids,true)&&(isset($u['transit'])||isset($u['diplomacyOffer'])))throw new RuntimeException('Fährüberfahrt oder Botschaftsangebot zuerst abschliessen.');
    wakeUnits($s,$ids);
    foreach($s['units'] as &$u)if(in_array($u['id'],$ids,true)){$u['standby']=true;$u['job']=null;$u['route']=[];$u['workList']=[];$u['workListReason']=null;unset($u['observation']);}unset($u);
    foreach($s['groups'] as &$g)if($g['owner']===$slot&&array_intersect($g['units'],$ids)){$g['route']=[];$g['reason']=null;}unset($g);
}
function wakeStandbyContact(array &$s,array $u):void {
    wakeUnits($s,standbyMembers($s,$u['owner'],$u['id']));
    if($u['owner']===0)$s['report'][]='Feindkontakt: '.(isset($u['group'])?'Kampfverband '.$u['group']:'Einheit #'.$u['id']).' bei '.$u['x'].', '.$u['y'].' verlässt die Bereitschaft.';
}
function wakeStandbyUnderAttack(array &$s,int $owner,int $x,int $y):void {
    foreach(array_keys($s['units']) as $key){$u=$s['units'][$key];if($u['owner']===$owner&&$u['x']===$x&&$u['y']===$y&&($u['standby']??false))wakeStandbyContact($s,$u);}
}
// Nur aktuell sichtbare, kampffähige Einheiten ohne Friedensschutz wecken Bereitschaft.
function wakeStandbyOnContact(array &$s):void {
    $sleepers=array_filter($s['units'],fn($u)=>($u['standby']??false)===true);if(!$sleepers)return;
    $enemies=[];foreach($s['units'] as $u)if(!($u['aboard']??null)&&!isset($u['transit'])&&unitRule($u)['attack']>0)$enemies[]=$u;
    $woken=[];
    foreach($sleepers as $u){
        if(in_array($u['id'],$woken,true))continue;$slot=$u['owner'];$radius=unitRule($u)['op']==='scout'?3:(unitRule($u)['sight']??2);
        foreach($enemies as $enemy){
            if($enemy['owner']===$slot||!isset($s['civs'][$slot]['visible'][$enemy['y']*$s['w']+$enemy['x']])||worldDistance($s,$u,$enemy)>$radius)continue;
            if(worldCommunityPeace($s,$slot,$enemy['owner'])||hasEmbassy($s,$slot,$enemy['owner'])||conferencePeace($s,$slot,$enemy['owner']))continue;
            $ids=standbyMembers($s,$slot,$u['id']);wakeStandbyContact($s,$u);$woken=array_merge($woken,$ids);
            break;
        }
    }
}
function activationReady(array $s,array $u):bool {
    if(($u['standby']??false)||$u['mp']<=0||($u['pausedTurn']??0)===$s['turn']||($u['aboard']??null)||isset($u['transit'])||isset($u['diplomacyOffer'])||($u['job']??null)||($u['route']??[])||($u['workList']??[])||($u['observation']??null))return false;
    $members=null;if(isset($u['group'])){try{$g=$s['groups'][groupIndex($s,$u['owner'],$u['group'])];if($g['route']||$g['units'][0]!==$u['id'])return false;$members=groupMembers($s,$u['owner'],$g['units'],true);foreach($members as $m)if(($m['standby']??false)||($m['pausedTurn']??0)===$s['turn'])return false;$u['mp']=min(array_column($members,'mp'));}catch(RuntimeException $e){return false;}}
    if($u['mp']<=0||unitRule($u)['op']==='airScout')return false;
    foreach([[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]] as [$dx,$dy]){
        $x=$u['x']+$dx;$y=$u['y']+$dy;$key=worldIndex($s,$x,$y);if($key===null)continue;$x=worldX($s,$x);
        // Keine verdeckten Geländedaten zur Auswahl oder zum Ausschluss verwenden.
        if(!isset($s['civs'][$u['owner']]['visible'][$key]))return true;
        if(isset($members[0]['_fx'])){foreach($members as $member){$key=worldIndex($s,$x+$member['_fx'],$y+$member['_fy']);if($key!==null&&!isset($s['civs'][$u['owner']]['visible'][$key]))return true;}}
        $cost=$members?groupMoveCost($s,$members,$u['x'],$u['y'],$x,$y):moveCost($s,$u,$x,$y);if($cost===null||$cost>$u['mp'])continue;
        if(isset($members[0]['_fx'])){$blocked=false;foreach($members as $member)foreach(formationHostiles($s,$u['owner'],worldX($s,$x+$member['_fx']),$y+$member['_fy']) as $other)if(unitRule($member)['attack']<=0||worldCommunityPeace($s,$u['owner'],$other['owner'])||hasEmbassy($s,$u['owner'],$other['owner'])||conferencePeace($s,$u['owner'],$other['owner']))$blocked=true;if(!$blocked)return true;continue;}
        $blocked=false;foreach(array_merge($s['units'],$s['cities']) as $other)if($other['owner']!==$u['owner']&&$other['x']===$x&&$other['y']===$y){
            if($members||unitRule($u)['attack']<=0||worldCommunityPeace($s,$u['owner'],$other['owner'])||hasEmbassy($s,$u['owner'],$other['owner'])||conferencePeace($s,$u['owner'],$other['owner'])){$blocked=true;break;}
        }
        if(!$blocked)return true;
    }
    if(!$members&&!in_array(unitRule($u)['op'],['ship','train'],true))foreach($s['cities'] as $city)if(availableFerry($s,$u,$city['id']))return true;
    return false;
}
function activationView(array $s,int $slot):array {
    $ready=[];$paused=[];$waiting=[];
    if($s['phase']!=='orders'||victoryPaused($s,$slot))return ['queue'=>[],'paused'=>[],'waiting'=>[]];
    foreach($s['units'] as $u)if($u['owner']===$slot){
        if(($u['pausedTurn']??0)===$s['turn'])$paused[]=$u['id'];
        if(!activationReady($s,$u))continue;
        $order=($u['deferredTurn']??0)===$s['turn']?($u['deferredOrder']??0):0;
        $ready[]=['id'=>$u['id'],'order'=>$order];if($order)$waiting[]=$u['id'];
    }
    usort($ready,fn($a,$b)=>[$a['order'],$a['id']]<=>[$b['order'],$b['id']]);
    return ['queue'=>array_column($ready,'id'),'paused'=>$paused,'waiting'=>$waiting];
}
function activationCommand(array &$s,int $slot,string $action,int $id):void {
    $k=findUnit($s,$slot,$id);$u=$s['units'][$k];
    if($action==='wait'&&$u['mp']<=0)throw new RuntimeException('Keine Restbewegung vorhanden.');
    $members=isset($u['group'])?array_column(array_filter($s['units'],fn($v)=>$v['owner']===$slot&&($v['group']??null)===$u['group']),'id'):[$id];
    $order=0;if($action==='wait'){foreach($s['units'] as $v)if($v['owner']===$slot&&($v['deferredTurn']??0)===$s['turn'])$order=max($order,$v['deferredOrder']??0);
    if($order+count($members)>1000000000)throw new RuntimeException('Zu viele Zurückstellungen in dieser Runde.');}
    foreach($s['units'] as &$v)if(in_array($v['id'],$members,true)){
        if($action==='pauseUnit')$v['pausedTurn']=$s['turn'];
        else{$v['pausedTurn']=0;$v['deferredTurn']=$s['turn'];$v['deferredOrder']=++$order;}
    }unset($v);
}
function validateActivationState(array $s):void {
    foreach($s['units']??[] as $u){
        if(array_key_exists('standby',$u)&&!is_bool($u['standby']))throw new RuntimeException('Bereitschaftsstatus ungültig.');
        if(($u['standby']??false)&&(($u['job']??null)||($u['route']??[])||($u['workList']??[])||($u['observation']??null)||isset($u['transit'])||isset($u['diplomacyOffer'])))throw new RuntimeException('Bereitschaft und laufender Auftrag widersprechen sich.');
        foreach(['pausedTurn','deferredTurn'] as $key)if(!is_int($u[$key]??0)||($u[$key]??0)<0||($u[$key]??0)>($s['turn']??0))throw new RuntimeException('Einheitenaktivierung ungültig.');
        if(!is_int($u['deferredOrder']??0)||($u['deferredOrder']??0)<0||($u['deferredOrder']??0)>1000000000)throw new RuntimeException('Wartereihenfolge ungültig.');
        if((($u['deferredTurn']??0)>0)!==(($u['deferredOrder']??0)>0))throw new RuntimeException('Wartereihenfolge unvollständig.');
    }
}
