<?php
declare(strict_types=1);
function landTradeReason(array $s,int $slot,array $u,array $from,array $to,bool $arrival=false):?string{
    if(unitRule($u)['op']!=='trader')return 'Händler erforderlich.';
    if($from['owner']!==$slot||$to['owner']!==$slot||$from['id']===$to['id'])return 'Zwei verschiedene eigene Orte erforderlich.';
    if($arrival){if(($u['home']??null)!==$from['id']||$u['x']!==$to['x']||$u['y']!==$to['y']||$u['aboard']||isset($u['transit'])||isset($u['group'])||isset($u['diplomacyOffer'])||($u['route']??[])||($u['job']??null))return 'Händler muss frei am Zielort seiner Heimatstadt angekommen sein.';}
    elseif($u['x']!==$from['x']||$u['y']!==$from['y'])return 'Händler am Ausgangsort erforderlich.';
    if(!cityBonus($from,'market')||!cityBonus($to,'market'))return 'Beide Orte benötigen einen nutzbaren Markt.';
    if(tradeSlotsUsed($s,$from['id'])>=tradeCapacity($from))return 'Alle Handelsplätze der Ausgangsstadt sind belegt.';
    foreach($s['trade'] as $route)if($route['from']===$from['id']&&$route['to']===$to['id'])return 'Diese Handelsroute besteht bereits.';
    if(!isset(connectedTiles($s,$from)[$to['y']*$s['w']+$to['x']]))return 'Zwischen beiden Orten fehlt eine durchgehende Verkehrsverbindung.';
    return null;
}
function arrivalTradeOffers(array $s,int $slot):array{
    $cities=[];$at=[];foreach($s['cities'] as $c)if($c['owner']===$slot){$cities[$c['id']]=$c;$at[$c['x'].','.$c['y']]=$c;}$offers=[];$reasons=[];
    foreach($s['units'] as $u){if($u['owner']!==$slot||unitRule($u)['op']!=='trader'||$u['aboard']||isset($u['transit'])||isset($u['group'])||isset($u['diplomacyOffer'])||($u['route']??[])||($u['job']??null))continue;$from=$cities[$u['home']??0]??null;$to=$at[$u['x'].','.$u['y']]??null;if(!$from||!$to||$from['id']===$to['id'])continue;
        $key=$from['id'].':'.$to['id'];if(!array_key_exists($key,$reasons))$reasons[$key]=landTradeReason($s,$slot,$u,$from,$to,true);$reason=$reasons[$key];$offers[$u['id']]=['from'=>$from['id'],'fromName'=>$from['name'],'to'=>$to['id'],'toName'=>$to['name'],'income'=>unitRule($u)['value'],'canCreate'=>$reason===null,'reason'=>$reason,'key'=>$u['id'].':'.$key.':'.($u['lastActionTurn']??0)];
    }return $offers;
}
