<?php
declare(strict_types=1);
$root=dirname(__DIR__);$im=imagecreatetruecolor(1000,1100);imagefill($im,0,0,imagecolorallocate($im,230,222,201));$ink=imagecolorallocate($im,30,47,48);$kinds=['rail','electric','power','data','irrigation','canal'];$masks=[0,1,5,17,85,255];
foreach($kinds as $row=>$kind)foreach($masks as $col=>$mask){if(!in_array($kind,['rail','electric'],true))$mask&=85;$key='net-'.$kind.'-'.$mask;$x=10+$col*165;$y=10+$row*150;$bg=imagecolorallocate($im,$col%2?34:199,$col%2?48:194,$col%2?52:173);imagefilledrectangle($im,$x,$y,$x+145,$y+120,$bg);$sprite=imagecreatefrompng($root.'/spiel/assets/'.$key.'.png');imagecopyresampled($im,$sprite,$x+12,$y+3,0,0,120,120,256,256);imagestring($im,2,$x,$y+125,$key,$ink);imagedestroy($sprite);}
foreach(['edge-coast-corner-170','edge-sand-85','edge-snow-85'] as $i=>$key){$x=10+$i*325;$y=920;$sprite=imagecreatefrompng($root.'/spiel/assets/'.$key.'.png');imagecopyresampled($im,$sprite,$x,$y,0,0,145,145,256,256);imagestring($im,2,$x,$y+150,$key,$ink);}
imagepng($im,$root.'/nachweise/netze-kontakt.png');echo "nachweise/netze-kontakt.png\n";
