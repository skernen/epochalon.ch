<?php
declare(strict_types=1);
require __DIR__.'/../spiel/private/rules.php';
$dir=dirname(__DIR__).'/spiel/assets/';$source=imagecreatefrompng($dir.'antiquity-source.png');
$ids=['L5-B1','L6-I1','H5-I1','H6-B1','B5-I1','B6-I1','B6-B2','V5-I1','V5-B2','V6-B1','W5-B1','W6-B1','G5-B1','G6-B1','M5-M1','M6-M1','M6-I2','K5-B1','K6-B1','K6-Z2'];
$manifest=json_decode(file_get_contents($dir.'manifest.json'),true,512,JSON_THROW_ON_ERROR);
$manifest['assets']=array_values(array_filter($manifest['assets'],fn($a)=>!in_array($a['contentId']??null,$ids,true)));
foreach($ids as $cell=>$id){
    $rule=gameRules()[$id];$size=$rule['type']==='B'?512:256;
    $im=imagecreatetruecolor($size,$size);imagealphablending($im,false);imagesavealpha($im,true);$clear=imagecolorallocatealpha($im,0,0,0,127);imagefill($im,0,0,$clear);
    $x=(int)round(($cell%5)*imagesx($source)/5);$y=(int)round(intdiv($cell,5)*imagesy($source)/4);
    $right=(int)round(($cell%5+1)*imagesx($source)/5);$bottom=(int)round((intdiv($cell,5)+1)*imagesy($source)/4);
    imagecopyresampled($im,$source,8,8,$x,$y,$size-16,$size-16,$right-$x,$bottom-$y);
    for($py=0;$py<$size;$py++)for($px=0;$px<$size;$px++)if(((imagecolorat($im,$px,$py)>>24)&127)>115)imagesetpixel($im,$px,$py,$clear);
    $file='content-'.$id.'.png';imagepng($im,$dir.$file);imagedestroy($im);
    $manifest['assets'][]=['key'=>'content-'.$id,'contentId'=>$id,'source'=>'antiquity-source.png','file'=>$file,'atlas'=>null,'rect'=>[0,0,$size,$size],'width'=>$size,'height'=>$size,'anchor'=>[.5,.85],'layer'=>$rule['scope'],'variant'=>1,'license'=>'Eigene KI-Malerei','origin'=>'OpenAI imagegen; PHP GD Export; 2026-12-14'];
}
$manifest['version']=2;file_put_contents($dir.'manifest.json',json_encode($manifest,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES));
echo count($ids)." Antike-Motive mit Alphakanal exportiert.\n";
