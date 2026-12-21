<?php
declare(strict_types=1);
function embassyUsable(array $s,array $embassy): bool {
    foreach($s['cities'] as $city)if($city['id']===$embassy['city'])return $city['owner']===$embassy['b'];return false;
}
function hasEmbassy(array $s,int $a,int $b): bool {
    foreach($s['diplomacy']['embassies']??[] as $e)if(in_array($a,[$e['a'],$e['b']],true)&&in_array($b,[$e['a'],$e['b']],true)&&$a!==$b&&embassyUsable($s,$e))return true;return false;
}
function diplomaticCity(array $s,int $id): ?array {foreach($s['cities'] as $city)if($city['id']===$id)return $city;return null;}
function tradeConnected(array $s,array $from,array $to): bool {
    $a=$from['owner'];$b=$to['owner'];if($a===$b||!hasEmbassy($s,$a,$b))return false;
    $queue=[$from['y']*$s['w']+$from['x']];$seen=[$queue[0]=>true];$target=$to['y']*$s['w']+$to['x'];
    for($i=0;$i<count($queue);$i++){$k=$queue[$i];if($k===$target)return true;$t=$s['tiles'][$k];
        foreach(neighbourKeys($s,$t['x'],$t['y']) as $n){$p=$s['tiles'][$n];if(isset($seen[$n])||($p['damaged']??false)||(!$p['road']&&!in_array('B10-I1',$p['improvements'],true))||!landPassable($p)||($p['owner']!==null&&!in_array($p['owner'],[$a,$b],true)))continue;
            if($p['river']&&!in_array('bridge',$p['improvements'],true))continue;
            if($p['x']!==$t['x']&&$p['y']!==$t['y']&&(!landPassable($s['tiles'][$t['y']*$s['w']+$p['x']])||!landPassable($s['tiles'][$p['y']*$s['w']+$t['x']])))continue;
            $seen[$n]=true;$queue[]=$n;
        }
    }return false;
}
function treatyUsable(array $s,array $treaty): bool {
    $from=diplomaticCity($s,$treaty['from']);$to=diplomaticCity($s,$treaty['to']);
    return $from&&$to&&$from['owner']===$treaty['a']&&$to['owner']===$treaty['b']&&cityBonus($from,'market')&&cityBonus($to,'market')&&tradeConnected($s,$from,$to);
}
function closeDiplomaticOffer(array &$s,int $index,string $status): void {
    $s['diplomacy']['offers'][$index]['status']=$status;$offer=$s['diplomacy']['offers'][$index];
    foreach($s['units'] as &$u)if(($u['diplomacyOffer']??null)===$offer['id'])unset($u['diplomacyOffer']);unset($u);
}
function maintainDiplomacy(array &$s): void {
    foreach($s['diplomacy']['offers'] as $i=>$o)if($o['status']==='pending'){
        if($o['expires']<=$s['turn']){closeDiplomaticOffer($s,$i,'expired');continue;}
        if($o['kind']==='embassy'){$unit=null;foreach($s['units'] as $u)if($u['id']===$o['unit']&&$u['owner']===$o['from'])$unit=$u;$city=diplomaticCity($s,$o['city']);if(!$unit||!$city||$city['owner']!==$o['to'])closeDiplomaticOffer($s,$i,'cancelled');}
    }
    $s['diplomacy']['offers']=array_values(array_filter($s['diplomacy']['offers'],fn($o)=>$o['status']==='pending'||$o['expires']>$s['turn']-50));
}
function diplomaticCommand(array &$s,int $slot,string $action,array $p): void {
    if($action==='offerEmbassy'){
        $u=$s['units'][findUnit($s,$slot,(int)($p['unit']??0))];$city=diplomaticCity($s,(int)($p['city']??0));
        if(unitRule($u)['op']!=='envoy'||!in_array('G7',$s['civs'][$slot]['done'],true)||$u['aboard']||isset($u['transit'])||isset($u['diplomacyOffer'])||$u['mp']<=0||!$city||$city['owner']===$slot||worldDistance($s,$city,$u)>1||!isset($s['civs'][$slot]['visible'][$city['y']*$s['w']+$city['x']]))throw new RuntimeException('Gesandter neben einem sichtbaren fremden Ort erforderlich.');
        if(hasEmbassy($s,$slot,$city['owner']))throw new RuntimeException('Botschaft besteht bereits.');
        $offer=['kind'=>'embassy','from'=>$slot,'to'=>$city['owner'],'unit'=>$u['id'],'city'=>$city['id']];
    }elseif($action==='offerTreaty'){
        $from=diplomaticCity($s,(int)($p['from']??0));$to=diplomaticCity($s,(int)($p['to']??0));
        if($from&&$to&&(tradeSlotsUsed($s,$from['id'])>=tradeCapacity($from)||tradeSlotsUsed($s,$to['id'])>=tradeCapacity($to)))throw new RuntimeException('Handelsplätze belegt. Ein Kontor erweitert die Kapazität.');
        if(!$from||!$to||$from['owner']!==$slot||$to['owner']===$slot||!isset($s['civs'][$slot]['cityMemory'][$to['id']])||!in_array('G7',$s['civs'][$slot]['done'],true)||!treatyUsable($s,['a'=>$slot,'b'=>$to['owner'],'from'=>$from['id'],'to'=>$to['id']]))throw new RuntimeException('Botschaft, zwei bekannte Märkte und durchgehender gemeinsamer Landweg erforderlich.');
        foreach($s['diplomacy']['treaties'] as $t)if(in_array($from['id'],[$t['from'],$t['to']],true)&&in_array($to['id'],[$t['from'],$t['to']],true))throw new RuntimeException('Handelsabkommen besteht bereits.');
        $offer=['kind'=>'trade','from'=>$slot,'to'=>$to['owner'],'fromCity'=>$from['id'],'toCity'=>$to['id']];
    }elseif($action==='answerDiplomacy'||$action==='withdrawDiplomacy'){
        $index=null;foreach($s['diplomacy']['offers'] as $i=>$o)if($o['id']===($p['offer']??null))$index=$i;
        if($index===null)throw new RuntimeException('Angebot nicht verfügbar.');$o=$s['diplomacy']['offers'][$index];
        if($o['status']!=='pending'||$o['expires']<=$s['turn'])throw new RuntimeException('Angebot ist nicht mehr offen.');
        if($action==='withdrawDiplomacy'){if($o['from']!==$slot)throw new RuntimeException('Nur eigene Angebote können zurückgezogen werden.');closeDiplomaticOffer($s,$index,'withdrawn');return;}
        if($o['to']!==$slot||!is_bool($p['accept']??null))throw new RuntimeException('Nur der Empfänger darf antworten.');
        if(!$p['accept']){closeDiplomaticOffer($s,$index,'rejected');return;}
        if($o['kind']==='embassy'){
            $unitIndex=findUnit($s,$o['from'],$o['unit']);$u=$s['units'][$unitIndex];$city=diplomaticCity($s,$o['city']);
            if(!$city||$city['owner']!==$slot||worldDistance($s,$u,$city)>1||hasEmbassy($s,$o['from'],$slot)||($u['diplomacyOffer']??null)!==$o['id'])throw new RuntimeException('Botschaftsgründung nicht mehr möglich.');
            $s['diplomacy']['embassies']=array_values(array_filter($s['diplomacy']['embassies'],fn($e)=>!(in_array($o['from'],[$e['a'],$e['b']],true)&&in_array($slot,[$e['a'],$e['b']],true))));
            $s['diplomacy']['embassies'][]=['a'=>$o['from'],'b'=>$slot,'city'=>$city['id']];array_splice($s['units'],$unitIndex,1);
        }else{
            $t=['a'=>$o['from'],'b'=>$slot,'from'=>$o['fromCity'],'to'=>$o['toCity']];$first=diplomaticCity($s,$t['from']);$second=diplomaticCity($s,$t['to']);if(!$first||!$second||tradeSlotsUsed($s,$first['id'])>=tradeCapacity($first)||tradeSlotsUsed($s,$second['id'])>=tradeCapacity($second))throw new RuntimeException('Handelsplätze nicht mehr frei.');if(!treatyUsable($s,$t))throw new RuntimeException('Handelsweg derzeit nicht nutzbar.');
            foreach($s['diplomacy']['treaties'] as $existing)if(in_array($t['from'],[$existing['from'],$existing['to']],true)&&in_array($t['to'],[$existing['from'],$existing['to']],true))throw new RuntimeException('Handelsabkommen besteht bereits.');$s['diplomacy']['treaties'][]=$t;
        }
        closeDiplomaticOffer($s,$index,'accepted');if($slot===0||$o['from']===0)$s['report'][]=$o['kind']==='embassy'?'Botschaft beidseitig vereinbart. Angriffe zwischen den Partnern sind ausgesetzt.':'Handelsabkommen beidseitig vereinbart.';return;
    }elseif($action==='endEmbassy'){
        $other=$p['other']??-1;$exists=false;foreach($s['diplomacy']['embassies'] as $e)if(in_array($slot,[$e['a'],$e['b']],true)&&in_array($other,[$e['a'],$e['b']],true))$exists=true;if(!is_int($other)||$other===$slot||!$exists)throw new RuntimeException('Eigene Botschaft nicht verfügbar.');
        $paired=fn($e)=>in_array($slot,[$e['a'],$e['b']],true)&&in_array($other,[$e['a'],$e['b']],true);
        $s['diplomacy']['embassies']=array_values(array_filter($s['diplomacy']['embassies'],fn($e)=>!$paired($e)));$s['diplomacy']['treaties']=array_values(array_filter($s['diplomacy']['treaties'],fn($e)=>!$paired($e)));
        foreach($s['diplomacy']['offers'] as $i=>$o)if($o['status']==='pending'&&in_array($slot,[$o['from'],$o['to']],true)&&in_array($other,[$o['from'],$o['to']],true))closeDiplomaticOffer($s,$i,'cancelled');return;
    }else throw new RuntimeException('Unbekannte Diplomatieaktion.');
    foreach($s['diplomacy']['offers'] as $o)if($o['status']==='pending'&&$o['kind']===$offer['kind']&&(($o['from']===$offer['from']&&$o['to']===$offer['to'])||($o['from']===$offer['to']&&$o['to']===$offer['from'])))throw new RuntimeException('Zwischen diesen Partnern ist bereits ein entsprechendes Angebot offen.');
    if(count(array_filter($s['diplomacy']['offers'],fn($o)=>$o['status']==='pending'))>=32)throw new RuntimeException('Zu viele offene Angebote.');
    $offer+=['id'=>$s['diplomacy']['nextId']++,'status'=>'pending','expires'=>$s['turn']+10];$s['diplomacy']['offers'][]=$offer;
    if($offer['kind']==='embassy'){$index=findUnit($s,$slot,$offer['unit']);$s['units'][$index]['diplomacyOffer']=$offer['id'];$s['units'][$index]['mp']=0;$s['units'][$index]['route']=[];}
}
function diplomaticView(array $s,int $slot): array {
    $d=$s['diplomacy'];$d['offers']=array_values(array_filter($d['offers'],fn($o)=>$o['from']===$slot||$o['to']===$slot));
    $d['embassies']=array_values(array_filter($d['embassies'],fn($e)=>$e['a']===$slot||$e['b']===$slot));
    foreach($d['embassies'] as &$e)$e['usable']=embassyUsable($s,$e);unset($e);
    $d['treaties']=array_values(array_filter($d['treaties'],fn($e)=>$e['a']===$slot||$e['b']===$slot));
    foreach($d['treaties'] as &$e)$e['usable']=treatyUsable($s,$e);unset($e);unset($d['nextId']);return $d;
}
function aiDiplomacy(array &$s,int $slot): void {
    foreach($s['diplomacy']['offers'] as $o)if($o['status']==='pending'&&$o['to']===$slot&&$o['expires']>$s['turn']){
        $accept=rnd($s,100)<(difficultyProfiles()[$s['difficulty']]['diplomacyAccept']??70);
        try{$s=command($s,$slot,'answerDiplomacy',['offer'=>$o['id'],'accept'=>$accept]);}
        catch(RuntimeException $e){$s=command($s,$slot,'answerDiplomacy',['offer'=>$o['id'],'accept'=>false]);}
    }
    if(!in_array('G7',$s['civs'][$slot]['done'],true))return;
    foreach($s['cities'] as $from)if($from['owner']===$slot)foreach($s['cities'] as $to)if($to['owner']!==$slot&&isset($s['civs'][$slot]['cityMemory'][$to['id']])){
        $cooldown=false;foreach($s['diplomacy']['offers'] as $o)if($o['kind']==='trade'&&$o['expires']>$s['turn']&&in_array($slot,[$o['from'],$o['to']],true)&&in_array($to['owner'],[$o['from'],$o['to']],true))$cooldown=true;
        if(!$cooldown&&treatyUsable($s,['a'=>$slot,'b'=>$to['owner'],'from'=>$from['id'],'to'=>$to['id']]))try{$s=command($s,$slot,'offerTreaty',['from'=>$from['id'],'to'=>$to['id']]);}catch(RuntimeException $e){}
    }
}
function validateDiplomacyState(array $s): void {
    $d=$s['diplomacy']??['nextId'=>1,'offers'=>[],'embassies'=>[],'treaties'=>[]];$count=count($s['civs']);$cities=array_column($s['cities'],null,'id');$units=array_column($s['units'],null,'id');
    if(!is_array($d)||!is_int($d['nextId']??null)||$d['nextId']<1||$d['nextId']>1000000000)throw new RuntimeException('Diplomatiezähler ungültig.');
    foreach(['offers','embassies','treaties'] as $key)if(!is_array($d[$key]??null)||!array_is_list($d[$key])||count($d[$key])>2000)throw new RuntimeException('Diplomatieumfang ungültig.');
    $pair=function($a,$b)use($count):bool{return is_int($a)&&is_int($b)&&$a>=0&&$b>=0&&$a<$count&&$b<$count&&$a!==$b;};$ids=[];
    foreach($d['offers'] as $o){if(!is_array($o)||!is_int($o['id']??null)||$o['id']<1||$o['id']>=$d['nextId']||isset($ids[$o['id']])||!$pair($o['from']??null,$o['to']??null)||!in_array($o['kind']??null,['embassy','trade'],true)||!in_array($o['status']??null,['pending','accepted','rejected','expired','cancelled','withdrawn'],true)||!is_int($o['expires']??null)||$o['expires']<1)throw new RuntimeException('Diplomatieangebot ungültig.');$ids[$o['id']]=$o;
        if($o['kind']==='embassy'){if(!is_int($o['unit']??null)||$o['unit']<1||!isset($cities[$o['city']??0]))throw new RuntimeException('Gesandtenangebot ungültig.');}
        elseif(!isset($cities[$o['fromCity']??0],$cities[$o['toCity']??0])||$o['fromCity']===$o['toCity'])throw new RuntimeException('Handelsangebot ungültig.');
    }
    $pairs=[];foreach($d['embassies'] as $e){if(!is_array($e)||!$pair($e['a']??null,$e['b']??null)||!isset($cities[$e['city']??0]))throw new RuntimeException('Botschaft ungültig.');$key=min($e['a'],$e['b']).'/'.max($e['a'],$e['b']);if(isset($pairs[$key]))throw new RuntimeException('Doppelte Botschaft.');$pairs[$key]=true;}
    $pairs=[];foreach($d['treaties'] as $e){if(!is_array($e)||!$pair($e['a']??null,$e['b']??null)||!isset($cities[$e['from']??0],$cities[$e['to']??0])||$e['from']===$e['to'])throw new RuntimeException('Handelsabkommen ungültig.');$key=min($e['from'],$e['to']).'/'.max($e['from'],$e['to']);if(isset($pairs[$key]))throw new RuntimeException('Doppeltes Handelsabkommen.');$pairs[$key]=true;}
    foreach($units as $u)if(isset($u['diplomacyOffer'])){$o=$ids[$u['diplomacyOffer']]??null;if(!$o||$o['kind']!=='embassy'||$o['status']!=='pending'||$o['from']!==$u['owner']||$o['unit']!==$u['id']||unitRule($u)['op']!=='envoy')throw new RuntimeException('Gesandtenreservierung ungültig.');}
}
