<?php
declare(strict_types=1);
// Eigene technische Konturen; gemalte Texturen stammen aus dem bestehenden Grafiksatz.
function coastShift(float $along,int $variant,int $side):float {
    $u=max(0,min(1,$along/58));$v=max(0,min(1,(255-$along)/58));$window=($u*$u*(3-2*$u))*($v*$v*(3-2*$v));
    return $window*(4.7*sin($along*.037+$variant*2.1+$side*.7)+2.6*sin($along*.091+$variant*.9)+1.2*sin($along*.163+$side));
}
function coastDistance(int $mask,bool $cornerOnly,int $x,int $y,int $variant):float {
    $distance=1000.;
    if($cornerOnly){
        foreach([[2,255,0],[8,255,255],[32,0,255],[128,0,0]] as [$bit,$cx,$cy])if($mask&$bit){$dx=abs($x-$cx);$dy=abs($y-$cy);$angle=atan2($dy,$dx);$distance=min($distance,hypot($dx,$dy)-2.5*sin(2*$angle)**2*sin(5*$angle+$variant));}
    }else{
        foreach([[1,$y,$x],[4,255-$x,$y],[16,255-$y,$x],[64,$x,$y]] as [$bit,$d,$along])if($mask&$bit)$distance=min($distance,$d-coastShift($along,$variant,$bit));
        foreach([[65,$x,$y],[5,255-$x,$y],[20,255-$x,255-$y],[80,$x,255-$y]] as [$bits,$cx,$cy])if(($mask&$bits)===$bits&&$cx<58&&$cy<58)$distance=min($distance,58-hypot(58-$cx,58-$cy));
    }
    return $distance;
}
function coastalRocks(int $variant,int $side):array {
    $edge=[1=>0,4=>1,16=>2,64=>3][$side];$seed=($variant*37+$edge*59+11);if(($variant+$edge)%3!==0)return [];
    $positions=[72+$seed%23,156+($seed*7)%39];if($seed%2===0)$positions[]=$positions[1]+17;
    $rocks=[];foreach($positions as $i=>$along){$depth=2+($seed+$i*7)%5;$rx=10+($seed+$i*11)%13;$ry=13+($seed+$i*5)%9;
        [$x,$y,$sx,$sy]=match($side){1=>[$along,$depth,$rx,$ry],4=>[255-$depth,$along,$ry,$rx],16=>[$along,255-$depth,$rx,$ry],64=>[$depth,$along,$ry,$rx]};
        $rocks[]=[$x,$y,$sx,$sy,$seed+$i*13];
    }return $rocks;
}
function paintCoastalRock(GdImage $im,GdImage $texture,float $cx,float $cy,int $rx,int $ry,int $seed):void {
    imagealphablending($im,true);
    for($y=max(0,(int)floor($cy-$ry*1.5));$y<min(256,(int)ceil($cy+$ry*1.5+5));$y++)for($x=max(0,(int)floor($cx-$rx*1.5));$x<min(256,(int)ceil($cx+$rx*1.5+5));$x++){
        $nx=($x-$cx)/$rx;$ny=($y-$cy)/$ry;$angle=atan2($ny,$nx);$radius=1+.095*sin(5*$angle+$seed)+.055*sin(9*$angle+$seed*.3);$q=hypot($nx,$ny)/$radius;
        $shadow=hypot(($x-$cx-3)/($rx+3),($y-$cy-4)/($ry+3));if($shadow<1.08)imagesetpixel($im,$x,$y,imagecolorallocatealpha($im,36,73,75,(int)(104+min(1,$shadow)*16)));
        if($q>1.06)continue;
        $sample=imagecolorat($texture,110+(($x-(int)$cx+$seed+256)%25),90+(($y-(int)$cy+$seed+256)%24));$shade=max(.57,min(1.22,1-.16*$nx-.21*$ny+.055*sin($angle*3+$seed)));if($q>.88)$shade*=.82;
        $r=(int)min(255,(($sample>>16)&255)*$shade);$g=(int)min(255,(($sample>>8)&255)*$shade);$b=(int)min(255,($sample&255)*$shade);
        $alpha=(int)round(127*max(0,min(1,($q-.97)/.09)));imagesetpixel($im,$x,$y,imagecolorallocatealpha($im,$r,$g,$b,$alpha));
    }
    imagealphablending($im,false);
}
