<?php
declare(strict_types=1);
// Fiktive Nationen mit sprachlich angelehnten Kunstnamen, keine Sprachrekonstruktion.
function nations():array {
    static $data=null;if($data!==null)return $data;
    return $data=[
        'steinmark'=>['name'=>'Steinmark','style'=>'Germanisch angelehnt','description'=>'Markante Stämme, Fels- und Waldmotive, kräftige Ortsendungen.','examples'=>['Steinburg','Dornheim','Wolfsfurt'],'parts'=>[
            [['Berg','Dorn','Falk','Grimm','Hag','Karg','Kron','Ried','Stein','Sturm','Tann','Wacht','Wald','Wolfs'],[''],['burg','heim','furt','feld','fels','hain','brück','ried','mark','bach','horst']],
            [['Eich','Falk','Tann','Birk','Wald'],['en'],['burg','heim','furt','feld','bach','hain']]
        ]],
        'nordbund'=>['name'=>'Nordbund','style'=>'Nordisch angelehnt','description'=>'Raue Konsonanten, kurze Stämme sowie Küsten- und Talendungen.','examples'=>['Skarnvik','Ravnholm','Vargfjord'],'parts'=>[
            [['Skarn','Hrafn','Bjorn','Brek','Durn','Ravn','Sten','Thor','Ulf','Varg','Fjell','Hald'],['','a'],['vik','holm','gard','fjord','borg','dal','nes','heim','sund','stad']]
        ]],
        'aurelien'=>['name'=>'Aurelien','style'=>'Romanisch angelehnt','description'=>'Fliessende Ortsstämme mit abwechslungsreichen Tal-, Hügel- und Siedlungsendungen.','examples'=>['Castavilla','Montavalle','Portacosta'],'parts'=>[
            [['Cast','Mont','Val','Pont','Bell','Riv','Terr','Vent','Ferr','Luc','Port','Flor'],['a','e'],['villa','terra','valle','monte','costa','piana','nara','lena','vera','doro']],
            [['Alta','Monte','Ponte','Porta','Valle'],[''],['bella','nova','verde','rossa','lunga','serra']]
        ]],
        'dravien'=>['name'=>'Dravien','style'=>'Slawisch angelehnt','description'=>'Kräftige Anfänge mit offenen Verbindungen und markanten Ortsendungen.','examples'=>['Branograd','Kamenovo','Dobromir'],'parts'=>[
            [['Bran','Drag','Kamen','Kras','Rad','Rost','Zlat','Jar'],['o','i'],['grad','gorod','sk','ovo','ice','nik','mir','pol','var','voda']],
            [['Dobro','Miro','Belo','Novo','Staro','Velo','Kamen'],[''],['grad','sk','ovo','mir','pol','var']]
        ]],
        'kaledon'=>['name'=>'Kaledon','style'=>'Keltisch angelehnt','description'=>'Kurze Berg- und Talstämme mit wechselnd rauen und weichen Ausklängen.','examples'=>['Dunmor','Glenbrae','Aberross'],'parts'=>[
            [['Dun','Glen','Bryn','Cair','Aber','Caer','Llan','Tref','Tor','Pen','Bal','Ard'],['','a'],['mor','brae','wyn','dun','loch','derry','bryn','nant','ross','glen']]
        ]],
        'helion'=>['name'=>'Helion','style'=>'Hellenisch angelehnt','description'=>'Klare Vokale, kantige Stämme und eigenständige Stadtendungen.','examples'=>['Argopolis','Thermion','Dorossa'],'parts'=>[
            [['Arg','Dor','Hel','Kall','Kor','Kyr','Nax','Pyr','Therm','Thess'],['a','o',''],['polis','ion','os','ara','on','etra','ene','essa','ssa']]
        ]]
    ];
}
function requireNation(mixed $id):string {
    if(!is_string($id)||!isset(nations()[$id]))throw new RuntimeException('Bitte eine verfügbare Nation wählen.');return $id;
}
function nationPool(string $id):array {
    static $cache=[];if(isset($cache[$id]))return $cache[$id];$nation=nations()[requireNation($id)];$pool=[];
    foreach($nation['parts'] as [$start,$middle,$end])foreach($start as $a)foreach($middle as $b)foreach($end as $c){$name=$a.$b.$c;if(preg_match('/([aeiou])\1\1/i',$name))continue;$pool[$name]=true;}
    return $cache[$id]=array_keys($pool);
}
function nationChoices():array {
    $out=[];foreach(nations() as $id=>$n)$out[]=['id'=>$id,'name'=>$n['name'],'style'=>$n['style'],'description'=>$n['description'],'examples'=>$n['examples']];return $out;
}
function civilizationNation(array $s,int $slot):string {
    $id=$s['civs'][$slot]['nation']??'legacy';if($id==='legacy')return $id;return requireNation($id);
}
function nationName(string $id):string{return $id==='legacy'?'Traditionelles Reich':nations()[requireNation($id)]['name'];}
function assignNations(array &$s,string $chosen):void {
    requireNation($chosen);$remaining=array_values(array_diff(array_keys(nations()),[$chosen]));
    // Eigener deterministischer Auswahlstrom: Karten-, Kampf- und KI-Zufall bleiben unverändert.
    $offset=(int)hexdec(substr(hash('sha256','nations:'.$s['seed']),0,7))%count($remaining);
    foreach($s['civs'] as $slot=>&$c){$c['nation']=$slot===0?$chosen:$remaining[($offset+$slot-1)%count($remaining)];$c['nationContacts']=[];}unset($c);
}
function nationCitySuggestion(array $s,int $slot):string {
    $id=civilizationNation($s,$slot);if($id==='legacy')return cityNameSuggestion();$pool=nationPool($id);$used=[];foreach($s['cities']??[] as $city)$used[cityNameKey($city['name'])]=true;
    $start=random_int(0,count($pool)-1);for($i=0;$i<count($pool);$i++){$candidate=$pool[($start+$i)%count($pool)];if(!isset($used[cityNameKey($candidate)]))return $candidate;}
    $suffix=2;while(isset($used[cityNameKey($pool[$start].' '.$suffix)]))$suffix++;return $pool[$start].' '.$suffix;
}
function validateNations(array $s):void {
    foreach($s['civs']??[] as $c){$id=array_key_exists('nation',$c)?$c['nation']:'legacy';if($id!=='legacy')requireNation($id);
        $contacts=array_key_exists('nationContacts',$c)?$c['nationContacts']:[];if(!is_array($contacts)||count($contacts)>count($s['civs']))throw new RuntimeException('Nationskontakte ungültig.');foreach($contacts as $slot=>$nation){if(!is_int($slot)||!isset($s['civs'][$slot]))throw new RuntimeException('Nationskontakt ungültig.');if($nation!=='legacy')requireNation($nation);}
    }
}
