<?php
declare(strict_types=1);
$root=dirname(__DIR__);$examples=json_decode(file_get_contents($root.'/nachweise/naturkuesten-vorschau.json'),true,512,JSON_THROW_ON_ERROR);$images=[];$im=imagecreatetruecolor(1160,720);imagefill($im,0,0,imagecolorallocate($im,25,39,43));
foreach($examples as $i=>$example){$ox=20+($i%3)*380;$oy=18+intdiv($i,3)*350;imagestring($im,5,$ox,$oy,$example['label'],imagecolorallocate($im,235,229,208));
 foreach($example['cells'] as $cell)foreach($cell['keys'] as $key){$images[$key]??=imagecreatefrompng($root.'/spiel/assets/'.$key.'.png');imagecopyresampled($im,$images[$key],$ox+$cell['x']*72,$oy+32+$cell['y']*72,0,0,72,72,256,256);}
}
imagepng($im,$root.'/nachweise/naturkuesten-vorschau.png');echo "Küsten-/Wüstenvorschau aus produktiven Masken erstellt.\n";
