<?php
declare(strict_types=1);
function cityNameSyllables():array{
    $start=['Al','Bel','Cor','Dar','El','Fal','Gal','Il','Kel','Lum','Mar','Nor','Or','Ral','Sel','Tal','Val','Vel'];
    $middle=['a','e','i','o','u','an','ar','el','en','ir','ol','un'];
    $end=['dor','lin','mar','na','nia','nor','ra','ria','ron','tal','va','wen'];
    return [$start,$middle,$end];
}
// Namensvorschläge verändern den gespeicherten Zufallszustand einer Partie nicht.
function cityNameSuggestion(): string {
    [$start,$middle,$end]=cityNameSyllables();
    return $start[random_int(0,count($start)-1)].$middle[random_int(0,count($middle)-1)].$end[random_int(0,count($end)-1)];
}
function automaticCityName(array $s,int $slot):string{
    // Reproduzierbarer Namenszufall, unabhängig vom Kampf- und KI-Zufallsstrom.
    [$start,$middle,$end]=cityNameSyllables();$total=count($start)*count($middle)*count($end);
    $index=(int)hexdec(substr(hash('sha256',($s['seed']??0).':'.$slot.':'.(count($s['cities'])+1)),0,7))%$total;
    $used=[];foreach($s['cities'] as $city)$used[strtolower(trim($city['name']))]=true;
    for($i=0;$i<$total;$i++){$n=($index+$i)%$total;$name=$start[intdiv($n,count($middle)*count($end))].$middle[intdiv($n,count($end))%count($middle)].$end[$n%count($end)];if(!isset($used[strtolower($name)]))return $name;}
    $suffix=2;while(isset($used[strtolower($name.' '.$suffix)]))$suffix++;return $name.' '.$suffix;
}
function validateCityName(mixed $name): string {
    if(!is_string($name)||!preg_match('//u',$name)||preg_match('/[\p{C}]/u',$name))throw new RuntimeException('Bitte einen gültigen Ortsnamen eingeben.');
    $name=trim(preg_replace('/\s+/u',' ',$name));
    if(!preg_match('/^[\p{L}\p{N}][\p{L}\p{M}\p{N} .’\x{0027}-]{0,39}$/uD',$name))throw new RuntimeException('Ortsnamen brauchen 1 bis 40 Zeichen: Buchstaben, Zahlen, Leerzeichen, Punkt, Apostroph oder Bindestrich.');
    return $name;
}
