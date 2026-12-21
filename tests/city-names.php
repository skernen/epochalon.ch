<?php
declare(strict_types=1);
require_once __DIR__.'/small-world.php';
require __DIR__.'/../spiel/private/engine.php';
$checks=0;
function nameOk(bool $value,string $label):void{global $checks;if(!$value)throw new RuntimeException($label);$checks++;}
foreach(['Ägeri','Neu-Ägeri','L’Oliva',"D'Eloria",'A','Zürich 2',str_repeat('ü',40)] as $name)nameOk(validateCityName($name)===$name,'Gültiger Name: '.$name);
nameOk(validateCityName('  Neu   Ägeri  ')==='Neu Ägeri','Leerzeichen normalisiert');
foreach(['','   ',str_repeat('ü',41),"Ort\nName","Ort\0",'<script>',"\xff",[],123,'-Ort',"Ort\u{202e}"] as $name){try{validateCityName($name);throw new LogicException('Ungültiger Name akzeptiert');}catch(RuntimeException $e){$checks++;}}
$names=[];for($i=0;$i<100;$i++){$name=cityNameSuggestion();nameOk(validateCityName($name)===$name,'Gültiger Silbenname');$names[$name]=true;}nameOk(count($names)>50,'Vorschläge bieten Vielfalt');
$s=smallGame(807);$unit=$s['units'][0];$rng=$s['rng'];$v=$s['version'];
$a=command($s,0,'found',['unit'=>$unit['id'],'name'=>'  Neu Ägeri  ']);
nameOk($a['cities'][0]['name']==='Neu Ägeri'&&$a['version']===$v+1,'Name wird im verbindlichen Spielstand gespeichert');
nameOk($a['rng']===$rng,'Benennung verbraucht keinen Spielzufall');
nameOk(command($s,0,'found',['unit'=>$unit['id'],'name'=>'Neu Ägeri'])===$a,'Gründung bleibt deterministisch');
nameOk(json_decode(json_encode(playerView($a)),true)['cities'][0]['name']==='Neu Ägeri','Name bleibt nach Speichern und Ansicht erhalten');
$b=command($s,0,'found',['unit'=>$unit['id']]);nameOk($b['cities'][0]['name']==='Morgenau 1','Unbenannter menschlicher API-Aufruf bleibt kompatibel');
foreach(['',null,[],"Ort\nName"] as $bad){try{command($s,0,'found',['unit'=>$unit['id'],'name'=>$bad]);throw new LogicException('Ungültige Gründung akzeptiert');}catch(RuntimeException $e){nameOk(count($s['cities'])===0&&count($s['units'])===3,'Ungültiger Name verbraucht keinen Siedler');}}
$s=smallGame(807);$rng=$s['rng'];$expected=automaticCityName($s,1);$ai=command($s,1,'found',['unit'=>2]);nameOk($ai['cities'][0]['name']===$expected&&validateCityName($expected)===$expected,'KI-Gründung erhält gültigen Silbennamen');nameOk(!str_contains($expected,' '),'KI verwendet Kunstname ohne alten Standardnamen oder Nummer');nameOk($ai['rng']===$rng,'Automatische Namenswahl verändert Spielzufall nicht');nameOk($ai===command($s,1,'found',['unit'=>2]),'Wiederholte KI-Gründung bleibt vollständig deterministisch');nameOk(json_decode(json_encode($ai),true)['cities'][0]['name']===$expected,'KI-Name bleibt nach Speichern und Laden erhalten');
$copy=json_decode(json_encode($s),true);aiOrders($s,1);aiOrders($copy,1);nameOk($s===$copy,'Tatsächlicher KI-Zug nach Laden erzeugt identischen Namen und Verlauf');$own=array_values(array_filter($s['cities'],fn($c)=>$c['owner']===1));nameOk(count($own)===1&&$own[0]['name']===$expected,'KI-Zug nutzt Namensgenerator automatisch');
$s=smallGame(807);$custom=command($s,1,'found',['unit'=>2,'name'=>'Eigener Ortsname']);nameOk($custom['cities'][0]['name']==='Eigener Ortsname','Explizite Namen werden auch bei KI-Plätzen respektiert');$s=command($s,0,'found',['unit'=>1,'name'=>'Neu Ägeri']);$s=command($s,2,'found',['unit'=>3]);nameOk($s['cities'][0]['name']==='Neu Ägeri'&&$s['cities'][1]['name']===automaticCityName(['seed'=>807,'cities'=>[['name'=>'Neu Ägeri']]],2),'Neue KI-Namen verändern bestehende Stadtnamen nicht');
$s=['seed'=>807,'cities'=>[['name'=>'Reserviert']]];$candidate=automaticCityName($s,1);$s['cities'][0]['name']=strtoupper($candidate);$other=automaticCityName($s,1);nameOk(strcasecmp($candidate,$other)!==0&&$other===automaticCityName($s,1),'Kollision mit vorhandener Schreibvariante wird deterministisch vermieden');
$distinct=[];for($seed=1;$seed<=40;$seed++){$name=automaticCityName(['seed'=>$seed,'cities'=>[]],1);$distinct[$name]=true;nameOk(validateCityName($name)===$name,'Gültiger KI-Name für Weltseed '.$seed);}nameOk(count($distinct)>10,'Verschiedene Weltseeds erzeugen vielfältige Stadtnamen');
[$start,$middle,$end]=cityNameSyllables();$full=['seed'=>807,'cities'=>[]];foreach($start as $a)foreach($middle as $b)foreach($end as $c)$full['cities'][]=['name'=>$a.$b.$c];$fallback=automaticCityName($full,1);nameOk(validateCityName($fallback)===$fallback&&str_contains($fallback,' '),'Voller Namenspool erhält gültigen nummerierten Ausweichnamen');
echo "$checks Ortsnamen-Prüfungen bestanden.\n";
