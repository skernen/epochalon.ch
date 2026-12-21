<?php
declare(strict_types=1);
require __DIR__.'/../spiel/private/engine.php';require __DIR__.'/../spiel/private/graphics-fixture.php';
if(($argv[1]??null)==='--expect-low-memory'){try{graphicsTestWorld();}catch(RuntimeException $e){if(str_contains($e->getMessage(),'128M')){echo "Zu knappes PHP-Limit führt vor Weltaufbau zu konkreter Hosting-Abhilfe.\n";exit; }throw $e;}throw new RuntimeException('Niedriges Speicherlimit wurde nicht erkannt.');}
$s=graphicsTestWorld();if($s['w']!==200||$s['h']!==120||count($s['tiles'])!==24000||count($s['civs'][0]['visible'])!==24000||$s['tiles'][23999]['x']!==199||$s['tiles'][23999]['y']!==119)throw new RuntimeException('Belastungswelt unvollständig.');
$json=json_encode($s,JSON_THROW_ON_ERROR);if(!str_contains($json,'"graphicsTest"')||isset($s['seed'],$s['rng']))throw new RuntimeException('Grafikdiagnose ungültig.');
$report=json_encode(['world'=>[200,120],'php'=>PHP_VERSION,'memoryLimit'=>ini_get('memory_limit'),'peakBytesIncludingJson'=>memory_get_peak_usage(true),'jsonBytes'=>strlen($json),'generationMs'=>$s['graphicsTest']['generationMs'],'noDatabaseRequired'=>true],JSON_PRETTY_PRINT|JSON_THROW_ON_ERROR)."\n";if(isset($argv[1]))file_put_contents($argv[1],$report);echo $report;
