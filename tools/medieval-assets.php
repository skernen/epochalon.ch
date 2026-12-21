<?php
declare(strict_types=1);
require __DIR__.'/../spiel/private/rules.php';
$dir=dirname(__DIR__).'/spiel/assets/';$source=imagecreatefrompng($dir.'medieval-source.png');
$ids=array_keys(medievalRules());
$manifest=json_decode(file_get_contents($dir.'manifest.json'),true,512,JSON_THROW_ON_ERROR);
$manifest['assets']=array_values(array_filter($manifest['assets'],fn($a)=>!in_array($a['contentId']??null,$ids,true)&&$a['key']!=='city-medieval'));
foreach($ids as $cell=>$id){
    $rule=gameRules()[$id];$size=$rule['type']==='B'?512:256;
    $im=imagecreatetruecolor($size,$size);imagealphablending($im,false);imagesavealpha($im,true);$clear=imagecolorallocatealpha($im,0,0,0,127);imagefill($im,0,0,$clear);
    $x=(int)round(($cell%5)*imagesx($source)/5);$y=(int)round(intdiv($cell,5)*imagesy($source)/4);
    $right=(int)round(($cell%5+1)*imagesx($source)/5);$bottom=(int)round((intdiv($cell,5)+1)*imagesy($source)/4);
    imagecopyresampled($im,$source,8,8,$x,$y,$size-16,$size-16,$right-$x,$bottom-$y);
    for($py=0;$py<$size;$py++)for($px=0;$px<$size;$px++)if(((imagecolorat($im,$px,$py)>>24)&127)>115)imagesetpixel($im,$px,$py,$clear);
    $file='content-'.$id.'.png';imagepng($im,$dir.$file);imagedestroy($im);
    $manifest['assets'][]=['key'=>'content-'.$id,'contentId'=>$id,'source'=>'medieval-source.png','file'=>$file,'atlas'=>null,'rect'=>[0,0,$size,$size],'width'=>$size,'height'=>$size,'anchor'=>[.5,.85],'layer'=>$rule['scope'],'variant'=>1,'license'=>'Eigene KI-Malerei','origin'=>'OpenAI imagegen; PHP GD Export; 2026-12-15'];
}
$im=imagecreatetruecolor(512,512);imagealphablending($im,false);imagesavealpha($im,true);imagefill($im,0,0,imagecolorallocatealpha($im,0,0,0,127));imagealphablending($im,true);
foreach([['village.png',10,160,300],['content-L7-B1.png',190,65,310]] as [$file,$x,$y,$size]){$part=imagecreatefrompng($dir.$file);imagecopyresampled($im,$part,$x,$y,0,0,$size,$size,imagesx($part),imagesy($part));imagedestroy($part);}imagepng($im,$dir.'city-medieval.png');imagedestroy($im);
$manifest['assets'][]=['key'=>'city-medieval','contentId'=>null,'source'=>'village.png + content-L7-B1.png','file'=>'city-medieval.png','atlas'=>null,'rect'=>[0,0,512,512],'width'=>512,'height'=>512,'anchor'=>[.5,.85],'layer'=>'city','variant'=>3,'license'=>'Eigene KI-Malerei mit eigener Komposition','origin'=>'OpenAI imagegen und PHP GD; 2026-12-15'];
$manifest['version']=3;file_put_contents($dir.'manifest.json',json_encode($manifest,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES));
echo count($ids)." Mittelalter-Motive mit Alphakanal exportiert.\n";
