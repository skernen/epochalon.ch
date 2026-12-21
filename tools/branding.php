<?php
declare(strict_types=1);
// Lokaler Export; GD/Freetype und die Schrift werden im Hosting nicht benötigt.
$root=dirname(__DIR__);$dir=$root.'/branding';if(!is_dir($dir))mkdir($dir,0755,true);
$source=imagecreatefrompng($dir.'/epochalon-logo-source.png');$font='C:/Windows/Fonts/georgiab.ttf';if(!is_file($font))throw new RuntimeException('Lokale Exportschrift Georgia Bold fehlt.');
function canvas(int $w,int $h):GdImage{$im=imagecreatetruecolor($w,$h);imagealphablending($im,false);imagesavealpha($im,true);imagefill($im,0,0,imagecolorallocatealpha($im,0,0,0,127));return $im;}
// Der generierte Alphakanal bleibt erhalten. Ein sauberer Untergrund innerhalb
// des Abzeichens schliesst kleine transparente Generierungsreste im dunklen Feld.
$icon=canvas(1024,1024);$bg=imagecolorallocate($icon,22,45,50);$r=166;$x=48;$y=61;$right=954;$bottom=962;
imagefilledrectangle($icon,$x+$r,$y,$right-$r,$bottom,$bg);imagefilledrectangle($icon,$x,$y+$r,$right,$bottom-$r,$bg);
foreach([[$x+$r,$y+$r],[$right-$r,$y+$r],[$x+$r,$bottom-$r],[$right-$r,$bottom-$r]] as [$cx,$cy])imagefilledellipse($icon,$cx,$cy,$r*2,$r*2,$bg);
imagealphablending($icon,true);imagecopyresampled($icon,$source,0,0,0,0,1024,1024,imagesx($source),imagesy($source));imagepng($icon,$dir.'/epochalon-mark.png');
foreach(['gold'=>[216,180,117],'dunkel'=>[22,45,50]] as $variant=>$rgb){$size=180;$box=imagettfbbox($size,0,$font,'Epochalon');$textWidth=$box[2]-$box[0];$w=640+60+$textWidth+70;$logo=canvas($w,640);imagealphablending($logo,true);imagecopyresampled($logo,$icon,0,0,0,0,640,640,1024,1024);$color=imagecolorallocate($logo,...$rgb);imagettftext($logo,$size,0,700,395,$color,$font,'Epochalon');imagepng($logo,$dir.'/epochalon-logo-'.$variant.'.png');imagedestroy($logo);}
$targets=[$root,$root.'/spiel'];
foreach($targets as $target){$fav=$target.'/icons';if(!is_dir($fav))mkdir($fav,0755,true);$buffers=[];
 foreach([16,32,48,96,180,192,512] as $size){$im=canvas($size,$size);imagecopyresampled($im,$icon,0,0,0,0,$size,$size,1024,1024);$file=$size===180?'apple-touch-icon.png':'favicon-'.$size.'.png';if($size===180){$flat=imagecreatetruecolor(180,180);imagefill($flat,0,0,imagecolorallocate($flat,22,45,50));imagecopy($flat,$im,0,0,0,0,180,180);imagepng($flat,$fav.'/'.$file);imagedestroy($flat);}else imagepng($im,$fav.'/'.$file);if($size<=48){ob_start();imagepng($im);$buffers[$size]=ob_get_clean();}imagedestroy($im);}
 $ico=pack('vvv',0,1,count($buffers));$offset=6+16*count($buffers);foreach($buffers as $size=>$bytes){$ico.=pack('CCCCvvVV',$size,$size,0,0,1,32,strlen($bytes),$offset);$offset+=strlen($bytes);}foreach($buffers as $bytes)$ico.=$bytes;file_put_contents($target.'/favicon.ico',$ico);
 $mask=imagecreatetruecolor(512,512);imagefill($mask,0,0,imagecolorallocate($mask,22,45,50));imagecopyresampled($mask,$icon,64,64,0,0,384,384,1024,1024);imagepng($mask,$fav.'/maskable-512.png');imagedestroy($mask);
 file_put_contents($target.'/site.webmanifest',json_encode(['name'=>'Epochalon','short_name'=>'Epochalon','lang'=>'de-CH','icons'=>[['src'=>'icons/favicon-192.png','sizes'=>'192x192','type'=>'image/png','purpose'=>'any'],['src'=>'icons/favicon-512.png','sizes'=>'512x512','type'=>'image/png','purpose'=>'any'],['src'=>'icons/maskable-512.png','sizes'=>'512x512','type'=>'image/png','purpose'=>'maskable']],'theme_color'=>'#162d32','background_color'=>'#162d32','display'=>'browser'],JSON_PRETTY_PRINT|JSON_UNESCAPED_SLASHES|JSON_UNESCAPED_UNICODE));
}
// Nur optimierte Marken-Dateien ausliefern, Original und Prompt im Entwicklungsprojekt.
foreach([$root.'/assets/brand',$root.'/spiel/assets/brand'] as $public){if(!is_dir($public))mkdir($public,0755,true);foreach(['epochalon-mark.png','epochalon-logo-gold.png','epochalon-logo-dunkel.png'] as $name)copy($dir.'/'.$name,$public.'/'.$name);}
echo "Logo, zwei Schriftzugvarianten, ICO mit 16/32/48 und PNG-Icons 16/32/48/180/192/512 sowie Maskable-Icon exportiert.\n";
