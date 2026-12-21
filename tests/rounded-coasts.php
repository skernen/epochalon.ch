<?php
declare(strict_types=1);
$dir=dirname(__DIR__).'/spiel/assets/';$checks=0;
function coastOk(bool $ok,string $label):void{global $checks;if(!$ok)throw new RuntimeException($label);$checks++;}
function alphaAt(GdImage $im,int $x,int $y):int{return (imagecolorat($im,$x,$y)>>24)&127;}
$manifest=json_decode(file_get_contents($dir.'manifest.json'),true);$atlases=[];
foreach($manifest['assets'] as $a){if(!preg_match('/^(coast-(?:\d+|rock-water-)|edge-coast-corner-)/',$a['key']))continue;
 $im=imagecreatefrompng($dir.$a['file']);coastOk(imagesx($im)===256&&imagesy($im)===256,'Quellmasse');coastOk(alphaAt($im,128,128)===127,'Feldmitte bleibt frei');
 if(!isset($atlases[$a['atlas']]))$atlases[$a['atlas']]=imagecreatefrompng($dir.$a['atlas']);$atlas=$atlases[$a['atlas']];[$x,$y,$w,$h]=$a['rect'];
 $small=imagecreatetruecolor($w,$h);imagealphablending($small,false);imagesavealpha($small,true);imagecopyresampled($small,$im,0,0,0,0,$w,$h,256,256);
 for($dy=-2;$dy<$h+2;$dy++)for($dx=-2;$dx<$w+2;$dx++)coastOk(imagecolorat($atlas,$x+$dx,$y+$dy)===imagecolorat($small,max(0,min($w-1,$dx)),max(0,min($h-1,$dy))),'Atlas und Randwiederholung stimmen');
 imagedestroy($small);imagedestroy($im);
}
$convex=imagecreatefrompng($dir.'coast-65.png');$straight=imagecreatefrompng($dir.'coast-1.png');$concave=imagecreatefrompng($dir.'edge-coast-corner-128.png');
coastOk(alphaAt($convex,28,28)===0&&alphaAt($straight,28,28)===127,'Vorsprung bleibt hinter unregelmässigen Uferstreifen gerundet');
coastOk(alphaAt($convex,42,42)===127,'Abrundung erhält den grössten Teil der Landfläche');
coastOk(alphaAt($concave,8,8)===0&&alphaAt($concave,24,0)===127,'Bucht passt zur schmalen Uferbreite');
coastOk(alphaAt($straight,0,20)>0&&alphaAt($straight,0,20)<127,'Ufer besitzt weiche Alphakante');
for($i=0;$i<256;$i++){
 coastOk(alphaAt($convex,$i,255)===alphaAt($straight,0,$i),'Gerundete Ecke trifft gerade Nachbarküste');
 coastOk(alphaAt($concave,$i,0)===alphaAt($straight,0,$i),'Bucht trifft gerade Nachbarküste');
}
$game=file_get_contents($dir.'game.js');coastOk(str_contains($game,"if(edge.corner)sprite(EpochalonNetworks.coastKey(t,edge.corner,true),x,y);}}"),'Küstenecken bleiben in der Übersicht aktiv');
$wave=imagecreatefrompng($dir.'coast-1-v1.png');$depths=[];for($x=60;$x<196;$x++){for($y=0;$y<45;$y++)if(alphaAt($wave,$x,$y)<100)$depths[$x]=$y;}coastOk(max($depths)-min($depths)>=8,'Ufer verläuft erkennbar unregelmässig');
$empty=0;$populated=0;foreach([1,4,16,64] as $side)for($variant=0;$variant<3;$variant++){$im=imagecreatefrompng($dir.'coast-rock-water-'.$side.'-v'.$variant.'.png');$pixels=0;for($y=0;$y<256;$y++)for($x=0;$x<256;$x++)if(alphaAt($im,$x,$y)<100)$pixels++;if($pixels)$populated++;else $empty++;}coastOk($empty===8&&$populated===4,'Felsen wechseln mit längeren offenen Küstenabschnitten');
echo "$checks Küstengeometrie-/Pixel-/Atlasprüfungen bestanden.\n";
