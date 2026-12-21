<?php
declare(strict_types=1);
$dir=dirname(__DIR__).'/spiel/assets/';$src=imagecreatefrompng($dir.'terrain-source.png');$w=imagesx($src)/3;$h=imagesy($src)/3;$keys=['grass','steppe','sand','tundra','snow','ice','marsh','shallow','water'];
$m=json_decode(ltrim(file_get_contents($dir.'manifest.json'),"\xEF\xBB\xBF"),true,512,JSON_THROW_ON_ERROR);$m['assets']=array_values(array_filter($m['assets'],fn($a)=>!str_starts_with($a['key'],'terrain-')));
foreach($keys as $i=>$key){$im=imagecreatetruecolor(256,256);imagecopyresampled($im,$src,0,0,(int)(($i%3)*$w+3),(int)(floor($i/3)*$h+3),256,256,(int)$w-6,(int)$h-6);
// Match opposing edges with a narrow symmetric blend; seams still require visual review.
foreach([0,1] as $axis)for($a=0;$a<256;$a++)for($b=0;$b<12;$b++){$x1=$axis?$a:$b;$y1=$axis?$b:$a;$x2=$axis?$a:255-$b;$y2=$axis?255-$b:$a;$c1=imagecolorat($im,$x1,$y1);$c2=imagecolorat($im,$x2,$y2);$weight=(12-$b)/24;$mix=function($a,$b,$w){$r=(int)((($a>>16)&255)*(1-$w)+(($b>>16)&255)*$w);$g=(int)((($a>>8)&255)*(1-$w)+(($b>>8)&255)*$w);$bl=(int)(($a&255)*(1-$w)+($b&255)*$w);return ($r<<16)|($g<<8)|$bl;};imagesetpixel($im,$x1,$y1,$mix($c1,$c2,$weight));imagesetpixel($im,$x2,$y2,$mix($c2,$c1,$weight));}
imagepng($im,$dir.'terrain-'.$key.'.png');$m['assets'][]=['key'=>'terrain-'.$key,'contentId'=>$key,'source'=>'terrain-source.png','file'=>'terrain-'.$key.'.png','atlas'=>null,'rect'=>[0,0,256,256],'width'=>256,'height'=>256,'anchor'=>[0,0],'layer'=>'ground','variant'=>1,'license'=>'KI-generierte eigene Projektgrafik','origin'=>'OpenAI imagegen; 2026-12-14'];}
file_put_contents($dir.'manifest.json',json_encode($m,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES));
