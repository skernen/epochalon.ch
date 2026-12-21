<?php
declare(strict_types=1);
require_once __DIR__.'/formations.php';
function groupCapacity(array $s,int $slot):int{foreach($s['cities'] as $c)if($c['owner']===$slot&&cityBonus($c,'groupOrders'))return 8;return 4;}
function groupIndex(array $s,int $slot,int $id):int{foreach($s['groups'] as $i=>$g)if($g['id']===$id&&$g['owner']===$slot)return $i;throw new RuntimeException('Eigener Kampfverband nicht verfügbar.');}
function groupMembers(array $s,int $slot,array $ids,bool $allowGrouped=false,?int $reference=null): array {
    if($allowGrouped&&$ids){$u=$s['units'][findUnit($s,$slot,$ids[0])];if(isset($u['group'])){$g=$s['groups'][groupIndex($s,$slot,$u['group'])];if(isset($g['formation']))return formationMembers($s,$g,$reference);}}
    $capacity=$allowGrouped?8:groupCapacity($s,$slot);if(count($ids)<2||count($ids)>$capacity||count(array_unique($ids))!==count($ids))throw new RuntimeException('Kampfverband benötigt 2 bis '.$capacity.' verschiedene Einheiten.');
    $members=[];foreach($ids as $id){if(!is_int($id))throw new RuntimeException('Ungültige Gruppenmitglieder.');$u=$s['units'][findUnit($s,$slot,$id)];if($u['aboard']||isset($u['transit'])||isset($u['diplomacyOffer'])||(!$allowGrouped&&isset($u['group']))||in_array(unitRule($u)['op'],['ship','train','airScout'],true))throw new RuntimeException('Nur freie eigene Landeinheiten können eine Gruppe bilden.');
        if($members&&($u['x']!==$members[0]['x']||$u['y']!==$members[0]['y']))throw new RuntimeException('Gruppenmitglieder müssen auf demselben Feld stehen.');$members[]=$u;
    }return $members;
}
function groupMoveCost(array $s,array $members,int $fromX,int $fromY,int $x,int $y): ?int {
    if(isset($members[0]['_fx']))return formationCost($s,$members,$fromX,$fromY,$x,$y);
    $cost=0;foreach($members as $u){$u['x']=$fromX;$u['y']=$fromY;$value=moveCost($s,$u,$x,$y);if($value===null)return null;$cost=max($cost,$value);}return $cost;
}
function dissolveGroup(array &$s,int $slot,int $id): void {
    $found=false;foreach($s['groups'] as $g)if($g['id']===$id&&$g['owner']===$slot)$found=true;if(!$found)throw new RuntimeException('Eigene Gruppe nicht verfügbar.');
    foreach($s['units'] as &$u)if(($u['group']??null)===$id)unset($u['group']);unset($u);$s['groups']=array_values(array_filter($s['groups'],fn($g)=>$g['id']!==$id));
}
function cleanGroups(array &$s): void {
    $ids=array_column($s['units'],'id');foreach($s['groups']??[] as $g){$remaining=array_values(array_intersect($g['units'],$ids));if(count($remaining)<2){dissolveGroup($s,$g['owner'],$g['id']);continue;}foreach($s['groups'] as &$current)if($current['id']===$g['id']){$current['units']=$remaining;if(isset($current['formation'])){$current['formation']=array_intersect_key($current['formation'],array_flip($remaining));if($remaining!==$g['units']){$current['route']=[];$lead=$s['units'][findUnit($s,$g['owner'],$remaining[0])];$current['x']=$lead['x'];$current['y']=$lead['y'];$current['reason']='Verluste im Kampfverband. Aufstellung prüfen.';}}}unset($current);}
}
function createGroup(array &$s,int $slot,array $ids,bool $formation=false):int{
    if($formation)return createFormation($s,$slot,$ids);
    $members=groupMembers($s,$slot,$ids);if(count($s['groups'])>=64)throw new RuntimeException('Zu viele Gruppen.');$id=$s['nextGroupId']++;$s['groups'][]=['id'=>$id,'owner'=>$slot,'units'=>array_column($members,'id'),'route'=>[],'x'=>$members[0]['x'],'y'=>$members[0]['y'],'arrivalTurn'=>$s['turn'],'reason'=>null];
    $shared=min(array_column($members,'mp'));foreach($s['units'] as &$u)if(in_array($u['id'],$ids,true)){$u['standby']=false;$u['group']=$id;$u['route']=[];$u['job']=null;$u['workList']=[];$u['workListReason']=null;$u['pausedTurn']=0;$u['deferredTurn']=0;$u['deferredOrder']=0;$u['mp']=$shared;}unset($u);return $id;
}
function orderGroup(array &$s,int $slot,array $p): void {
    $id=isset($p['group'])?(int)$p['group']:createGroup($s,$slot,$p['units']??[]);$index=groupIndex($s,$slot,$id);$members=groupMembers($s,$slot,$s['groups'][$index]['units'],true);$x=(int)($p['x']??-1);$y=(int)($p['y']??-1);if(isset($s['groups'][$index]['formation'])&&isset($p['reference'])){$ref=$s['units'][findUnit($s,$slot,(int)$p['reference'])];if(!in_array($ref['id'],$s['groups'][$index]['units'],true))throw new RuntimeException('Falsches Verbandsmitglied.');$x=worldX($s,$x+worldDeltaX($s,$ref['x'],$members[0]['x']));$y+=$members[0]['y']-$ref['y'];}$route=routeTo($s,$members[0],$x,$y,$members);
    $s['groups'][$index]=array_replace($s['groups'][$index],['route'=>$route['path'],'x'=>$x,'y'=>$y,'arrivalTurn'=>$route['arrivalTurn'],'reason'=>null]);runGroup($s,$id);
}
function stepGroup(array &$s,int $slot,int $id,int $x,int $y):bool{
    $index=groupIndex($s,$slot,$id);if(isset($s['groups'][$index]['formation']))return stepFormation($s,$slot,$id,$x,$y);$members=groupMembers($s,$slot,$s['groups'][$index]['units'],true);$mp=min(array_column($members,'mp'));$cost=groupMoveCost($s,$members,$members[0]['x'],$members[0]['y'],$x,$y);if($cost===null)throw new RuntimeException('Weg ist für ein Gruppenmitglied gesperrt.');if($cost>$mp)return false;
    foreach(array_merge($s['units'],$s['cities']) as $enemy)if(!($enemy['aboard']??null)&&!isset($enemy['transit'])&&$enemy['owner']!==$slot&&$enemy['x']===$x&&$enemy['y']===$y)throw new RuntimeException('Für einen Angriff den gestapelten Verband zuerst auflösen.');
    foreach($members as $u){if(!stepUnit($s,$slot,$u['id'],$x,$y))throw new RuntimeException('Gruppenbewegung unterbrochen.');$k=findUnit($s,$slot,$u['id']);$s['units'][$k]['mp']=$mp-$cost;}return true;
}
function moveGroup(array &$s,int $slot,int $id,int $x,int $y):void{
    if(!stepGroup($s,$slot,$id,$x,$y))throw new RuntimeException('Bewegung verbraucht. Nächste Runde abwarten.');$exists=false;foreach($s['groups'] as $g)if($g['id']===$id)$exists=true;if(!$exists)return;$index=groupIndex($s,$slot,$id);$s['groups'][$index]=array_replace($s['groups'][$index],['route'=>[],'x'=>$x,'y'=>$y,'arrivalTurn'=>$s['turn'],'reason'=>$s['groups'][$index]['reason']]);
}
function runGroup(array &$s,int $id): void {
    $index=null;foreach($s['groups'] as $i=>$g)if($g['id']===$id)$index=$i;if($index===null)return;$g=$s['groups'][$index];if(!$g['route'])return;
    try{
        $members=groupMembers($s,$g['owner'],$g['units'],true);$route=routeTo($s,$members[0],$g['x'],$g['y'],$members);$s['groups'][$index]['route']=$route['path'];$s['groups'][$index]['arrivalTurn']=$route['arrivalTurn'];
        foreach($route['path'] as $next){$tile=$s['tiles'][$next];$members=groupMembers($s,$g['owner'],$g['units'],true);$mp=min(array_column($members,'mp'));$cost=groupMoveCost($s,$members,$members[0]['x'],$members[0]['y'],$tile['x'],$tile['y']);if($cost===null)throw new RuntimeException('Weg ist für ein Gruppenmitglied gesperrt.');if($cost>$mp)return;
            if(isset($g['formation']))foreach($members as $member)if(formationHostiles($s,$g['owner'],worldX($s,$tile['x']+$member['_fx']),$tile['y']+$member['_fy']))throw new RuntimeException('Wegauftrag vor fremder Einheit angehalten. Angriff ausdrücklich mit einem Richtungsschritt befehlen.');
            stepGroup($s,$g['owner'],$id,$tile['x'],$tile['y']);
            $exists=false;foreach($s['groups'] as $j=>$current)if($current['id']===$id){$index=$j;$exists=true;}if(!$exists)return;if($s['groups'][$index]['reason']){$s['groups'][$index]['route']=[];if(!$g['owner'])$s['report'][]=$s['groups'][$index]['reason'];return;}array_shift($s['groups'][$index]['route']);
        }
    }catch(RuntimeException $e){$s['groups'][$index]['route']=[];$s['groups'][$index]['reason']=$e->getMessage();if(!$g['owner'])$s['report'][]='Verbandsauftrag pausiert: '.$e->getMessage();}
}
