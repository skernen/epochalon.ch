<?php
declare(strict_types=1);
$dir=dirname(__DIR__).'/spiel/assets/';$m=json_decode(file_get_contents($dir.'manifest.json'),true,512,JSON_THROW_ON_ERROR);
$m['version']=8;$m['assets']=array_values(array_filter($m['assets'],fn($a)=>!str_starts_with($a['key'],'net-')&&!str_starts_with($a['key'],'edge-')));
$dirs=[[0,-1,1],[1,-1,2],[1,0,4],[1,1,8],[0,1,16],[-1,1,32],[-1,0,64],[-1,-1,128]];
$blank=function(int $w=256,int $h=256){$im=imagecreatetruecolor($w,$h);imagealphablending($im,false);imagesavealpha($im,true);imagefill($im,0,0,imagecolorallocatealpha($im,0,0,0,127));return $im;};
$sheets=[];$frames=[];$slot=0;
$save=function($im,string $key,string $layer)use($dir,&$m,&$sheets,&$frames,&$slot,$blank){
 imagepng($im,$dir.$key.'.png');$page=intdiv($slot,225);$cell=$slot%225;$x=($cell%15)*132+2;$y=intdiv($cell,15)*132+2;
 if(!isset($sheets[$page])){$sheets[$page]=$blank(1980,1980);$frames[$page]=[];}
 $small=$blank(128,128);imagecopyresampled($small,$im,0,0,0,0,128,128,256,256);imagecopy($sheets[$page],$small,$x,$y,0,0,128,128);
 for($dy=-2;$dy<130;$dy++)for($dx=-2;$dx<130;$dx++)if($dx<0||$dx>=128||$dy<0||$dy>=128)imagesetpixel($sheets[$page],$x+$dx,$y+$dy,imagecolorat($small,max(0,min(127,$dx)),max(0,min(127,$dy))));
 $frames[$page][$key]=['frame'=>['x'=>$x,'y'=>$y,'w'=>128,'h'=>128],'rotated'=>false,'trimmed'=>false,'spriteSourceSize'=>['x'=>0,'y'=>0,'w'=>128,'h'=>128],'sourceSize'=>['w'=>128,'h'=>128]];
 $m['assets'][]=['key'=>$key,'contentId'=>$key,'source'=>'tools/network-assets.php','file'=>$key.'.png','atlas'=>'connections-'.$page.'.png','rect'=>[$x,$y,128,128],'width'=>256,'height'=>256,'anchor'=>[0,0],'layer'=>$layer,'variant'=>8,'license'=>'Eigene technische Grafik','origin'=>'PHP GD, eigene Anschlussformen mit gemalten Terraintexturen'];$slot++;imagedestroy($small);imagedestroy($im);
};
foreach(['rail','electric','power','data','irrigation','canal'] as $kind)for($mask=0;$mask<256;$mask++){
 if(!in_array($kind,['rail','electric'],true)&&($mask&170))continue;$im=$blank();imagealphablending($im,true);
 if($mask===0){
  if(in_array($kind,['rail','electric'],true)){imagesetthickness($im,4);$steel=imagecolorallocate($im,91,96,89);imageline($im,122,103,122,153,$steel);imageline($im,135,103,135,153,$steel);$stop=imagecolorallocate($im,119,85,54);imageline($im,115,105,142,105,$stop);imageline($im,115,151,142,151,$stop);}
  elseif(in_array($kind,['canal','irrigation'],true)){imagefilledellipse($im,128,128,$kind==='canal'?36:16,$kind==='canal'?36:16,imagecolorallocate($im,121,126,80));imagefilledellipse($im,128,128,$kind==='canal'?26:10,$kind==='canal'?26:10,imagecolorallocate($im,78,153,166));}
 }
 foreach($dirs as [$dx,$dy,$bit])if($mask&$bit){$length=sqrt($dx*$dx+$dy*$dy);$px=-$dy/$length;$py=$dx/$length;$endX=128+$dx*140;$endY=128+$dy*140;
  if(in_array($kind,['rail','electric'],true)){
   imagesetthickness($im,5);$wood=imagecolorallocate($im,104,82,58);for($d=0;$d<194;$d+=15){$cx=128+$dx/$length*$d;$cy=128+$dy/$length*$d;imageline($im,(int)($cx+$px*13),(int)($cy+$py*13),(int)($cx-$px*13),(int)($cy-$py*13),$wood);}
   foreach([-7,7] as $offset){imagesetthickness($im,4);imageline($im,(int)(128+$px*$offset),(int)(128+$py*$offset),(int)($endX+$px*$offset),(int)($endY+$py*$offset),imagecolorallocate($im,55,63,64));imagesetthickness($im,1);imageline($im,(int)(128+$px*($offset-1)),(int)(128+$py*($offset-1)),(int)($endX+$px*($offset-1)),(int)($endY+$py*($offset-1)),imagecolorallocate($im,187,192,178));}
   if($kind==='electric'){imagesetthickness($im,2);imageline($im,128,120,$endX,$endY-8,imagecolorallocate($im,205,157,66));}
  }elseif(in_array($kind,['power','data'],true)){
   imagesetthickness($im,$kind==='power'?3:5);$c=$kind==='power'?[73,64,51]:[54,131,148];imageline($im,128,128,$endX,$endY,imagecolorallocate($im,...$c));
  }else{foreach([[$kind==='canal'?38:16,[121,126,80]],[$kind==='canal'?28:10,[78,153,166]],[$kind==='canal'?14:4,[51,116,144]]] as [$width,$rgb]){imagesetthickness($im,$width);imageline($im,128,128,$endX,$endY,imagecolorallocate($im,...$rgb));imagefilledellipse($im,128,128,$width,$width,imagecolorallocate($im,...$rgb));}}
 }
 if($kind==='power'){$pole=imagecolorallocate($im,119,98,66);imagesetthickness($im,5);imageline($im,128,130,128,103,$pole);imageline($im,115,106,141,106,$pole);}
 if($kind==='data')imagefilledellipse($im,128,128,9,9,imagecolorallocate($im,126,185,188));
 $save($im,'net-'.$kind.'-'.$mask,'infrastructure');
}
$water=imagecreatefrompng($dir.'terrain-shallow.png');$sand=imagecreatefrompng($dir.'terrain-sand.png');$snow=imagecreatefrompng($dir.'terrain-snow.png');
foreach(['coast-corner','sand','snow'] as $kind)for($n=0;$n<16;$n++){
 $mask=$kind==='coast-corner'?((($n&1)?2:0)|(($n&2)?8:0)|(($n&4)?32:0)|(($n&8)?128:0)):((($n&1)?1:0)|(($n&2)?4:0)|(($n&4)?16:0)|(($n&8)?64:0));$im=$blank();
 for($y=0;$y<256;$y++)for($x=0;$x<256;$x++){
  if($kind==='coast-corner'){$distance=1000;foreach([[2,255,0],[8,255,255],[32,0,255],[128,0,0]] as [$bit,$cx,$cy])if($mask&$bit)$distance=min($distance,sqrt(($x-$cx)**2+($y-$cy)**2));if($distance>49)continue;$texture=$distance<32?$water:$sand;$alpha=(int)(max(0,$distance-41)*127/8);
  }else{$distance=1000;if($mask&1)$distance=min($distance,$y);if($mask&4)$distance=min($distance,255-$x);if($mask&16)$distance=min($distance,255-$y);if($mask&64)$distance=min($distance,$x);$edge=22+3*sin(($x+$y)*.07);if($distance>$edge)continue;$texture=$kind==='sand'?$sand:$snow;$alpha=(int)(127*max(0,$distance-4)/max(1,$edge-4));}
  $rgb=imagecolorat($texture,$x,$y);imagesetpixel($im,$x,$y,imagecolorallocatealpha($im,($rgb>>16)&255,($rgb>>8)&255,$rgb&255,min(127,$alpha)));
 }
 $save($im,'edge-'.$kind.'-'.$mask,'transition');
}
foreach($sheets as $page=>$im){imagepng($im,$dir.'connections-'.$page.'.png');file_put_contents($dir.'connections-'.$page.'.json',json_encode(['frames'=>$frames[$page],'meta'=>['image'=>'connections-'.$page.'.png','format'=>'RGBA8888','size'=>['w'=>1980,'h'=>1980],'scale'=>'1']],JSON_UNESCAPED_SLASHES));imagedestroy($im);}
file_put_contents($dir.'manifest.json',json_encode($m,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES));echo "$slot Anschluss-/Randmotive in ".count($sheets)." Atlanten exportiert.\n";
