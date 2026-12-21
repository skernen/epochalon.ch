<?php
declare(strict_types=1);
foreach(array_slice($argv,1) as $name){
    if(!preg_match('/^[a-z-]+$/D',$name))throw new RuntimeException('Ungültiger Testname.');
    $out=[];exec(escapeshellarg(PHP_BINARY).' '.escapeshellarg(dirname(__DIR__).'/tests/'.$name.'.php').' 2>&1',$out,$code);
    echo $name.': '.($code===0?end($out):implode("\n",array_slice($out,-18)))."\n";
    if($code!==0)exit($code);
}
