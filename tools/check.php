<?php
declare(strict_types=1);
$root=dirname(__DIR__);$bad=0;$phpFiles=0;
foreach(new RecursiveIteratorIterator(new RecursiveDirectoryIterator($root.'/spiel',FilesystemIterator::SKIP_DOTS)) as $f){
 if($f->getExtension()==='php'&&!in_array($f->getPathname(),[$root.'/spiel/private/config.php',$root.'/spiel/private/mail.php'],true)&&!in_array($f->getFilename(),['config.php','mail.php'],true)){$phpFiles++;exec(escapeshellarg(PHP_BINARY).' -l '.escapeshellarg($f->getPathname()),$out,$code);if($code){echo implode("\n",$out);$bad++;}$out=[];}
}
$manifest=json_decode(ltrim(file_get_contents($root.'/spiel/assets/manifest.json'),"\xEF\xBB\xBF"),true,512,JSON_THROW_ON_ERROR);
foreach($manifest['assets'] as $a){$f=$root.'/spiel/assets/'.$a['file'];if(str_ends_with($f,'.svg')){if(!preg_match('/^<svg[^>]*width="(\d+)"[^>]*height="(\d+)"/',file_get_contents($f),$m)||(int)$m[1]!==$a['width']||(int)$m[2]!==$a['height']){$bad++;echo 'SVG-Fehler '.$a['key']."\n";}}else{$im=imagecreatefrompng($f);if(!$im||imagesx($im)!==$a['width']||imagesy($im)!==$a['height']){$bad++;echo 'Grafikfehler '.$a['key']."\n";}}if($a['atlas']){$size=getimagesize($root.'/spiel/assets/'.$a['atlas']);[$x,$y,$w,$h]=$a['rect'];if($x<0||$y<0||$x+$w>$size[0]||$y+$h>$size[1]){$bad++;echo 'Atlasgrenze verletzt: '.$a['key']."\n";}}}
echo $phpFiles.' PHP-Dateien und '.count($manifest['assets'])." Motive einschliesslich Atlasgrenzen geprüft.\n";echo $bad?"Prüfung fehlgeschlagen\n":"Prüfung erfolgreich\n";exit($bad?1:0);
