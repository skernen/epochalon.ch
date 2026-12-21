<?php
declare(strict_types=1);
require __DIR__.'/coastal-shapes.php';
$dir=dirname(__DIR__).'/spiel/assets/';$m=json_decode(file_get_contents($dir.'manifest.json'),true,512,JSON_THROW_ON_ERROR);
$m['assets']=array_values(array_filter($m['assets'],fn($a)=>!preg_match('/^(coast-\d+-v[12]|edge-coast-corner-\d+-v[12]|coast-rock-water-)/',$a['key'])));
$registered=array_column($m['assets'],null,'key');$sheets=[];$newFrames=[];$slot=0;
$blank=function(int $w=256,int $h=256){$im=imagecreatetruecolor($w,$h);imagealphablending($im,false);imagesavealpha($im,true);imagefill($im,0,0,imagecolorallocatealpha($im,0,0,0,127));return $im;};
$sheets['coastal-details.png']=$blank(1188,1188);
$water=imagecreatefrompng($dir.'terrain-shallow.png');$sand=imagecreatefrompng($dir.'terrain-sand.png');$rock=imagecreatefrompng($dir.'landscape-rocks.png');
$save=function(GdImage $im,string $key)use(&$m,$registered,&$sheets,&$newFrames,&$slot,$blank,$dir){
    imagepng($im,$dir.$key.'.png');$a=$registered[$key]??['key'=>$key,'contentId'=>$key,'file'=>$key.'.png','width'=>256,'height'=>256,'anchor'=>[0,0],'layer'=>'transition','license'=>'Eigene technische Grafik mit eigenen gemalten Texturen'];
    if(isset($registered[$key])){[$x,$y,$w,$h]=$a['rect'];$atlas=$a['atlas'];if(!isset($sheets[$atlas])){$sheets[$atlas]=imagecreatefrompng($dir.$atlas);imagealphablending($sheets[$atlas],false);imagesavealpha($sheets[$atlas],true);}}
    else{$x=($slot%9)*132+2;$y=intdiv($slot,9)*132+2;$w=$h=128;$atlas='coastal-details.png';$slot++;$newFrames[$key]=['frame'=>['x'=>$x,'y'=>$y,'w'=>128,'h'=>128],'rotated'=>false,'trimmed'=>false,'spriteSourceSize'=>['x'=>0,'y'=>0,'w'=>128,'h'=>128],'sourceSize'=>['w'=>128,'h'=>128]];}
    $small=$blank($w,$h);imagecopyresampled($small,$im,0,0,0,0,$w,$h,256,256);imagecopy($sheets[$atlas],$small,$x,$y,0,0,$w,$h);
    for($dy=-2;$dy<$h+2;$dy++)for($dx=-2;$dx<$w+2;$dx++)if($dx<0||$dx>=$w||$dy<0||$dy>=$h)imagesetpixel($sheets[$atlas],$x+$dx,$y+$dy,imagecolorat($small,max(0,min($w-1,$dx)),max(0,min($h-1,$dy))));
    $a['source']='tools/natural-coasts.php';$a['atlas']=$atlas;$a['rect']=[$x,$y,$w,$h];$a['variant']=17;$a['origin']='Eigene unregelmässige Küstenmasken und Felsformen mit vorhandenen gemalten Wasser-, Sand- und Felsentexturen';
    if(isset($registered[$key]))foreach($m['assets'] as &$entry){if($entry['key']===$key){$entry=$a;break;}}else $m['assets'][]=$a;unset($entry);imagedestroy($small);imagedestroy($im);
};
foreach([false,true] as $cornerOnly)for($n=0;$n<16;$n++)for($variant=0;$variant<3;$variant++){
    $mask=$cornerOnly?((($n&1)?2:0)|(($n&2)?8:0)|(($n&4)?32:0)|(($n&8)?128:0)):((($n&1)?1:0)|(($n&2)?4:0)|(($n&4)?16:0)|(($n&8)?64:0));$im=$blank();
    for($y=0;$y<256;$y++)for($x=0;$x<256;$x++){
        $distance=coastDistance($mask,$cornerOnly,$x,$y,$variant);if($distance>=22)continue;$alpha=(int)round(127*max(0,min(1,($distance-18)/4)));$blend=max(0,min(1,($distance-9)/2));$w=imagecolorat($water,$x,$y);$s=imagecolorat($sand,$x,$y);$rgb=[];foreach([16,8,0] as $shift)$rgb[]=(int)round((($w>>$shift)&255)*(1-$blend)+(($s>>$shift)&255)*$blend);imagesetpixel($im,$x,$y,imagecolorallocatealpha($im,$rgb[0],$rgb[1],$rgb[2],$alpha));
    }
    if(!$cornerOnly)foreach([1,4,16,64] as $side)if($mask&$side)foreach(coastalRocks($variant,$side) as $spec)paintCoastalRock($im,$rock,...$spec);
    $save($im,($cornerOnly?'edge-coast-corner-':'coast-').$mask.($variant?'-v'.$variant:''));
}
foreach([1,4,16,64] as $side)for($variant=0;$variant<3;$variant++){
    $im=$blank();foreach(coastalRocks($variant,$side) as [$x,$y,$rx,$ry,$seed]){if($side===1)$y+=256;if($side===4)$x-=256;if($side===16)$y-=256;if($side===64)$x+=256;paintCoastalRock($im,$rock,$x,$y,$rx,$ry,$seed);}$save($im,'coast-rock-water-'.$side.'-v'.$variant);
}
foreach($sheets as $file=>$im){imagepng($im,$dir.$file);imagedestroy($im);}file_put_contents($dir.'coastal-details.json',json_encode(['frames'=>$newFrames,'meta'=>['image'=>'coastal-details.png','format'=>'RGBA8888','size'=>['w'=>1188,'h'=>1188],'scale'=>'1']],JSON_UNESCAPED_SLASHES));
$m['version']=17;file_put_contents($dir.'manifest.json',json_encode($m,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES));echo '108 natürliche Küsten-/Felsmotive, '.count($newFrames)." neue Atlasframes exportiert.\n";
