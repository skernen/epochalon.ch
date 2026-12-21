<?php
declare(strict_types=1);
// Nur sichtbare Nachbarziele, keine fremden Bauaufträge oder verdeckten Verteidiger übertragen.
function combatTargetIndex(array $s,int $slot):array{
    $index=[];
    foreach($s['cities'] as $c){$key=$c['y']*$s['w']+$c['x'];if($c['owner']===$slot||!isset($s['civs'][$slot]['visible'][$key]))continue;$index[$key]=['city'=>$c['name'],'owners'=>[$c['owner']=>true],'defenders'=>0];}
    foreach($s['units'] as $enemy){$key=$enemy['y']*$s['w']+$enemy['x'];if($enemy['owner']===$slot||$enemy['aboard']||isset($enemy['transit'])||!isset($s['civs'][$slot]['visible'][$key]))continue;$index[$key]??=['city'=>null,'owners'=>[],'defenders'=>0];$index[$key]['owners'][$enemy['owner']]=true;$index[$key]['defenders']++;}
    return $index;
}
function combatTargets(array $s,int $slot,array $u,?array $index=null):array{
    if(unitRule($u)['attack']<=0)return [];$targets=[];$index??=combatTargetIndex($s,$slot);$formation=null;
    if(isset($u['group']))foreach($s['groups']??[] as $g)if($g['id']===$u['group']&&$g['owner']===$slot&&isset($g['formation']))$formation=$g;
    foreach(neighbourKeys($s,$u['x'],$u['y']) as $key){
        if(!isset($index[$key]))continue;$tile=$s['tiles'][$key];$site=$index[$key];$city=$site['city'];$owners=$site['owners'];$defenders=$site['defenders'];$reason=null;
        if($s['phase']!=='orders')$reason='Angriff nach Abschluss der laufenden Runde wählen.';
        elseif($u['aboard']||isset($u['transit']))$reason='Einheit zuerst an Land bringen beziehungsweise aussteigen lassen.';
        elseif(isset($u['group'])&&!$formation)$reason='Einheit zuerst aus der Gruppe lösen.';
        elseif(isset($u['diplomacyOffer']))$reason='Offenes Gesandtenangebot zuerst beenden.';
        foreach(array_keys($owners) as $owner)if(worldCommunityPeace($s,$slot,$owner)||hasEmbassy($s,$slot,$owner)||conferencePeace($s,$slot,$owner))$reason='Friedensschutz verhindert den Angriff.';
        $members=$formation?formationMembers($s,$formation,$u['id']):null;$cost=$members?groupMoveCost($s,$members,$u['x'],$u['y'],$tile['x'],$tile['y']):moveCost($s,$u,$tile['x'],$tile['y']);if($reason===null&&$cost===null)$reason=$members?'Die besetzten Verbandsfelder sind dort nicht gemeinsam begehbar.':'Zielfeld ist für diese Einheit nicht erreichbar.';
        if($reason===null&&$cost>($members?min(array_column($members,'mp')):$u['mp']))$reason='Nicht genügend Bewegungspunkte; nächste Runde abwarten.';
        if($members&&$reason===null)foreach($members as $member){$x=worldX($s,$tile['x']+$member['_fx']);$y=$tile['y']+$member['_fy'];if(!isset($s['civs'][$slot]['visible'][$y*$s['w']+$x]))continue;foreach(formationHostiles($s,$slot,$x,$y) as $enemy){if(unitRule($member)['attack']<=0)$reason='Eine zivile Verbandsposition kann dieses Feld nicht angreifen.';if(worldCommunityPeace($s,$slot,$enemy['owner'])||hasEmbassy($s,$slot,$enemy['owner'])||conferencePeace($s,$slot,$enemy['owner']))$reason='Friedensschutz verhindert den Angriff.';}}
        $targets[]=['x'=>$tile['x'],'y'=>$tile['y'],'kind'=>$city!==null?'city':'unit','name'=>$city??'Fremde Einheit','label'=>$city!==null?($defenders?'Stadt angreifen':'Stadt erobern'):'Einheit angreifen','canAttack'=>$reason===null,'reason'=>$reason];
    }return $targets;
}
