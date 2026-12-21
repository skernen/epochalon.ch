<?php
declare(strict_types=1);
require __DIR__.'/../spiel/private/backup.php';
$rows=array_map(fn($i)=>['id'=>$i,'state'=>str_repeat('x',100)],range(1,70));$batches=iterator_to_array(backupBatches($rows,100000));if(array_map('count',$batches)!==[32,32,6]||array_merge(...$batches)!==$rows)throw new RuntimeException('Zeilenlimit oder Reihenfolge falsch.');
$batches=iterator_to_array(backupBatches($rows,500));foreach($batches as $batch)if(array_sum(array_map('backupRowBytes',$batch))>500)throw new RuntimeException('Bytebudget überschritten.');
$large=[['state'=>str_repeat('x',1000)],['state'=>'klein']];$batches=iterator_to_array(backupBatches($large,500));if(count($batches)!==2||$batches[0]!==[$large[0]]||iterator_to_array(backupBatches([],500))!==[])throw new RuntimeException('Einzelner grosser Spielstand oder Leermenge falsch.');
echo "Sicherungsbatches: Bytebudget, Zeilenlimit, Reihenfolge, grosse Einzelzeile und Leermenge bestanden.\n";
