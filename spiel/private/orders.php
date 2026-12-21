<?php
declare(strict_types=1);
require_once __DIR__.'/paths.php';require_once __DIR__.'/ferries.php';
require_once __DIR__.'/diplomacy.php';
require_once __DIR__.'/groups.php';
require_once __DIR__.'/trade-arrivals.php';
require_once __DIR__.'/ai.php';
function disbandUnit(array &$s,int $slot,array $p): void {
    if(($p['confirmed']??false)!==true||!is_int($p['unit']??null))throw new RuntimeException('Auflösen der Einheit zuerst bestätigen.');
    $k=findUnit($s,$slot,$p['unit']);$u=$s['units'][$k];
    if(isset($u['transit']))throw new RuntimeException('Fährüberfahrt zuerst abschliessen.');
    foreach($s['units'] as $passenger)if(($passenger['aboard']??null)===$u['id'])throw new RuntimeException('Transporter zuerst vollständig entladen.');
    foreach($s['diplomacy']['offers'] as $i=>$offer)if($offer['status']==='pending'&&$offer['kind']==='embassy'&&$offer['unit']===$u['id']&&$offer['from']===$slot)closeDiplomaticOffer($s,$i,'withdrawn');
    // Freiwilliges Auflösen ist kein versicherter Verlust und gibt keine Erstattung.
    array_splice($s['units'],$k,1);cleanGroups($s);
}
function command(array $s,int $slot,string $action,array $p): array {
    hydrate($s);if(isset($p['x'])&&is_int($p['x']))$p['x']=worldX($s,$p['x']);if($s['phase']==='ai'&&!($s['internalTurn']??false)&&$action!=='continueTurn')throw new RuntimeException('Gespeicherte Runde zuerst fortsetzen.');if(!$slot&&!($s['internalTurn']??false)&&$action!=='continueTurn')$s['report']=[];
    if(victoryPaused($s,$slot)&&$action!=='continueGame')throw new RuntimeException('Die Partie hat ein Ergebnis. Bitte freiwillig weiterspielen oder archivieren.');
    if(in_array($action,['beginTurn','continueTurn'],true))return stagedTurn($s,$slot,$action);
    if(isset($p['unit'])){$guard=$s['units'][findUnit($s,$slot,(int)$p['unit'])];if(isset($guard['group'])&&!in_array($action,['cancel','wait','pauseUnit','standbyUnit','wakeUnit','deployGroup','disband','move','route'],true))throw new RuntimeException('Gruppe zuerst auflösen.');if($guard['aboard']&&!in_array($action,['disembark','alightTrain','wait','pauseUnit','standbyUnit','wakeUnit','cancel','disband'],true))throw new RuntimeException('Einheit zuerst aussteigen lassen.');if($action==='disembark'&&$guard['aboard']){$carrier=$s['units'][findUnit($s,$slot,$guard['aboard'])];if(unitRule($carrier)['op']!=='ship')throw new RuntimeException('Zugpassagiere können nur am Bahnhof aussteigen.');}}
    if(isset($p['unit'])&&!in_array($action,['standbyUnit','wakeUnit','upgrade','disband'],true)){$wakeIds=standbyMembers($s,$slot,(int)$p['unit']);foreach($s['units'] as $member)if(($member['standby']??false)&&in_array($member['id'],$wakeIds,true)){wakeUnits($s,$wakeIds);break;}}
    if(in_array($action,['groupRoute','cancelGroup'],true)&&isset($p['group'])){foreach($s['groups'] as $g)if($g['owner']===$slot&&$g['id']===$p['group'])wakeUnits($s,$g['units']);}
    if($action==='research'){$reports=$s['report'];$s=legacyCommand($s,$slot,$action,$p);if($slot)$s['report']=$reports;return $s;}
    if($action==='found'){$k=findUnit($s,$slot,(int)($p['unit']??0));$u=$s['units'][$k];if(isWater($s['tiles'][$u['y']*$s['w']+$u['x']])||$u['aboard'])throw new RuntimeException('Hier kann nicht gegründet werden.');$s=legacyCommand($s,$slot,$action,$p);$t=&$s['tiles'][$u['y']*$s['w']+$u['x']];$t['owner']=$slot;$t['road']=true;unset($t);hydrate($s);return $s;}
    if(in_array($action,['wait','pauseUnit'],true))activationCommand($s,$slot,$action,(int)($p['unit']??0));
    elseif(in_array($action,['standbyUnit','wakeUnit'],true))standbyCommand($s,$slot,$action,(int)($p['unit']??0));
    elseif($action==='disband')disbandUnit($s,$slot,$p);
    elseif(in_array($action,['continueGame','startSpaceProject','pauseSpaceProject','proposeWorldCommunity','answerWorldCommunity'],true))victoryCommand($s,$slot,$action,$p);
    elseif(in_array($action,['setWorkList','setObservation','stopObservation','vote'],true))futureCommand($s,$slot,$action,$p);
    elseif($action==='powerPriority')powerPriorityCommand($s,$slot,$p);
    elseif(in_array($action,['airRecon','satelliteRecon'],true))intelligenceCommand($s,$slot,$action,$p);
    elseif($action==='seaTrade')seaTradeCommand($s,$slot,$p);
    elseif(in_array($action,['offerConference','answerConference','leaveConference'],true))conferenceCommand($s,$slot,$action,$p);
    elseif($action==='supplyPulse')supplyDepotPulse($s,$slot,(int)($p['unit']??0));
    elseif($action==='groupRoute')orderGroup($s,$slot,$p);
    elseif($action==='createGroup')createGroup($s,$slot,$p['units']??[],($p['formation']??false)===true);
    elseif($action==='deployGroup'){$group=$s['groups'][groupIndex($s,$slot,(int)($p['group']??0))];if(isset($group['formation']))throw new RuntimeException('Verband ist bereits aufgefächert.');dissolveGroup($s,$slot,$group['id']);createFormation($s,$slot,$group['units']);}
    elseif($action==='cancelGroup')dissolveGroup($s,$slot,(int)($p['group']??0));
    elseif(in_array($action,['offerEmbassy','offerTreaty','answerDiplomacy','withdrawDiplomacy','endEmbassy'],true))diplomaticCommand($s,$slot,$action,$p);
    elseif($action==='budget'){$b=$p['values']??null;if(!is_array($b)||count($b)!==3||array_sum($b)!==100)throw new RuntimeException('Haushalt muss zusammen 100 % ergeben.');foreach($b as $v)if(!is_int($v)||$v<0||$v>100)throw new RuntimeException('Ungültiger Haushaltswert.');$s['civs'][$slot]['budget']=array_values($b);}
    elseif($action==='build'){$k=findCity($s,$slot,(int)($p['city']??0));$type=ruleAlias($p['type']??'');$city=&$s['cities'][$k];if(spaceProjectAt($s,$city['id']))throw new RuntimeException('Zuerst das Raumstationsprojekt pausieren.');if(count($city['pendingBuilds'])+($city['queue']?1:0)>=queueCapacity($city)||!in_array($type,array_column(buildOptions($s,$slot,$city),'id'),true)||((gameRules()[$type]['type']??'')==='B'&&($city['queue']===$type||in_array($type,$city['pendingBuilds'],true))))throw new RuntimeException('Bauauftrag nicht verfügbar oder Warteschlange voll.');if($city['queue']||$city['pendingBuilds']){$city['pendingBuilds'][]=$type;$queued=true;}else{$city['queue']=$type;$city['progress']=0;}unset($city);}
    elseif($action==='cancelQueued'){$k=findCity($s,$slot,(int)($p['city']??0));$index=$p['index']??-1;if(!is_int($index)||!isset($s['cities'][$k]['pendingBuilds'][$index]))throw new RuntimeException('Wartender Auftrag nicht verfügbar.');array_splice($s['cities'][$k]['pendingBuilds'],$index,1);}
    elseif($action==='specialist'){$k=findCity($s,$slot,(int)($p['city']??0));$count=$p['count']??null;if(!is_int($count)||$count<0||$count>min($s['cities'][$k]['population'],specialistSlots($s['cities'][$k])))throw new RuntimeException('Handwerkerstelle nicht verfügbar.');$s['cities'][$k]['specialists']=$count;}
    elseif($action==='cancelBuild'){$k=findCity($s,$slot,(int)($p['city']??0));$s['cities'][$k]['queue']=null;$s['cities'][$k]['progress']=0;}
    elseif(in_array($action,['move','route','work','cancel','wait','upgrade','embark','disembark','trade','remove','settleDoctor','settleScholar','ferry','cross','boardTrain','alightTrain'],true)){
        $k=findUnit($s,$slot,(int)($p['unit']??0));$u=$s['units'][$k];$r=unitRule($u);if(isset($u['group'])&&!in_array($action,['move','route'],true)){if($action!=='cancel')throw new RuntimeException('Einheit ist Teil einer Gruppe. Gruppe zuerst auflösen.');dissolveGroup($s,$slot,$u['group']);}if(isset($u['diplomacyOffer'])){if($action!=='cancel')throw new RuntimeException('Gesandter wartet auf eine Antwort. Angebot zuerst zurückziehen.');diplomaticCommand($s,$slot,'withdrawDiplomacy',['offer'=>$u['diplomacyOffer']]);}$tile=$u['y']*$s['w']+$u['x'];if(isset($u['transit']))throw new RuntimeException('Einheit befindet sich auf einer Fährüberfahrt.');if(in_array($action,['embark','disembark'],true)&&$u['mp']<6)throw new RuntimeException('Ein- oder Ausschiffen benötigt mindestens 1 Bewegungspunkt.');
        if($action==='move'){if(abs((int)($p['dx']??0))>1||abs((int)($p['dy']??0))>1)throw new RuntimeException('Nur benachbarte Bewegung erlaubt.');if(isset($u['group'])){$lead=groupMembers($s,$slot,$s['groups'][groupIndex($s,$slot,$u['group'])]['units'],true)[0];moveGroup($s,$slot,$u['group'],worldX($s,$lead['x']+(int)($p['dx']??0)),$lead['y']+(int)($p['dy']??0));}elseif(!stepUnit($s,$slot,$u['id'],$u['x']+(int)($p['dx']??0),$u['y']+(int)($p['dy']??0)))throw new RuntimeException('Bewegung verbraucht. Nächste Runde abwarten.');foreach($s['units'] as &$moving)if($moving['id']===$u['id']){$moving['route']=[];$moving['job']=null;}unset($moving);}
        if($action==='route'&&isset($u['group']))orderGroup($s,$slot,['group'=>$u['group'],'reference'=>$u['id'],'x'=>(int)($p['x']??-1),'y'=>(int)($p['y']??-1)]);elseif($action==='route'){$route=routeTo($s,$u,(int)($p['x']??-1),(int)($p['y']??-1));$s['units'][$k]['route']=$route['path'];$s['units'][$k]['arrivalTurn']=$route['arrivalTurn'];$s['units'][$k]['job']=null;runRoute($s,$slot,$u['id']);}
        if($action==='work'){$job=in_array($p['job']??'',['clear','survey','repair'],true)?$p['job']:ruleAlias($p['job']??'');$x=(int)($p['x']??$u['x']);$y=(int)($p['y']??$u['y']);$target=worldIndex($s,$x,$y);$allowed=false;foreach(unitActions($s,$slot,$u) as $a)if($a['id']===$job&&($a['x']??$u['x'])===$x&&($a['y']??$u['y'])===$y)$allowed=true;if($u['aboard']||!$allowed||$target===null||($job!=='V3-I1'&&$s['tiles'][$target]['owner']!==null&&$s['tiles'][$target]['owner']!==$slot))throw new RuntimeException('Arbeitsauftrag an diesem Standort nicht verfügbar.');$s['units'][$k]['job']=['type'=>$job,'remaining'=>$job==='V3-I1'?2:($job==='repair'?8:max(1,6-($s['tiles'][$target]['surveyed']?2:0)))];if($target!==$tile)$s['units'][$k]['job']['tile']=$target;$tile=$target;$s['units'][$k]['route']=[];}
        if(in_array($action,['cancel','move','route','work'],true)&&!($p['fromList']??false)){foreach($s['units'] as &$orderedUnit)if($orderedUnit['id']===$u['id']){$orderedUnit['workList']=[];$orderedUnit['workListReason']=null;break;}unset($orderedUnit);}
        if($action==='cancel'){$s['units'][$k]['job']=null;$s['units'][$k]['route']=[];}
        if($action==='boardTrain')boardTrain($s,$slot,$k,(int)($p['train']??0));
        if($action==='alightTrain')alightTrain($s,$slot,$k);
        
        if($action==='settleDoctor'){$home=null;foreach($s['cities'] as $i=>$city)if($city['owner']===$slot&&$city['x']===$u['x']&&$city['y']===$u['y'])$home=$i;if($r['op']!=='doctor'||$u['aboard']||isset($u['transit'])||$home===null||$s['cities'][$home]['residentDoctors']>=1)throw new RuntimeException('Arzt benötigt einen eigenen Ort ohne niedergelassenen Arzt.');$s['cities'][$home]['residentDoctors']++;array_splice($s['units'],$k,1);}
        if($action==='settleScholar'){$home=null;foreach($s['cities'] as $i=>$city)if($city['owner']===$slot&&$city['x']===$u['x']&&$city['y']===$u['y'])$home=$i;if($r['op']!=='scholar'||$u['aboard']||$home===null||$s['cities'][$home]['residentScholars']>=1)throw new RuntimeException('Gelehrter benötigt einen eigenen Ort ohne niedergelassenen Gelehrten.');$s['cities'][$home]['residentScholars']++;array_splice($s['units'],$k,1);}
        if($action==='ferry')orderFerry($s,$slot,$k,(int)($p['target']??0));
        if($action==='cross')beginFerryCrossing($s,$slot,$k,(int)($p['target']??0));
        if($action==='remove'){if($r['op']!=='worker'||$s['tiles'][$tile]['owner']!==$slot)throw new RuntimeException('Nur eigene Anlagen können entfernt werden.');$s['tiles'][$tile]['improvements']=[];$s['tiles'][$tile]['road']=false;$s['tiles'][$tile]['mine']=false;$s['tiles'][$tile]['farm']=false;}
        if($action==='upgrade'){$target=$p['type']??'';$def=gameRules()[$target]??null;if(($def['electricShip']??false)){refreshPower($s);$port=null;foreach($s['cities'] as $c)if($c['owner']===$slot&&worldDistance($s,$c,$u)<=1)$port=$c;if(!$port||!electricSeaUsable($s,$port))throw new RuntimeException('Zwei versorgte Ladehäfen für Aufwertung erforderlich.');}if(($def['electric']??false)&&!canUpgradeElectric($s,$u))throw new RuntimeException('Bestehender Weg und Ziel müssen vollständig elektrifiziert und versorgt sein.');if(!$def||$def['replaces']!==ruleAlias($u['type'])||!in_array($def['researchId'],$s['civs'][$slot]['done'],true))throw new RuntimeException('Aufwertung nicht verfügbar.');
            if($def['requires']??[]){$supplied=false;foreach($s['cities'] as $home)if($home['owner']===$slot&&isset(connectedTiles($s,$home)[$tile])&&buildBlockReason($s,$home,$def)===null)$supplied=true;if(!$supplied)throw new RuntimeException('Aufwertung benötigt eine angeschlossene Rohstoffquelle im eigenen Verkehrsnetz.');}
            $cost=max(0,$def['cost']-$r['cost']);if($s['civs'][$slot]['money']<$cost)throw new RuntimeException('Zu wenig Geld.');$s['civs'][$slot]['money']-=$cost;$s['units'][$k]['type']=$target;$s['units'][$k]['mp']=min($u['mp'],$def['speed']);}
        if($action==='embark'){$ship=null;foreach($s['units'] as $j=>$boat)if($boat['id']===($p['ship']??0)&&$boat['owner']===$slot&&unitRule($boat)['op']==='ship'&&worldDistance($s,$boat,$u)<=1)$ship=$j;if($ship===null||in_array($r['op'],['ship','train','airScout'],true)||$u['aboard'])throw new RuntimeException('Kein eigenes Schiff erreichbar.');$boat=$s['units'][$ship];$loaded=count(array_filter($s['units'],fn($v)=>$v['aboard']===$boat['id']));if($loaded>=unitRule($boat)['capacity'])throw new RuntimeException('Schiff voll.');if(in_array(ruleAlias($boat['type']),['V3-Z1','V4-Z1'],true)&&!canEmbarkFromPier($s,$slot,$u))throw new RuntimeException('Einschiffen benötigt einen Bootssteg am Standort der Landeinheit.');$remaining=canEmbarkFromPier($s,$slot,$u)?$u['mp']-6:0;$s['units'][$k]['aboard']=$boat['id'];$s['units'][$k]['x']=$boat['x'];$s['units'][$k]['y']=$boat['y'];$s['units'][$k]['mp']=$remaining;}
        if($action==='disembark'){$x=worldX($s,(int)($p['x']??-1));$y=(int)($p['y']??-1);$n=worldIndex($s,$x,$y);if(!$u['aboard']||$n===null||isWater($s['tiles'][$n])||worldDistance($s,['x'=>$x,'y'=>$y],$u)>1)throw new RuntimeException('Kein benachbarter Landeplatz.');foreach($s['units'] as $enemy)if($enemy['owner']!==$slot&&$enemy['x']===$x&&$enemy['y']===$y)throw new RuntimeException('Landeplatz durch fremde Einheit besetzt.');foreach($s['cities'] as $landingCity)if($landingCity['owner']!==$slot&&$landingCity['x']===$x&&$landingCity['y']===$y)throw new RuntimeException('Fremder Ort ist kein sicherer Landeplatz.');$remaining=canEmbarkFromPier($s,$slot,['x'=>$x,'y'=>$y])?$u['mp']-6:0;$s['units'][$k]['aboard']=null;$s['units'][$k]['x']=$x;$s['units'][$k]['y']=$y;$s['units'][$k]['mp']=$remaining;}
        if($action==='trade'){if($r['op']!=='trader')throw new RuntimeException('Händler erforderlich.');$a=findCity($s,$slot,(int)($p['from']??0));$b=findCity($s,$slot,(int)($p['to']??0));$from=$s['cities'][$a];$to=$s['cities'][$b];$reason=landTradeReason($s,$slot,$u,$from,$to,($p['arrival']??false)===true);if($reason!==null)throw new RuntimeException($reason);$s['trade'][]=['owner'=>$slot,'from'=>$from['id'],'to'=>$to['id'],'income'=>$r['value'],'sourceType'=>$r['id']];array_splice($s['units'],$k,1);}
    }
    elseif($action==='turn'){advanceTurn($s,$slot);}
    else throw new RuntimeException('Unbekannter Befehl.');
    if($action==='build'&&!($queued??false)){$cityIndex=findCity($s,$slot,(int)$p['city']);$city=&$s['cities'][$cityIndex];$city['progressFraction']=0;$city['remainingTurns']=null;$tile=$city['y']*$s['w']+$city['x'];if(gameRules()[$city['queue']]['type']==='B'&&$s['tiles'][$tile]['surveyed']){$city['progress']=min(gameRules()[$city['queue']]['cost']-1,max(1,$city['production']));$s['tiles'][$tile]['surveyed']=false;}unset($city);}
    if($action==='work'&&($p['job']??'')!=='V3-I1'&&isset(gameRules()[ruleAlias($p['job']??'')])&&$s['tiles'][$tile]['surveyed']){$s['units'][$k]['job']['remaining']=max(1,6-(unitRule($s['units'][$k])['value']??2));$s['tiles'][$tile]['surveyed']=false;}
    refreshPower($s);maintainConferences($s);maintainVictoryDiplomacy($s);$s['version']++;reveal($s);return $s;
}
function advanceTurn(array &$s,int $slot): void {
    if(!$s['civs'][$slot]['active']&&choices($s['civs'][$slot]['done'],true))throw new RuntimeException('Bitte zuerst eine Forschung wählen.');
    maintainDiplomacy($s);maintainConferences($s);if(!($s['skipAi']??false))for($i=1;$i<count($s['civs']);$i++)if($s['civs'][$i]['kind']==='ai')aiOrders($s,$i);
    foreach($s['units'] as &$u){$r=unitRule($u);$u['mp']=unitMovement($s,$u);if(isset($u['transit'])){$u['mp']=0;continue;}
        if($u['job']){
            $tile=$u['job']['tile']??($u['y']*$s['w']+$u['x']);$owner=$s['tiles'][$tile]['owner'];
            if($u['job']['type']==='V3-I1'){
                if(fieldPierAt($s,$s['tiles'][$tile])){$u['job']=null;continue;}
                if(!pierCoast($s,$s['tiles'][$tile])||worldDistance($s,$u,$s['tiles'][$tile])>1){if(!$u['owner'])$s['report'][]='Bootsstegbau pausiert: Kein erreichbares Küstenfeld.';continue;}
            }
            if($u['job']['type']!=='V3-I1'&&$owner!==null&&$owner!==$u['owner']){if(!$u['owner'])$s['report'][]='Arbeitsauftrag pausiert: Standort gehört einer anderen Zivilisation.';continue;}
            if($u['job']['type']==='B9-I1'&&!canExtendShipCanal($s,$s['tiles'][$tile],$u['owner'])){if(!$u['owner'])$s['report'][]='Kanalbau pausiert: Wasseranschluss, freies Flachland oder freie Baustelle fehlen.';continue;}
            $u['lastActionTurn']=$s['turn'];$work=$r['op']==='worker'?$r['value']:2;$jobRule=gameRules()[$u['job']['type']]??[];if(($jobRule['op']??null)==='farm')$work*=($r['farmWorkMultiplier']??1);if(in_array($jobRule['op']??null,['road','bridge','rail'],true))$work*=($r['roadWorkMultiplier']??1);if($u['job']['type']==='repair'&&hasRepairCoordination($s,$u['owner']))$work*=2;$u['job']['remaining']-=$work;
            if($u['job']['remaining']<=0){$job=$u['job']['type'];$t=&$s['tiles'][$tile];
                if($job==='repair'){$t['damaged']=false;$t['flood']=false;unset($t['damageCause'],$t['damageTurn']);}elseif($job==='clear')$t['vegetation']=null;elseif($job==='survey')$t['surveyed']=true;
                elseif($job==='V5-I1'){
                    $line=['owner'=>$u['owner'],'from'=>$u['job']['from'],'to'=>$u['job']['to'],'path'=>$u['job']['path']];
                    if(ferryCities($s,$line)){$duplicate=false;foreach($s['ferries'] as $f)if($f['owner']===$u['owner']&&in_array($line['from'],[$f['from'],$f['to']],true)&&in_array($line['to'],[$f['from'],$f['to']],true))$duplicate=true;if(!$duplicate)$s['ferries'][]=$line;}
                    elseif(!$u['owner'])$s['report'][]='Fährlinie abgebrochen: Anleger oder Wasserweg nicht mehr verfügbar.';
                }else{
                    $o=gameRules()[$job];$t['improvements']=array_values(array_filter($t['improvements'],fn($id)=>in_array($job,['L13-I1','B13-I1'],true)||$id!==$o['replaces']));if(!in_array($job,$t['improvements'],true))$t['improvements'][]=$job;if($o['op']!=='pier')$t['owner']=$u['owner'];
                    if($o['op']==='road')$t['road']=true;if($o['op']==='farm')$t['farm']=true;if($o['op']==='mine')$t['mine']=true;
                    if($o['op']==='bridge'){$t['road']=true;if(!in_array('bridge',$t['improvements'],true))$t['improvements'][]='bridge';}
                    if($o['op']==='shipCanal'){$t['vegetation']=null;$t['farm']=false;$t['mine']=false;$t['waterKind']='canal';$t['improvements']=array_values(array_filter($t['improvements'],fn($id)=>!in_array(gameRules()[$id]['op']??null,['farm','mine','quarry','irrigation','soil','sewer','millCanal'],true)));}
                }unset($t);if(!$u['owner'])$s['report'][]='Arbeitsauftrag abgeschlossen bei '.($job==='V3-I1'?$s['tiles'][$tile]['x']:$u['x']).', '.($job==='V3-I1'?$s['tiles'][$tile]['y']:$u['y']);$u['job']=null;
            }
        }
    }unset($u);
    finishFerryCrossings($s);
    foreach(array_column($s['units'],'id') as $id)foreach($s['units'] as $u)if($u['id']===$id&&$u['route']){runRoute($s,$u['owner'],$id);break;}
    foreach(array_column($s['groups'],'id') as $id)runGroup($s,$id);
    foreach(array_column($s['units'],'id') as $id)processWorkList($s,$id);refreshPower($s);
    // Ruhende Einheiten heilen; Heiler wirkt auf eine, Sanität auf alle eigenen Einheiten desselben Felds.
    $single=[];foreach($s['units'] as &$u){if(($u['lastActionTurn']??0)===$s['turn']||isset($u['transit']))continue;$t=$s['tiles'][$u['y']*$s['w']+$u['x']];$heal=$t['owner']===$u['owner']&&in_array('M6-I2',$t['improvements'],true)?20:10;if(($t['supplyUntil']??0)>=$s['turn']&&($t['supplyOwner']??null)===$u['owner']&&$t['owner']===$u['owner']&&in_array('M6-I2',$t['improvements'],true))$heal+=10;$heal=recoveryAtCity($s,$u,$heal);foreach($s['units'] as $medic)if($medic['owner']===$u['owner']&&!$medic['aboard']&&!isset($medic['transit'])&&(unitRule($medic)['adjacentRecovery']??false)&&worldDistance($s,$medic,$u)<=1)$heal=max($heal,30);foreach($s['units'] as $h)if($h['owner']===$u['owner']&&$h['x']===$u['x']&&$h['y']===$u['y']&&unitRule($h)['op']==='healer'){if(unitRule($h)['value']===2)$heal=max($heal,30);elseif(!isset($single[$h['id']])&&$u['hp']<100){$heal=max($heal,30);$single[$h['id']]=true;}}$u['hp']=min(100,$u['hp']+$heal);}unset($u);
    // Seltene Flut: Erdwälle verhindern den Ausfall des betroffenen Uferfelds.
    foreach($s['tiles'] as &$t){$t['flood']=false;if($t['river']&&rnd($s,100)<1&&!in_array('B2-I1',$t['improvements'],true)){$t['flood']=true;if(array_filter($s['civs'],fn($c)=>in_array('M16',$c['done'],true)))applyDisaster($s,$t['y']*$s['w']+$t['x']);}}unset($t);
    $s['recon']=array_values(array_filter($s['recon'],fn($r)=>$r['expires']>=$s['turn']+1));economy($s);
    foreach($s['civs'] as $i=>&$c){if($c['active']&&$c['knowledge']>=researchCost($c['active'])){$c['knowledge']-=researchCost($c['active']);$c['done'][]=$c['active'];if(!$i)$s['report'][]='Entdeckt: '.$c['active'];$c['active']=null;}}unset($c);
    foreach(array_keys($s['civs']) as $i)updateCivilizationEra($s,$i);$s['turn']++;maintainDiplomacy($s);maintainConferences($s);repeatObservations($s);settleVictory($s);
}
