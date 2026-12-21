<?php
declare(strict_types=1);
require __DIR__.'/../spiel/private/rules.php';
$dir=dirname(__DIR__).'/spiel/assets/';$source=imagecreatefrompng($dir.'future-source.png');
$ids=array_keys(futureRules()+extractionRules());
function cleanAtlasFragments(GdImage $im):void {
    $size=imagesx($im);$seen=[];$clear=imagecolorallocatealpha($im,0,0,0,127);
    for($y=0;$y<$size;$y++)for($x=0;$x<$size;$x++){$key=$y*$size+$x;if(isset($seen[$key])||((imagecolorat($im,$x,$y)>>24)&127)>115)continue;$queue=[$key];$seen[$key]=true;
        for($i=0;$i<count($queue);$i++){$k=$queue[$i];$px=$k%$size;$py=intdiv($k,$size);foreach([[$px-1,$py],[$px+1,$py],[$px,$py-1],[$px,$py+1]] as [$nx,$ny]){if($nx<0||$ny<0||$nx>=$size||$ny>=$size)continue;$n=$ny*$size+$nx;if(isset($seen[$n])||((imagecolorat($im,$nx,$ny)>>24)&127)>115)continue;$seen[$n]=true;$queue[]=$n;}}
        if(count($queue)<$size*$size*.004)foreach($queue as $k)imagesetpixel($im,$k%$size,intdiv($k,$size),$clear);
    }
}
$manifest=json_decode(file_get_contents($dir.'manifest.json'),true,512,JSON_THROW_ON_ERROR);
$manifest['assets']=array_values(array_filter($manifest['assets'],fn($a)=>!in_array($a['contentId']??null,$ids,true)&&$a['key']!=='city-future'));
foreach($ids as $cell=>$id){
    $rule=gameRules()[$id];$size=$rule['type']==='B'?512:256;
    $im=imagecreatetruecolor($size,$size);imagealphablending($im,false);imagesavealpha($im,true);$clear=imagecolorallocatealpha($im,0,0,0,127);imagefill($im,0,0,$clear);
    $x=(int)round(($cell%6)*imagesx($source)/6);$y=(int)round(intdiv($cell,6)*imagesy($source)/5);
    $right=(int)round(($cell%6+1)*imagesx($source)/6);$bottom=(int)round((intdiv($cell,6)+1)*imagesy($source)/5);
    imagecopyresampled($im,$source,8,8,$x,$y,$size-16,$size-16,$right-$x,$bottom-$y);
    for($py=0;$py<$size;$py++)for($px=0;$px<$size;$px++)if(((imagecolorat($im,$px,$py)>>24)&127)>115)imagesetpixel($im,$px,$py,$clear);
    if(in_array($id,['W9-B1','W10-B1'],true))imagefilledrectangle($im,0,(int)($size*.88),$size-1,$size-1,$clear);
    if(in_array($id,['B16-B1','V16-B2'],true))imagefilledrectangle($im,0,0,$size-1,(int)($size*.08),$clear);
    if($id==='V15-Z1')imagefilledrectangle($im,0,0,(int)($size*.04),$size-1,$clear);
    cleanAtlasFragments($im);$file='content-'.$id.'.png';imagepng($im,$dir.$file);imagedestroy($im);
    $manifest['assets'][]=['key'=>'content-'.$id,'contentId'=>$id,'source'=>'future-source.png','file'=>$file,'atlas'=>null,'rect'=>[0,0,$size,$size],'width'=>$size,'height'=>$size,'anchor'=>[.5,.85],'layer'=>$rule['scope'],'variant'=>1,'license'=>'Eigene KI-Malerei','origin'=>'OpenAI imagegen; PHP GD Export; 2026-12-15'];
}
$im=imagecreatetruecolor(512,512);imagealphablending($im,false);imagesavealpha($im,true);imagefill($im,0,0,imagecolorallocatealpha($im,0,0,0,127));
$x=(int)round(imagesx($source)/6);$y=(int)round(4*imagesy($source)/5);imagecopyresampled($im,$source,8,8,$x,$y,496,496,(int)round(imagesx($source)/6),(int)round(imagesy($source)/5));for($py=0;$py<512;$py++)for($px=0;$px<512;$px++)if(((imagecolorat($im,$px,$py)>>24)&127)>115)imagesetpixel($im,$px,$py,imagecolorallocatealpha($im,0,0,0,127));imagealphablending($im,true);$old=imagecreatefrompng($dir.'village.png');imagecopyresampled($im,$old,8,350,0,0,150,150,imagesx($old),imagesy($old));imagedestroy($old);imagepng($im,$dir.'city-future.png');imagedestroy($im);
$manifest['assets'][]=['key'=>'city-future','contentId'=>null,'source'=>'future-source.png + village.png','file'=>'city-future.png','atlas'=>null,'rect'=>[0,0,512,512],'width'=>512,'height'=>512,'anchor'=>[.5,.85],'layer'=>'city','variant'=>7,'license'=>'Eigene KI-Malerei mit eigener Komposition','origin'=>'OpenAI imagegen und PHP GD; 2026-12-15'];
$manifest['version']=7;file_put_contents($dir.'manifest.json',json_encode($manifest,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES));
echo count($ids)." Zukunft-Motive mit Alphakanal exportiert.\n";
