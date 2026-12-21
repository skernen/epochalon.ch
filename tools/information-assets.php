<?php
declare(strict_types=1);
require __DIR__.'/../spiel/private/rules.php';
$dir=dirname(__DIR__).'/spiel/assets/';$source=imagecreatefrompng($dir.'information-source.png');
$ids=array_keys(informationRules());
function atlasCuts(GdImage $im,bool $vertical):array{$length=$vertical?imagesx($im):imagesy($im);$across=$vertical?imagesy($im):imagesx($im);$cuts=[0];for($part=1;$part<5;$part++){$best=(int)round($part*$length/5);$score=-1;for($pos=(int)($best-$length*.025);$pos<=(int)($part*$length/5+$length*.025);$pos++){$n=0;for($a=8;$a<$across-8;$a+=8){$c=$vertical?imagecolorat($im,$pos,$a):imagecolorat($im,$a,$pos);$r=($c>>16)&255;$g=($c>>8)&255;$b=$c&255;if($r>140&&$r<228&&abs($r-$g)<6&&abs($g-$b)<6)$n++;}if($n>$score){$score=$n;$best=$pos;}}$cuts[]=$best;}$cuts[]=$length;return $cuts;}
$columns=atlasCuts($source,true);$rows=atlasCuts($source,false);
function cleanAtlasFragments(GdImage $im):void {
    $size=imagesx($im);$seen=[];$clear=imagecolorallocatealpha($im,0,0,0,127);
    for($y=0;$y<$size;$y++)for($x=0;$x<$size;$x++){$key=$y*$size+$x;if(isset($seen[$key])||((imagecolorat($im,$x,$y)>>24)&127)>115)continue;$queue=[$key];$seen[$key]=true;
        for($i=0;$i<count($queue);$i++){$k=$queue[$i];$px=$k%$size;$py=intdiv($k,$size);foreach([[$px-1,$py],[$px+1,$py],[$px,$py-1],[$px,$py+1]] as [$nx,$ny]){if($nx<0||$ny<0||$nx>=$size||$ny>=$size)continue;$n=$ny*$size+$nx;if(isset($seen[$n])||((imagecolorat($im,$nx,$ny)>>24)&127)>115)continue;$seen[$n]=true;$queue[]=$n;}}
        if(count($queue)<$size*$size*.004)foreach($queue as $k)imagesetpixel($im,$k%$size,intdiv($k,$size),$clear);
    }
}
$manifest=json_decode(file_get_contents($dir.'manifest.json'),true,512,JSON_THROW_ON_ERROR);
$manifest['assets']=array_values(array_filter($manifest['assets'],fn($a)=>!in_array($a['contentId']??null,$ids,true)&&$a['key']!=='city-information'));
foreach($ids as $cell=>$id){
    $rule=gameRules()[$id];$size=$rule['type']==='B'?512:256;
    $im=imagecreatetruecolor($size,$size);imagealphablending($im,false);imagesavealpha($im,true);$clear=imagecolorallocatealpha($im,0,0,0,127);imagefill($im,0,0,$clear);
    $x=$columns[$cell%5];$y=$rows[intdiv($cell,5)];
    $right=$columns[$cell%5+1];$bottom=$rows[intdiv($cell,5)+1];
    imagecopyresampled($im,$source,8,8,$x+4,$y+4,$size-16,$size-16,$right-$x-8,$bottom-$y-8);
    for($py=0;$py<$size;$py++)for($px=0;$px<$size;$px++)if(((imagecolorat($im,$px,$py)>>24)&127)>115)imagesetpixel($im,$px,$py,$clear);
    if(in_array($id,['W9-B1','W10-B1'],true))imagefilledrectangle($im,0,(int)($size*.88),$size-1,$size-1,$clear);
    removeWhiteBackground($im);cleanAtlasFragments($im);$file='content-'.$id.'.png';imagepng($im,$dir.$file);imagedestroy($im);
    $manifest['assets'][]=['key'=>'content-'.$id,'contentId'=>$id,'source'=>'information-source.png','file'=>$file,'atlas'=>null,'rect'=>[0,0,$size,$size],'width'=>$size,'height'=>$size,'anchor'=>[.5,.85],'layer'=>$rule['scope'],'variant'=>1,'license'=>'Eigene KI-Malerei','origin'=>'OpenAI imagegen; PHP GD Export; 2026-12-15'];
}
$im=imagecreatetruecolor(512,512);imagealphablending($im,false);imagesavealpha($im,true);imagefill($im,0,0,imagecolorallocatealpha($im,0,0,0,127));
$x=$columns[0];$y=$rows[4];imagecopyresampled($im,$source,8,8,$x+4,$y+4,496,496,$columns[1]-$x-8,$rows[5]-$y-8);for($py=0;$py<512;$py++)for($px=0;$px<512;$px++)if(((imagecolorat($im,$px,$py)>>24)&127)>115)imagesetpixel($im,$px,$py,imagecolorallocatealpha($im,0,0,0,127));removeWhiteBackground($im);imagealphablending($im,true);$old=imagecreatefrompng($dir.'village.png');imagecopyresampled($im,$old,8,350,0,0,150,150,imagesx($old),imagesy($old));imagedestroy($old);imagepng($im,$dir.'city-information.png');imagedestroy($im);
$manifest['assets'][]=['key'=>'city-information','contentId'=>null,'source'=>'information-source.png + village.png','file'=>'city-information.png','atlas'=>null,'rect'=>[0,0,512,512],'width'=>512,'height'=>512,'anchor'=>[.5,.85],'layer'=>'city','variant'=>6,'license'=>'Eigene KI-Malerei mit eigener Komposition','origin'=>'OpenAI imagegen und PHP GD; 2026-12-15'];
$manifest['version']=6;file_put_contents($dir.'manifest.json',json_encode($manifest,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES));
echo count($ids)." Informationszeitalter-Motive mit Alphakanal exportiert.\n";

function removeWhiteBackground(GdImage $im):void{$w=imagesx($im);$h=imagesy($im);$seen=[];$queue=[];for($x=0;$x<$w;$x++){$queue[]=$x;$queue[]=($h-1)*$w+$x;}for($y=0;$y<$h;$y++){$queue[]=$y*$w;$queue[]=$y*$w+$w-1;}$clear=imagecolorallocatealpha($im,0,0,0,127);for($i=0;$i<count($queue);$i++){$k=$queue[$i];if(isset($seen[$k]))continue;$seen[$k]=true;$x=$k%$w;$y=intdiv($k,$w);$c=imagecolorat($im,$x,$y);$alpha=($c>>24)&127;if($alpha<115&&!(($c>>16&255)>229&&($c>>8&255)>229&&($c&255)>229))continue;imagesetpixel($im,$x,$y,$clear);if($x>0)$queue[]=$k-1;if($x<$w-1)$queue[]=$k+1;if($y>0)$queue[]=$k-$w;if($y<$h-1)$queue[]=$k+$w;}}
