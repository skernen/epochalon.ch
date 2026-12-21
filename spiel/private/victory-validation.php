<?php
declare(strict_types=1);
function validateVictoryTypes(array $enabled):void {
    foreach($enabled as $type)if(!is_string($type))throw new RuntimeException('Ungültige Siegwege.');
    if(!array_is_list($enabled)||count(array_unique($enabled))!==count($enabled)||array_diff($enabled,array_keys(victoryTypes())))throw new RuntimeException('Ungültige Siegwege.');
}
function validateVictoryState(array $s):void {
    if(!isset($s['victory'])){if(($s['ruleVersion']??0)<9)return;throw new RuntimeException('Siegzustand fehlt.');}$v=$s['victory'];
    if(!is_array($v)||!is_array($v['enabled']??null))throw new RuntimeException('Siegwege ungültig.');validateVictoryTypes($v['enabled']);
    if(($s['ruleVersion']??0)>=10&&$v['enabled']!==array_keys(victoryTypes()))throw new RuntimeException('Alle Siegwege müssen aktiv sein.');
    foreach(array_keys(victoryDefaults()) as $key)if(!array_key_exists($key,$v))throw new RuntimeException('Siegzustand unvollständig.');
    $slotOk=fn($slot)=>is_int($slot)&&isset($s['civs'][$slot]);$result=$v['result']??null;
    if($result!==null&&(!is_array($result)||!$slotOk($result['winner']??null)||!in_array($result['type']??null,$v['enabled'],true)||!is_int($result['turn']??null)||$result['turn']<1||$result['turn']>=$s['turn']))throw new RuntimeException('Siegergebnis ungültig.');
    if(!is_array($v['continued']??null)||!array_is_list($v['continued'])||count(array_unique($v['continued']))!==count($v['continued'])||(!$result&&$v['continued']))throw new RuntimeException('Fortsetzung nach Sieg ungültig.');
    foreach($v['continued'] as $slot)if(!$slotOk($slot)||$s['civs'][$slot]['kind']!=='human')throw new RuntimeException('Fortsetzender Spieler ungültig.');
    if(!is_int($v['settledTurn']??null)||$v['settledTurn']<0||$v['settledTurn']>=$s['turn']||!is_int($v['nextProposal']??null)||$v['nextProposal']<1)throw new RuntimeException('Siegprüfpunkt ungültig.');
    if(!is_array($v['projects']??null)||count($v['projects'])>count($s['civs']))throw new RuntimeException('Raumstationsprojekte ungültig.');
    foreach($v['projects'] as $slot=>$p){
        if(!$slotOk($slot)||!in_array('science',$v['enabled'],true)||!is_array($p)||!is_int($p['city']??null)||!diplomaticCity($s,$p['city'])||!is_int($p['stage']??null)||$p['stage']<0||$p['stage']>4||!is_int($p['progress']??null)||$p['progress']<0||$p['progress']>1000000000||!is_int($p['fraction']??null)||$p['fraction']<0||$p['fraction']>9999||!is_bool($p['active']??null)||!is_int($p['lastTurn']??null)||$p['lastTurn']<0||$p['lastTurn']>$s['turn']||(($p['reason']??null)!==null&&(!is_string($p['reason'])||strlen($p['reason'])>500))||!researchComplete($s['civs'][$slot]))throw new RuntimeException('Raumstationsfortschritt ungültig.');
        if($p['stage']===4&&($p['active']||$p['progress']||$p['fraction']))throw new RuntimeException('Abgeschlossene Raumstation ungültig.');
        $city=diplomaticCity($s,$p['city']);if($p['active']&&$city['owner']===$slot&&($city['queue']||$city['pendingBuilds']))throw new RuntimeException('Projekt und Bauauftrag dürfen Produktion nicht doppelt nutzen.');
    }
    if(!is_array($v['trust']??null)||count($v['trust'])>28||!is_array($v['cooldown']??null))throw new RuntimeException('Diplomatievertrauen ungültig.');
    foreach($v['trust'] as $key=>$value){if(!preg_match('/^([0-7]):([0-7])$/D',(string)$key,$m)||!$slotOk((int)$m[1])||!$slotOk((int)$m[2])||$m[1]>=$m[2]||!is_int($value)||$value<0||$value>10)throw new RuntimeException('Botschaftsdauer ungültig.');}
    foreach($v['cooldown'] as $slot=>$until)if(!$slotOk($slot)||!is_int($until)||$until<0||$until>$s['turn']+20)throw new RuntimeException('Abstimmungsfrist ungültig.');
    $membersOk=function($members,$leader)use($slotOk){if(!is_array($members)||!array_is_list($members)||count($members)<2||count(array_unique($members))!==count($members)||!in_array($leader,$members,true))return false;$sorted=$members;sort($sorted);if($sorted!==$members)return false;foreach($members as $slot)if(!$slotOk($slot))return false;return true;};
    $p=$v['proposal']??null;if($p!==null){
        if(!in_array('diplomacy',$v['enabled'],true)||!is_array($p)||!$slotOk($p['leader']??null)||!$membersOk($p['members']??null,$p['leader'])||!is_int($p['id']??null)||$p['id']<1||$p['id']>=$v['nextProposal']||!is_int($p['expires']??null)||$p['expires']<1||$p['expires']>$s['turn']+10||!in_array($p['status']??null,['pending','ratified','rejected','expired','cancelled'],true)||!is_array($p['ballots']??null)||($p['ballots'][$p['leader']]??null)!==true)throw new RuntimeException('Weltabstimmung ungültig.');
        foreach($p['ballots'] as $slot=>$vote)if(!$slotOk($slot)||!in_array($slot,$p['members'],true)||!is_bool($vote))throw new RuntimeException('Stimme ungültig.');
        if($p['status']==='ratified'&&(count($p['ballots'])!==count($p['members'])||in_array(false,$p['ballots'],true)))throw new RuntimeException('Weltgemeinschaft ohne Einstimmigkeit.');
        if($p['status']==='pending'&&(count($p['ballots'])===count($p['members'])||in_array(false,$p['ballots'],true)))throw new RuntimeException('Offene Weltabstimmung widersprüchlich.');
        if($p['status']==='rejected'&&!in_array(false,$p['ballots'],true))throw new RuntimeException('Abgelehnte Weltabstimmung ohne Gegenstimme.');
    }
    $c=$v['community']??null;if($c!==null&&(!in_array('diplomacy',$v['enabled'],true)||!is_array($c)||!$slotOk($c['leader']??null)||!$membersOk($c['members']??null,$c['leader'])||!is_int($c['turn']??null)||$c['turn']<1||$c['turn']>$s['turn']))throw new RuntimeException('Dauerhafte Weltgemeinschaft ungültig.');
}
