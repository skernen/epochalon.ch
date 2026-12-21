<?php
require __DIR__.'/../spiel/private/rules.php';
$dir=dirname(__DIR__);$im=imagecreatetruecolor(1200,1300);$light=imagecolorallocate($im,235,229,208);$dark=imagecolorallocate($im,28,40,48);$ink=imagecolorallocate($im,20,20,20);imagefill($im,0,0,$light);
$keys=array_map(fn($id)=>'content-'.$id,array_keys(futureRules()+extractionRules()));$keys[]='city-future';
foreach($keys as $i=>$key){$x=($i%6)*200;$y=intdiv($i,6)*260;imagefilledrectangle($im,$x,$y+22,$x+99,$y+259,$dark);$src=imagecreatefrompng($dir.'/spiel/assets/'.$key.'.png');imagecopyresampled($im,$src,$x+3,$y+28,0,0,194,226,imagesx($src),imagesy($src));imagestring($im,3,$x+4,$y+4,str_replace('content-','',$key),$ink);imagedestroy($src);}
if(!is_dir($dir.'/nachweise'))mkdir($dir.'/nachweise');imagepng($im,$dir.'/nachweise/zukunft-kontakt.png');
