<?php
declare(strict_types=1);
// Derived display fixture only; never writes a game or account.
function graphicsTestWorld():array {
    $limit=trim((string)ini_get('memory_limit'));if(preg_match('/^([0-9]+)([KMG]?)$/iD',$limit,$match)){$bytes=(int)$match[1]*(1024**([''=>0,'K'=>1,'M'=>2,'G'=>3][strtoupper($match[2])]));if($bytes>0&&$bytes<128*1024*1024)throw new RuntimeException('Für die grosse Grafiktestwelt memory_limit im Hosting-Panel auf mindestens 128M setzen. Gespeicherte Partien werden nicht verändert.');}
    $started=microtime(true);$s=createGame(2027,'normal',['w'=>32,'h'=>20,'wrapX'=>false]);$s=command($s,0,'found',['unit'=>1]);$s['cities'][0]['buildings']=['B16-B1','H16-B1','W16-B1','G15-B1','V13-B2'];$s['civs'][0]['era']=7;
    $source=$s['tiles'];$s['tiles']=[];$s['w']=200;$s['h']=120;
    for($y=0;$y<120;$y++)for($x=0;$x<200;$x++){$t=$source[($y%20)*32+$x%32];$t['x']=$x;$t['y']=$y;$t['owner']=null;$s['tiles'][]=$t;}
    $s['civs'][0]['visible']=array_fill(0,24000,true);$s['civs'][0]['seen']=array_fill(0,24000,true);$s=playerView($s);unset($s['civs'][0]['memory'],$s['civs'][0]['seen']);
    $manifest=__DIR__.'/package-manifest.json';$package=json_decode(file_get_contents($manifest),true,512,JSON_THROW_ON_ERROR);
    $s['graphicsTest']=['packageVersion'=>$package['version'],'gameManifestSha256'=>hash_file('sha256',$manifest),'php'=>PHP_VERSION,'memoryLimit'=>ini_get('memory_limit'),'peakBytesBeforeJson'=>memory_get_peak_usage(true),'generationMs'=>round((microtime(true)-$started)*1000,2),'description'=>'Wiederholte Generatorlandschaft, beispielhafte Ortsbauten; keine gespeicherte Partie.'];return $s;
}
