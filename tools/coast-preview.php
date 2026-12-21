<?php
declare(strict_types=1);
$dir=dirname(__DIR__).'/spiel/assets/';$out=imagecreatetruecolor(780,540);imagefill($out,0,0,imagecolorallocate($out,25,39,43));
$patterns=[['Insel',['~~~','~.~','~~~']],['Landvorsprung',['~~.','~..','...']],['Bucht',['...','.~.','.~~']],['Diagonale',['~..','.~.','..~']],['Meerenge',['.~.','.~.','.~.']],['Gerade Kueste',['~..','~..','~..']]];
$images=[];$get=function($key)use(&$images,$dir){return $images[$key]??=imagecreatefrompng($dir.$key.'.png');};
foreach($patterns as $i=>[$label,$rows]){
 $ox=15+($i%3)*260;$oy=15+intdiv($i,3)*265;imagestring($out,4,$ox,$oy,$label,imagecolorallocate($out,235,229,208));
 for($y=0;$y<3;$y++)for($x=0;$x<3;$x++){
  $px=$ox+$x*76;$py=$oy+25+$y*76;$wet=$rows[$y][$x]==='~';imagecopyresampled($out,$get($wet?'terrain-shallow':'terrain-grass'),$px,$py,0,0,76,76,256,256);if($wet)continue;
  $water=fn($nx,$ny)=>$nx>=0&&$nx<3&&$ny>=0&&$ny<3&&$rows[$ny][$nx]==='~';$mask=0;$corner=0;
  foreach([[0,-1,1],[1,0,4],[0,1,16],[-1,0,64]] as [$dx,$dy,$bit])if($water($x+$dx,$y+$dy))$mask|=$bit;
  foreach([[1,-1,2],[1,1,8],[-1,1,32],[-1,-1,128]] as [$dx,$dy,$bit])if($water($x+$dx,$y+$dy)&&!$water($x+$dx,$y)&&!$water($x,$y+$dy))$corner|=$bit;
  if($mask)imagecopyresampled($out,$get('coast-'.$mask),$px,$py,0,0,76,76,256,256);
  if($corner)imagecopyresampled($out,$get('edge-coast-corner-'.$corner),$px,$py,0,0,76,76,256,256);
 }
}
imagepng($out,dirname(__DIR__).'/nachweise/kuesten-gerundet.png');echo "Küsten-Kontaktansicht erstellt.\n";
