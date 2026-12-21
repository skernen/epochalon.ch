<?php
declare(strict_types=1);
function formationCapacity(array $s,int $slot):int{return groupCapacity($s,$slot)>4?9:4;}
function formationHostiles(array $s,int $slot,int $x,int $y):array {
    return array_values(array_filter(array_merge($s['units'],$s['cities']),fn($p)=>$p['owner']!==$slot&&$p['x']===$x&&$p['y']===$y&&!($p['aboard']??null)&&!isset($p['transit'])));
}
function createFormation(array &$s,int $slot,array $ids):int {
    if(count($ids)<2||count($ids)>formationCapacity($s,$slot)||count(array_unique($ids))!==count($ids))throw new RuntimeException('Zwei bis '.formationCapacity($s,$slot).' verschiedene Einheiten auswählen.');
    $members=[];foreach($ids as $id){if(!is_int($id))throw new RuntimeException('Ungültige Mitglieder.');$u=$s['units'][findUnit($s,$slot,$id)];if($u['aboard']||isset($u['group'])||isset($u['transit'])||isset($u['diplomacyOffer'])||in_array(unitRule($u)['op'],['ship','train','airScout'],true))throw new RuntimeException('Nur freie eigene Landeinheiten können einen Kampfverband bilden.');$members[]=$u;}
    $anchor=$members[0];if($anchor['y']<1||$anchor['y']>=$s['h']-1||!($s['wrapX']??false)&&($anchor['x']<1||$anchor['x']>=$s['w']-1))throw new RuntimeException('Die 3×3-Aufstellung braucht Platz innerhalb der Welt.');
    $slots=[[0,0],[0,-1],[1,0],[0,1],[-1,0],[1,-1],[1,1],[-1,1],[-1,-1]];$choices=[];
    foreach($members as $i=>$u){if(worldDistance($s,$u,$anchor)>1)throw new RuntimeException('Alle Mitglieder müssen im 3×3-Bereich um die erste Einheit stehen.');$choices[$i]=[];
        foreach($slots as $j=>[$dx,$dy]){if($i===0&&$j!==0)continue;$x=worldX($s,$anchor['x']+$dx);$y=$anchor['y']+$dy;$key=worldIndex($s,$x,$y);if($key===null||!isset($s['civs'][$slot]['visible'][$key])||!landPassable($s['tiles'][$key])||formationHostiles($s,$slot,$x,$y))continue;
            $cost=$u['x']===$x&&$u['y']===$y?0:moveCost($s,$u,$x,$y);if($cost!==null&&$cost<=min(array_column($members,'mp')))$choices[$i][]=[$j,$cost];
        }usort($choices[$i],fn($a,$b)=>[$a[1],$a[0]]<=>[$b[1],$b[0]]);
    }
    $search=function(int $i,array $used,array $placed)use(&$search,$members,$choices):?array{if($i===count($members))return $placed;foreach($choices[$i] as [$cell,$cost])if(!isset($used[$cell])){$result=$search($i+1,$used+[$cell=>true],$placed+[$i=>[$cell,$cost]]);if($result!==null)return $result;}return null;};
    $placed=$search(0,[],[]);if($placed===null)throw new RuntimeException('Keine erreichbare freie 3×3-Aufstellung. Gelände, Feinde und Restbewegung prüfen.');
    if(count($s['groups'])>=64)throw new RuntimeException('Zu viele Kampfverbände.');$id=$s['nextGroupId']++;$formation=[];$cost=max(array_column($placed,1));$mp=min(array_column($members,'mp'))-$cost;
    foreach($members as $i=>$u){[$dx,$dy]=$slots[$placed[$i][0]];$formation[$u['id']]=['dx'=>$dx,'dy'=>$dy];$k=findUnit($s,$slot,$u['id']);$s['units'][$k]=array_replace($u,['x'=>worldX($s,$anchor['x']+$dx),'y'=>$anchor['y']+$dy,'mp'=>$mp,'group'=>$id,'standby'=>false,'pausedTurn'=>0,'deferredTurn'=>0,'deferredOrder'=>0,'route'=>[],'job'=>null,'workList'=>[],'workListReason'=>null]);unset($s['units'][$k]['observation']);if($placed[$i][1])$s['units'][$k]['lastActionTurn']=$s['turn'];}
    $s['groups'][]=['id'=>$id,'owner'=>$slot,'units'=>$ids,'formation'=>$formation,'anchorX'=>$anchor['x'],'anchorY'=>$anchor['y'],'route'=>[],'x'=>$anchor['x'],'y'=>$anchor['y'],'arrivalTurn'=>$s['turn'],'reason'=>null];return $id;
}
function formationMembers(array $s,array $g,?int $reference=null):array {
    $ids=$g['units'];if($reference!==null){if(!in_array($reference,$ids,true))throw new RuntimeException('Einheit gehört nicht zum Kampfverband.');$ids=array_values(array_unique([$reference,...$ids]));}
    $first=$g['formation'][$ids[0]];$members=[];
    foreach($ids as $id){$u=$s['units'][findUnit($s,$g['owner'],$id)];$offset=$g['formation'][$id]??null;if(!$offset||$u['x']!==worldX($s,$g['anchorX']+$offset['dx'])||$u['y']!==$g['anchorY']+$offset['dy']||($u['group']??null)!==$g['id'])throw new RuntimeException('Aufstellung des Kampfverbands stimmt nicht.');$u['_fx']=$offset['dx']-$first['dx'];$u['_fy']=$offset['dy']-$first['dy'];$u['_ax']=-$first['dx'];$u['_ay']=-$first['dy'];$members[]=$u;}
    return $members;
}
function formationCost(array $s,array $members,int $fromX,int $fromY,int $x,int $y):?int {
    $anchorX=worldX($s,$x+$members[0]['_ax']);$anchorY=$y+$members[0]['_ay'];if($anchorY<1||$anchorY>=$s['h']-1||!($s['wrapX']??false)&&($anchorX<1||$anchorX>=$s['w']-1))return null;$cost=0;
    foreach($members as $u){$u['x']=worldX($s,$fromX+$u['_fx']);$u['y']=$fromY+$u['_fy'];$tx=worldX($s,$x+$u['_fx']);$ty=$y+$u['_fy'];$key=worldIndex($s,$tx,$ty);if($key===null||($s['_routeKnowledge']??false)&&!isset($s['civs'][$u['owner']]['seen'][$key]))return null;$value=moveCost($s,$u,$tx,$ty);if($value===null)return null;$cost=max($cost,$value);}return $cost;
}
function stepFormation(array &$s,int $slot,int $id,int $x,int $y):bool {
    $index=groupIndex($s,$slot,$id);$g=$s['groups'][$index];$members=formationMembers($s,$g);$mp=min(array_column($members,'mp'));$cost=formationCost($s,$members,$members[0]['x'],$members[0]['y'],$x,$y);if($cost===null)throw new RuntimeException('Die besetzten Felder der 3×3-Formation sind dort nicht gemeinsam begehbar.');if($cost>$mp)return false;
    $targets=[];foreach($members as $u){$tx=worldX($s,$x+$u['_fx']);$ty=$y+$u['_fy'];$hostiles=formationHostiles($s,$slot,$tx,$ty);foreach($hostiles as $enemy){if(worldCommunityPeace($s,$slot,$enemy['owner'])||hasEmbassy($s,$slot,$enemy['owner'])||conferencePeace($s,$slot,$enemy['owner']))throw new RuntimeException('Friedensschutz verhindert die Verbandsbewegung.');if(unitRule($u)['attack']<=0)throw new RuntimeException('Eine zivile Position des Verbands kann dieses Feld nicht angreifen.');}$targets[$u['id']]=[$tx,$ty,!!$hostiles];}
    $lost=false;$blocked=false;
    foreach($members as $u){[$tx,$ty,$attack]=$targets[$u['id']];if(!$attack)continue;stepUnit($s,$slot,$u['id'],$tx,$ty,false);$k=null;foreach($s['units'] as $j=>$v)if($v['id']===$u['id'])$k=$j;if($k===null){$lost=true;continue;}$s['units'][$k]['x']=$u['x'];$s['units'][$k]['y']=$u['y'];if(array_filter(formationHostiles($s,$slot,$tx,$ty),fn($p)=>isset($p['type'])))$blocked=true;}
    $advance=!$lost&&!$blocked;
    foreach($s['units'] as &$u)if(isset($targets[$u['id']])){if($advance){[$u['x'],$u['y']]=$targets[$u['id']];}$u['mp']=$mp-$cost;$u['lastActionTurn']=$s['turn'];}unset($u);
    foreach($s['groups'] as &$current)if($current['id']===$id){if($advance){$current['anchorX']=worldX($s,$x+$members[0]['_ax']);$current['anchorY']=$y+$members[0]['_ay'];}$current['reason']=$advance?null:'Angriff ausgeführt. Überlebende halten ihre Position; für den nächsten Vorstoss erneut befehlen.';}unset($current);
    // Unverteidigte Orte erst beim tatsächlichen Einrücken übernehmen.
    if($advance)foreach($members as $u){[$tx,$ty]=$targets[$u['id']];foreach($s['cities'] as &$c)if($c['owner']!==$slot&&$c['x']===$tx&&$c['y']===$ty){$c['owner']=$slot;$c['queue']=null;$c['pendingBuilds']=[];$c['progress']=0;$c['progressFraction']=0;$c['queueReason']=null;$s['tiles'][$ty*$s['w']+$tx]['owner']=$slot;if($slot===0)$s['report'][]='Ort übernommen: '.$c['name'];}unset($c);}
    return true;
}
function validateFormation(array $s,array $g):void {
    if(!is_array($g['formation'])||array_diff(array_keys($g['formation']),$g['units'])||array_diff($g['units'],array_keys($g['formation']))||!is_int($g['anchorX']??null)||!is_int($g['anchorY']??null)||!worldPositionValid($s,$g['anchorX'],$g['anchorY']))throw new RuntimeException('Verbandsaufstellung ungültig.');
    if($g['anchorY']<1||$g['anchorY']>=$s['h']-1||!($s['wrapX']??false)&&($g['anchorX']<1||$g['anchorX']>=$s['w']-1))throw new RuntimeException('Verbandsaufstellung überschreitet die Welt.');
    $occupied=[];foreach($g['formation'] as $offset){if(!is_array($offset)||!is_int($offset['dx']??null)||!is_int($offset['dy']??null)||abs($offset['dx'])>1||abs($offset['dy'])>1)throw new RuntimeException('Verbandsposition ungültig.');$key=$offset['dx'].':'.$offset['dy'];if(isset($occupied[$key]))throw new RuntimeException('Doppelte Verbandsposition.');$occupied[$key]=true;}
    foreach(formationMembers($s,$g) as $u)if(in_array(unitRule($u)['op'],['ship','train','airScout'],true))throw new RuntimeException('Ungültige Einheit im Kampfverband.');
}
