<?php
declare(strict_types=1);
require __DIR__.'/../spiel/private/engine.php';require __DIR__.'/../spiel/private/state-validation.php';
$rows=[];$checks=0;
foreach([2027,99,601] as $seed){
 $began=microtime(true);$s=createGame($seed);$generation=microtime(true)-$began;$s=command($s,0,'found',['unit'=>1]);$began=microtime(true);
 for($i=0;$i<12;$i++){
  if(!$s['civs'][0]['active']){$available=choices($s['civs'][0]['done'],true);if($available)$s=command($s,0,'research',['id'=>$available[0]['id']]);}
  $s=command($s,0,'turn',[]);validateGameState($s);$checks++;
 }
 $rounds=microtime(true)-$began;if(!$s['civs'][0]['active']){$available=choices($s['civs'][0]['done'],true);if($available)$s=command($s,0,'research',['id'=>$available[0]['id']]);}$saved=json_decode(json_encode($s),true);$a=command($s,0,'turn',[]);$b=command($saved,0,'turn',[]);if($a!==$b)throw new RuntimeException('Fortsetzung nach Laden unterscheidet sich.');$checks++;
 $view=playerView($s);$rows[]=['seed'=>$seed,'generationMs'=>round($generation*1000,2),'twelveRoundsMs'=>round($rounds*1000,2),'turn'=>$s['turn'],'cities'=>count($s['cities']),'stateBytes'=>strlen(json_encode($s)),'viewBytes'=>strlen(json_encode($view))];unset($s,$saved,$a,$b,$view);
}
$report=['passed'=>true,'checks'=>$checks,'seeds'=>$rows,'peakBytes'=>memory_get_peak_usage(true),'php'=>PHP_VERSION,'os'=>PHP_OS_FAMILY,'scope'=>'Lokaler CLI-Test, keine Browser-Bildzeiten und kein Zielhosting-Test.'];file_put_contents(__DIR__.'/../nachweise/zylinder-profil.json',json_encode($report,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE));echo "$checks grosse Runden-/Ladeprüfungen bestanden.\n";
