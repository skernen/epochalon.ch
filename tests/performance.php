<?php
declare(strict_types=1);
require __DIR__.'/../spiel/private/engine.php';
require __DIR__.'/fixtures/performance-baseline.php';
$checks=0;
function perfOk(bool $ok,string $label):void {global $checks;if(!$ok)throw new RuntimeException($label);$checks++;}
$scalar=7;$row=['value'=>&$scalar,'nested'=>['rest'=>&$scalar]];$source=['a'=>&$row,'b'=>&$row,'empty'=>[]];
$copy=copyGameState($source);perfOk($copy===json_decode(json_encode($source),true),'Kopie entspricht JSON-Werten');
$copy['a']['value']=11;$copy['a']['nested']['rest']=12;
perfOk($scalar===7&&$copy['b']['value']===7&&$row['nested']['rest']===7,'Verschachtelte Referenzen vollständig getrennt');
foreach([false,true] as $wrap)foreach([11,2027,9081] as $seed){
 $s=createGame($seed,'normal',['w'=>32,'h'=>20,'wrapX'=>$wrap]);hydrate($s);
 foreach($s['tiles'] as $k=>&$t){$t['ground']='grass';$t['relief']=$k%13===0?'hill':null;$t['river']=$k%17===0;$t['road']=$k%5===0;$t['damaged']=$k%31===0;$t['owner']=$k%29===0?2:null;if($k%7===0)$t['ground']='water';if($k%23===0)$t['improvements'][]='bridge';}unset($t);
 $s['civs'][1]['seen']=array_fill(0,count($s['tiles']),true);foreach(range(0,count($s['tiles'])-1,19) as $k)unset($s['civs'][1]['seen'][$k]);
 foreach([[],['B5']] as $research){$s['civs'][1]['done']=$research;$start=10*32+($seed%32);$tree=aiBuildTree($s,1,$start);
  foreach(array_keys($s['tiles']) as $end)perfOk(aiPathFromTree($tree,$start,$end)===baselineaiBuildPath($s,1,$start,$end),'Identischer vollständiger Weg inklusive Gleichstand/Meer/Brücke/Sicht/Fremdland');
 }
}
foreach(range(1,12) as $version){
 $s=createGame(2027,'normal',['w'=>32,'h'=>20,'wrapX'=>false]);$s=command($s,0,'found',['unit'=>1]);$s['ruleVersion']=$version;
 foreach($s['tiles'] as $k=>&$t){if($k%3===0){unset($t['improvements'],$t['damaged'],$t['surveyed']);if($version>=5)unset($t['owner']);}if($k%5===0)$t['farm']=true;if($k%7===0)$t['mine']=true;if($k%11===0)$t['road']=true;}unset($t);
 $old=copyGameState($s);baselinehydrate($old);hydrate($s);perfOk($s===$old,'Identische Migration Regelversion '.$version);$before=json_encode($s);hydrate($s);perfOk(json_encode($s)===$before,'Hydrierung idempotent '.$version);
}
$s=createGame(2027);hydrate($s);$before=json_encode($s);$view=playerView($s);perfOk(json_encode($s)===$before,'Spieleransicht verändert Original nicht');$known=aiKnownWorld($s,1);$known['tiles'][0]['owner']=99;perfOk(json_encode($s)===$before,'KI-Wissensprojektion verändert Original nicht');
echo $checks." Performance-/Gleichheitsprüfungen bestanden.\n";
