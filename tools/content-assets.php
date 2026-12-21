<?php
declare(strict_types=1);
require dirname(__DIR__).'/spiel/private/rules.php';
$dir=dirname(__DIR__).'/spiel/assets/';$src=imagecreatefrompng($dir.'buildings-source.png');$cw=imagesx($src)/5;$ch=imagesy($src)/5;
$cells=['F-B1'=>0,'L1-B1'=>1,'H1-B1'=>2,'H2-B1'=>3,'H3-B2'=>4,'H4-B1'=>5,'B1-B1'=>6,'B4-B1'=>7,'V3-B2'=>8,'V4-B2'=>9,'W2-B1'=>10,'W3-B1'=>11,'G1-B1'=>12,'G2-B2'=>13,'G3-B1'=>14,'G4-B1'=>15,'M2-B2'=>16,'M4-B1'=>17,'K1-B2'=>18,'K3-B1'=>19,'K4-B1'=>20,'H3-I1'=>22,'H1-I2'=>23,'L2-I1'=>24,'L4-I1'=>24];
$unitSource=is_file($dir.'units-source.png')?imagecreatefrompng($dir.'units-source.png'):null;
$unitCells=['T-Z1'=>0,'B2-Z2'=>1,'W1-Z1'=>2,'W4-Z1'=>3,'G2-Z1'=>4,'K1-Z1'=>5,'K2-Z1'=>6,'L2-Z2'=>7,'M1-M1'=>8,'M2-M1'=>9,'M3-M1'=>10,'V1-Z1'=>12,'V2-Z1'=>13,'V3-Z1'=>14,'V4-Z1'=>15];
$manifest=json_decode(file_get_contents($dir.'manifest.json'),true,512,JSON_THROW_ON_ERROR);$manifest['assets']=array_values(array_filter($manifest['assets'],fn($a)=>!str_starts_with($a['key'],'content-')||(isset(antiquityRules()[$a['contentId']??''])||isset(medievalRules()[$a['contentId']??''])||isset(modernRules()[$a['contentId']??''])||isset(industrialRules()[$a['contentId']??''])||isset(informationRules()[$a['contentId']??''])||isset(futureRules()[$a['contentId']??''])||isset(extractionRules()[$a['contentId']??'']))));
foreach(gameRules() as $id=>$r){if(isset(antiquityRules()[$id])||isset(medievalRules()[$id])||isset(modernRules()[$id])||isset(industrialRules()[$id])||isset(informationRules()[$id])||isset(futureRules()[$id])||isset(extractionRules()[$id]))continue;$size=$r['type']==='B'?512:256;$im=imagecreatetruecolor($size,$size);imagealphablending($im,false);imagesavealpha($im,true);$clear=imagecolorallocatealpha($im,0,0,0,127);imagefill($im,0,0,$clear);
    if(isset($cells[$id])){$cell=$cells[$id];imagecopyresampled($im,$src,8,8,(int)(($cell%5)*$cw+2),(int)(floor($cell/5)*$ch+2),$size-16,$size-16,(int)$cw-4,(int)$ch-4);}
    elseif($unitSource&&isset($unitCells[$id])){$cell=$unitCells[$id];$uw=imagesx($unitSource)/4;$uh=imagesy($unitSource)/4;imagecopyresampled($im,$unitSource,4,4,(int)(($cell%4)*$uw+2),(int)(floor($cell/4)*$uh+2),$size-8,$size-8,(int)$uw-4,(int)$uh-4);}
    elseif(in_array($r['type'],['Z','M'],true)){$base=$r['op']==='ship'?'boat':($r['op']==='settler'?'settler':($r['op']==='military'?'warrior':'worker'));$b=imagecreatefrompng($dir.$base.'.png');imagecopyresampled($im,$b,0,0,0,0,$size,$size,imagesx($b),imagesy($b));imagedestroy($b);}
    imagealphablending($im,true);$wood=imagecolorallocate($im,140,100,57);$gold=imagecolorallocate($im,210,174,78);$teal=imagecolorallocate($im,44,119,106);$stone=imagecolorallocate($im,132,133,117);
    if(!isset($cells[$id])&&$r['type']==='I'){
        imagesetthickness($im,18);imageline($im,0,180,256,65,$r['op']==='irrigation'?$teal:$wood);
        if($r['op']==='levee')for($n=0;$n<11;$n++)imagefilledellipse($im,15+$n*23,177-$n*10,28,24,$stone);
        if($r['op']==='road'){imagesetthickness($im,3);for($n=0;$n<20;$n++)imageline($im,$n*15,183-$n*7,$n*15+12,176-$n*7,$gold);}
    }
    if(!$unitSource&&$r['type']==='Z'&&$r['op']!=='settler'&&$r['op']!=='ship'){
        if($r['op']==='healer'){imageline($im,200,60,200,115,$wood);for($n=0;$n<$r['value']+2;$n++)imagefilledellipse($im,190+($n%2)*20,60+$n*12,24,12,$teal);}
        elseif($r['op']==='scout'){imagesetthickness($im,14);imageline($im,180,90,229,57,$gold);}
        elseif($r['op']==='surveyor'){imagesetthickness($im,4);imageline($im,180,115,210,55,$wood);imageline($im,210,55,235,115,$wood);imageline($im,180,115,235,115,$gold);}
        elseif($r['op']==='trader'){imagefilledellipse($im,210,105,42,30,$wood);imagefilledrectangle($im,189,73,231,104,$wood);imagesetthickness($im,3);imageline($im,190,80,230,80,$gold);imageline($im,190,99,230,99,$gold);}
        else{imagesetthickness($im,5);for($n=0;$n<$r['value'];$n++)imageline($im,188+$n*12,60,188+$n*12,120,$gold);}
    }
    if($id==='L4-I1'){imagesetthickness($im,6);imageline($im,30,210,225,210,$wood);imageline($im,130,205,180,165,$wood);}
    // Gelbe/rote KI-Randsprenkel nur direkt an transparenten Pixeln entfernen.
    for($y=1;$y<$size-1;$y++)for($x=1;$x<$size-1;$x++){$c=imagecolorat($im,$x,$y);$a=($c>>24)&127;if($a===127)continue;$red=($c>>16)&255;$green=($c>>8)&255;$blue=$c&255;if($red>220&&$blue<65&&($green<85||$green>220)){foreach([[-1,0],[1,0],[0,-1],[0,1]] as [$dx,$dy])if(((imagecolorat($im,$x+$dx,$y+$dy)>>24)&127)>110){imagesetpixel($im,$x,$y,$clear);break;}}}
    $file='content-'.$id.'.png';imagepng($im,$dir.$file);imagedestroy($im);
    $manifest['assets'][]=['key'=>'content-'.$id,'contentId'=>$id,'source'=>isset($cells[$id])?'buildings-source.png':(isset($unitCells[$id])?'units-source.png':$r['baseAsset'].'.png'),'file'=>$file,'atlas'=>null,'rect'=>[0,0,$size,$size],'width'=>$size,'height'=>$size,'anchor'=>[.5,.85],'layer'=>$r['scope'],'variant'=>1,'license'=>'Eigene KI-Malerei mit eigenen technischen Aufsätzen','origin'=>'OpenAI imagegen und PHP GD; 2026-12-14'];
}
file_put_contents($dir.'manifest.json',json_encode($manifest,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES));echo (count(gameRules())-count(antiquityRules())-count(medievalRules())-count(modernRules())-count(industrialRules())-count(informationRules())-count(futureRules())-count(extractionRules()))." Frühe Inhaltsmotive exportiert.\n";
