<?php
declare(strict_types=1);
// Technische Küstenmasken auf Basis der vorhandenen gemalten Wasser-/Sandtexturen.
$dir=dirname(__DIR__).'/spiel/assets/';
$manifest=json_decode(file_get_contents($dir.'manifest.json'),true,512,JSON_THROW_ON_ERROR);
$water=imagecreatefrompng($dir.'terrain-shallow.png');$sand=imagecreatefrompng($dir.'terrain-sand.png');$sheets=[];$count=0;
foreach($manifest['assets'] as &$asset){
 if(!preg_match('/^(coast-|edge-coast-corner-)(\d+)$/D',$asset['key'],$match))continue;
 $mask=(int)$match[2];$cornerOnly=$match[1]==='edge-coast-corner-';
 $im=imagecreatetruecolor(256,256);imagealphablending($im,false);imagesavealpha($im,true);imagefill($im,0,0,imagecolorallocatealpha($im,0,0,0,127));
 for($y=0;$y<256;$y++)for($x=0;$x<256;$x++){
  $distance=1000.;
  if($cornerOnly){
   foreach([[2,255,0],[8,255,255],[32,0,255],[128,0,0]] as [$bit,$cx,$cy])if($mask&$bit)$distance=min($distance,hypot($x-$cx,$y-$cy));
  }else{
   foreach([[1,$y],[4,255-$x],[16,255-$y],[64,$x]] as [$bit,$d])if($mask&$bit)$distance=min($distance,$d);
   // Radius 40 px hinter dem 18 px breiten Ufer: tangentiale Viertelkreise.
   foreach([[65,$x,$y],[5,255-$x,$y],[20,255-$x,255-$y],[80,$x,255-$y]] as [$bits,$cx,$cy])
    if(($mask&$bits)===$bits&&$cx<58&&$cy<58)$distance=min($distance,58-hypot(58-$cx,58-$cy));
  }
  if($distance>=22)continue;
  $alpha=(int)round(127*max(0,min(1,($distance-18)/4)));
  // Weicher, ein Pixel breiter Übergang zwischen Wasser und gemaltem Strand.
  $blend=max(0,min(1,($distance-9)/2));$w=imagecolorat($water,$x,$y);$s=imagecolorat($sand,$x,$y);$rgb=[];
  foreach([16,8,0] as $shift)$rgb[]=(int)round((($w>>$shift)&255)*(1-$blend)+(($s>>$shift)&255)*$blend);
  imagesetpixel($im,$x,$y,imagecolorallocatealpha($im,$rgb[0],$rgb[1],$rgb[2],$alpha));
 }
 imagepng($im,$dir.$asset['file']);
 $atlas=$asset['atlas'];if(!isset($sheets[$atlas])){$sheets[$atlas]=imagecreatefrompng($dir.$atlas);imagealphablending($sheets[$atlas],false);imagesavealpha($sheets[$atlas],true);}
 [$ox,$oy,$width,$height]=$asset['rect'];$small=imagecreatetruecolor($width,$height);imagealphablending($small,false);imagesavealpha($small,true);
 imagecopyresampled($small,$im,0,0,0,0,$width,$height,256,256);imagecopy($sheets[$atlas],$small,$ox,$oy,0,0,$width,$height);
 for($dy=-2;$dy<$height+2;$dy++)for($dx=-2;$dx<$width+2;$dx++)if($dx<0||$dx>=$width||$dy<0||$dy>=$height)
  imagesetpixel($sheets[$atlas],$ox+$dx,$oy+$dy,imagecolorat($small,max(0,min($width-1,$dx)),max(0,min($height-1,$dy))));
 $asset['source']='tools/rounded-coasts.php';$asset['variant']=12;$asset['origin']='PHP GD, tangential gerundete Küstenmasken mit eigenen gemalten Wasser-/Sandtexturen';
 imagedestroy($small);imagedestroy($im);$count++;
}unset($asset);
foreach($sheets as $file=>$sheet){imagepng($sheet,$dir.$file);imagedestroy($sheet);}imagedestroy($water);imagedestroy($sand);
$manifest['version']=max(12,(int)$manifest['version']);file_put_contents($dir.'manifest.json',json_encode($manifest,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES|JSON_THROW_ON_ERROR));
echo "$count gerundete Küstenmotive und ihre Atlasbereiche exportiert.\n";
