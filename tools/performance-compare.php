<?php
declare(strict_types=1);
$root=dirname(__DIR__);$baseline=$argv[1]??$root.'/dist/upload-C-20261216-154441/spiel/private';$samples=[];
foreach(['early','late'] as $scenario)foreach(range(1,3) as $iteration)foreach(['before'=>$baseline,'after'=>$root.'/spiel/private'] as $version=>$source){
 $file=$root.'/nachweise/performance-'.$scenario.'-'.$version.'-'.$iteration.'.json';$out=[];
 exec(escapeshellarg(PHP_BINARY).' '.escapeshellarg(__DIR__.'/performance-profile.php').' measure '.$scenario.' '.escapeshellarg($file).' '.escapeshellarg($source).' 2>&1',$out,$code);
 if($code)throw new RuntimeException(implode("\n",$out));$samples[$scenario][$iteration][$version]=json_decode(file_get_contents($file),true,512,JSON_THROW_ON_ERROR);echo "$scenario $iteration $version fertig\n";
}
$result=['samplesPerVersion'=>3,'world'=>'160 × 100, Seed 2027, drei Zivilisationen','environment'=>['php'=>PHP_VERSION,'os'=>PHP_OS_FAMILY],'scenarios'=>[]];
foreach($samples as $scenario=>$runs){foreach($runs as $pair)foreach(['stateSha256','aiSha256','commandSha256','viewSha256'] as $field)if($pair['before'][$field]!==$pair['after'][$field])throw new RuntimeException('Abweichendes Ergebnis: '.$scenario.' '.$field);
 $entry=['identicalResults'=>true,'medianMs'=>[]];foreach(['before','after'] as $version){foreach(array_keys($runs[1][$version]['measurementsMs']) as $field){$values=array_map(fn($run)=>$run[$version]['measurementsMs'][$field],$runs);sort($values);$entry['medianMs'][$version][$field]=$values[1];}$entry['peakBytes'][$version]=max(array_map(fn($run)=>$run[$version]['peakBytes'],$runs));}$result['scenarios'][$scenario]=$entry;
}
file_put_contents($root.'/nachweise/performance-vergleich.json',json_encode($result,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE));echo json_encode($result,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE)."\n";
