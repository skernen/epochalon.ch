<?php
declare(strict_types=1);
require_once __DIR__.'/small-world.php';
require __DIR__.'/../spiel/private/engine.php';require __DIR__.'/../spiel/private/state-validation.php';
$checks=0;$report=[];$start=microtime(true);$stepTimes=[];$limit=(int)($argv[1]??240);if($limit<1||$limit>1000)throw new RuntimeException('Rundenzahl muss zwischen 1 und 1000 liegen.');
foreach(['easy','normal','hard'] as $difficulty){
 $s=smallGame(601,$difficulty);$previous=[];$turnStart=0;
 for($round=0;$round<$limit;$round++){
  aiOrders($s,0);$s=command($s,0,'beginTurn',[]);while($s['phase']==='ai'){$began=hrtime(true);$s=command($s,0,'continueTurn',[]);$stepTimes[]=(hrtime(true)-$began)/1000000;}
  if(($round+1)%60===0)echo $difficulty.': '.($round+1)." Runden geprüft\n";
  validateGameState($s);$checks++;
  foreach($s['civs'] as $slot=>$c){if(array_sum($c['budget'])!==100||count($c['done'])!==count(array_unique($c['done']))||count(choices($c['done'],true))>8)throw new RuntimeException('Haushalt oder Forschung verletzt.');$checks++;
   if(isset($previous[$slot])&&count($c['done'])<$previous[$slot])throw new RuntimeException('Forschung geht verloren.');$previous[$slot]=count($c['done']);
  }
  foreach($s['cities'] as $city){if($city['population']<1||$city['food']<0||count($city['worked'])!==count(array_unique($city['worked']))||count($city['worked'])+$city['specialists']>($city['workPopulation']??$city['population']))throw new RuntimeException('Feld-/Bevölkerungsabrechnung verletzt: '.json_encode(['difficulty'=>$difficulty,'turn'=>$s['turn'],'city'=>$city]));$checks++;}
  if($round%40===0){$copy=json_decode(json_encode($s,JSON_THROW_ON_ERROR),true,512,JSON_THROW_ON_ERROR);$before=$s;playerView($s,0);if($s!==$before)throw new RuntimeException('Ansicht verändert Wirtschaft.');aiOrders($s,0);aiOrders($copy,0);if($s!==$copy)throw new RuntimeException('KI unterscheidet sich nach Laden.');$checks++;}
 }
 $cities=[];foreach($s['civs'] as $slot=>$c)$cities[]=['slot'=>$slot,'discoveries'=>count($c['done']),'era'=>$c['era'],'money'=>$c['money'],'cities'=>count(array_filter($s['cities'],fn($city)=>$city['owner']===$slot))];
 $report[$difficulty]=['turn'=>$s['turn'],'civilizations'=>$cities,'tradeRoutes'=>count($s['trade']),'railFields'=>count(array_filter($s['tiles'],fn($t)=>in_array('B10-I1',$t['improvements'],true)||in_array('B13-I1',$t['improvements'],true))),'resourceFields'=>count(array_filter($s['tiles'],fn($t)=>$t['mine']))];echo $difficulty.': Runde '.$s['turn']." abgeschlossen.\n";
}
sort($stepTimes);$report['maxStepMs']=round(max($stepTimes),2);$report['p95StepMs']=round($stepTimes[(int)floor((count($stepTimes)-1)*.95)],2);$report['checks']=$checks;$report['seconds']=round(microtime(true)-$start,2);$report['peakBytes']=memory_get_peak_usage(true);file_put_contents(__DIR__.'/../nachweise/balance.json',json_encode($report,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE));echo "$checks Langzeit-/Profilprüfungen bestanden.\n";
