<?php
declare(strict_types=1);
// Die Küsten-Suite stellt zusätzlich gültige Insel-/Transportfixtures bereit.
require __DIR__.'/coastal.php';
$movementChecks=0;function pmOk(bool $v,string $label):void{global $movementChecks;if(!$v)throw new RuntimeException($label);$movementChecks++;echo "OK $label\n";}
function pmReject(callable $fn,string $label):void{try{$fn();}catch(RuntimeException $e){pmOk(true,$label);return;}pmOk(false,$label);}
foreach(['field','city'] as $kind){
 $s=coastBase();$ship=coastUnit($s,'V3-Z1');
 if($kind==='field')$s['tiles'][8*32+8]['improvements'][]='V3-I1';
 else{$s=command($s,0,'found',['unit'=>1]);$s['cities'][0]['buildings'][]='V3-B2';$passenger=coastUnit($s,'T-Z1',8,8);}
 $passenger=$kind==='field'?1:$passenger;$k=findUnit($s,0,$passenger);$s['units'][$k]['mp']=18;$boatMp=$s['units'][findUnit($s,0,$ship)]['mp'];
 $s=command($s,0,'embark',['unit'=>$passenger,'ship'=>$ship]);pmOk($s['units'][findUnit($s,0,$passenger)]['mp']===12,'Einschiffen am '.$kind.'-Steg kostet genau einen Bewegungspunkt');
 $s=command($s,0,'disembark',['unit'=>$passenger,'x'=>8,'y'=>8]);pmOk($s['units'][findUnit($s,0,$passenger)]['mp']===6,'Ausschiffen am '.$kind.'-Steg erhält übrige Bewegung');
 pmOk($s['units'][findUnit($s,0,$ship)]['mp']===$boatMp,'Transportwechsel verbraucht keine Schiffsbewegung: '.$kind);
 $s=command($s,0,'embark',['unit'=>$passenger,'ship'=>$ship]);pmOk($s['units'][findUnit($s,0,$passenger)]['mp']===0,'Genau ein verbleibender Punkt reicht zum Einschiffen: '.$kind);
 pmReject(fn()=>command($s,0,'disembark',['unit'=>$passenger,'x'=>8,'y'=>8]),'Ohne Restbewegung keine weitere Landung: '.$kind);
 $s['units'][findUnit($s,0,$passenger)]['mp']=6;$s=command($s,0,'disembark',['unit'=>$passenger,'x'=>8,'y'=>8]);pmOk($s['units'][findUnit($s,0,$passenger)]['mp']===0,'Genau ein Punkt reicht zum Ausschiffen: '.$kind);validateGameState($s);
}
$s=coastBase();$ship=coastUnit($s,'V3-Z1');$s['units'][0]['aboard']=$ship;$s['units'][0]['x']=9;$s['units'][0]['mp']=18;$s=command($s,0,'disembark',['unit'=>1,'x'=>8,'y'=>8]);pmOk($s['units'][findUnit($s,0,1)]['mp']===0,'Landung ohne Steg verbraucht weiterhin gesamte Restbewegung');
$s=coastBase();$ship=coastUnit($s,'V8-Z1');$s['units'][0]['mp']=18;$s=command($s,0,'embark',['unit'=>1,'ship'=>$ship]);pmOk($s['units'][findUnit($s,0,1)]['mp']===0,'Einschiffen ohne Steg behält bisherige Kosten');
$s=coastBase();$ship=coastUnit($s,'V3-Z1');$s['tiles'][8*32+8]['improvements'][]='V3-I1';$s['units'][0]['mp']=5;pmReject(fn()=>command($s,0,'embark',['unit'=>1,'ship'=>$ship]),'Weniger als ein Bewegungspunkt reicht nicht');
$s['units'][0]['mp']=18;$s=command($s,0,'embark',['unit'=>1,'ship'=>$ship]);$copy=json_decode(json_encode($s),true);$s=command($s,0,'disembark',['unit'=>1,'x'=>8,'y'=>8]);$copy=command($copy,0,'disembark',['unit'=>1,'x'=>8,'y'=>8]);pmOk($s===$copy&&$s['units'][findUnit($s,0,1)]['mp']===6,'Speichern an Bord erhält Restbewegung für folgende Landung');
$s=coastBase();$ship=coastUnit($s,'V3-Z1');$s['tiles'][8*32+8]['improvements'][]='V3-I1';$s['tiles'][9*32+8]['ground']='grass';$s['tiles'][9*32+8]['improvements'][]='V3-I1';$s['units'][0]['mp']=18;$s=command($s,0,'embark',['unit'=>1,'ship'=>$ship]);$s=command($s,0,'move',['unit'=>$ship,'dx'=>0,'dy'=>1]);pmOk($s['units'][findUnit($s,0,1)]['mp']===12&&$s['units'][findUnit($s,0,1)]['y']===9,'Schiffsfahrt erhält Restbewegung des Passagiers');$s=command($s,0,'disembark',['unit'=>1,'x'=>8,'y'=>9]);$s=command($s,0,'move',['unit'=>1,'dx'=>0,'dy'=>-1]);pmOk($s['units'][findUnit($s,0,1)]['y']===8&&$s['units'][findUnit($s,0,1)]['mp']===0,'Nach Einsteigen, Schiffsfahrt und Aussteigen bleibt Landbewegung in derselben Runde möglich');validateGameState($s);
echo "$movementChecks Stegbewegungsprüfungen bestanden.\n";
