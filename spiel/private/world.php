<?php
declare(strict_types=1);
// Verbindliche Zustände sind JSON-kompatible Arrays ohne Zyklen. Native Wertkopie
// löst auch Referenzen aus foreach (&$...) und Restwertberechnungen vollständig.
function copyGameState(array $value):array {$copy=[];foreach($value as $key=>$entry)$copy[$key]=is_array($entry)?copyGameState($entry):$entry;return $copy;}
function worldX(array $s,int $x):int {return ($s['wrapX']??false)?(($x%$s['w'])+$s['w'])%$s['w']:$x;}
function worldPositionValid(array $s,int $x,int $y):bool {return $x>=0&&$x<$s['w']&&$y>=0&&$y<$s['h'];}
function worldIndex(array $s,int $x,int $y): ?int {$x=worldX($s,$x);return worldPositionValid($s,$x,$y)?$y*$s['w']+$x:null;}
function worldDeltaX(array $s,int $from,int $to):int {$d=$to-$from;if($s['wrapX']??false){$d=worldX($s,$d);if($d>$s['w']/2)$d-=$s['w'];}return $d;}
function worldDistance(array $s,array $a,array $b):int {return max(abs(worldDeltaX($s,$a['x'],$b['x'])),abs($a['y']-$b['y']));}
function neighbourKeys(array $s,int $x,int $y): array {$out=[];foreach([[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]] as [$dx,$dy]){ $k=worldIndex($s,$x+$dx,$y+$dy);if($k!==null)$out[]=$k;}return $out;}
function generateWorld(array &$s): array {
    $large=$s['w']*$s['h']>2000;$minimumStartDistance=$large?20:7;
    $centers=[];for($i=0;$i<($large?(int)ceil($s['w']*$s['h']/900):4);$i++)$centers[]=$large?[rnd($s,$s['w']),4+rnd($s,$s['h']-8),8+rnd($s,10),6+rnd($s,8)]:[5+rnd($s,$s['w']-10),4+rnd($s,$s['h']-8),5+rnd($s,5),4+rnd($s,4)];
    $resources=['wood','stone','horses','copper','iron','coal','lithium','rare-earths','oil','gas'];
    for($y=0;$y<$s['h'];$y++)for($x=0;$x<$s['w'];$x++){
        $land=false;foreach($centers as [$cx,$cy,$rx,$ry])if((worldDeltaX($s,$cx,$x)/$rx)**2+(($y-$cy)/$ry)**2<.8+rnd($s,40)/100)$land=true;
        if((!($s['wrapX']??false)&&($x<2||$x>=$s['w']-2))||$y<2||$y>=$s['h']-2)$land=false;
        $latitude=abs($y/($s['h']-1)-.5)*2;$roll=rnd($s,100);
        $ground=!$land?($y===0||$y===$s['h']-1?'ice':'water'):($latitude>.75?'snow':($latitude>.65?'tundra':($latitude<.35&&$roll<12?'marsh':($roll<20?'sand':($roll<35?'steppe':'grass')))));
        $forest=$land&&$ground!=='snow'&&rnd($s,100)<32;$hill=$land&&rnd($s,100)<15;
        $s['tiles'][]=['x'=>$x,'y'=>$y,'ground'=>$ground,'relief'=>$hill?'hill':null,'vegetation'=>$forest?'forest':null,'resource'=>$land&&rnd($s,100)<10?$resources[rnd($s,count($resources))]:null,'river'=>false,'road'=>false,'farm'=>false,'mine'=>false,'improvements'=>[],'surveyed'=>false,'owner'=>null,'flood'=>false,'damaged'=>false,'waterKind'=>$land?null:'sea'];
    }
    // Kleine isolierte Landreste entfernen; Startplätze auf ausreichend grossen zusammenhängenden Inseln.
    $visited=[];$candidates=[];foreach($s['tiles'] as $k=>$t)if(!in_array($t['ground'],['water','ice'],true)&&!isset($visited[$k])){
        $queue=[$k];$component=[];$visited[$k]=true;for($i=0;$i<count($queue);$i++){ $q=$queue[$i];$component[]=$q;$p=$s['tiles'][$q];foreach(neighbourKeys($s,$p['x'],$p['y']) as $n)if(!isset($visited[$n])&&!in_array($s['tiles'][$n]['ground'],['water','ice'],true)){$visited[$n]=true;$queue[]=$n;} }
        if(count($component)<12){foreach($component as $q)$s['tiles'][$q]['ground']='water';}else foreach($component as $q)$candidates[]=$q;
    }
    $starts=[];for($i=0;$i<3;$i++){
        $valid=array_values(array_filter($candidates,function($k)use($s,$starts,$minimumStartDistance){$t=$s['tiles'][$k];if($t['x']<4||$t['x']>$s['w']-5||$t['y']<4||$t['y']>$s['h']-5)return false;foreach($starts as $p)if(worldDistance($s,$t,['x'=>$p[0],'y'=>$p[1]])<$minimumStartDistance)return false;return true;}));
        $fallback=!$valid;if($fallback){for($fy=4;$fy<$s['h']-4;$fy++)for($fx=4;$fx<$s['w']-4;$fx++){$allowed=true;foreach($starts as $p)if(worldDistance($s,['x'=>$fx,'y'=>$fy],['x'=>$p[0],'y'=>$p[1]])<$minimumStartDistance)$allowed=false;if($allowed)$valid[]=$fy*$s['w']+$fx;}}
        if(!$valid){$corners=[[5,5],[$s['w']-6,5],[5,$s['h']-6],[$s['w']-6,$s['h']-6]];$starts=[];for($n=0;$n<3;$n++){$pick=rnd($s,count($corners));[$cx,$cy]=$corners[$pick];array_splice($corners,$pick,1);$cx+=rnd($s,3)-1;$cy+=rnd($s,3)-1;$starts[]=[$cx,$cy];for($dy=-2;$dy<=2;$dy++)for($dx=-2;$dx<=2;$dx++){$q=($cy+$dy)*$s['w']+$cx+$dx;$s['tiles'][$q]['ground']='grass';$s['tiles'][$q]['relief']=null;}$s['tiles'][$cy*$s['w']+$cx+1]['resource']='copper';$s['tiles'][($cy+1)*$s['w']+$cx]['resource']='stone';$s['tiles'][($cy+1)*$s['w']+$cx]['relief']='hill';}break;}$t=$s['tiles'][$valid[rnd($s,count($valid))]];$p=[$t['x'],$t['y']];
        $starts[]=$p;[$x,$y]=$p;$radius=$fallback?2:1;for($dy=-$radius;$dy<=$radius;$dy++)for($dx=-$radius;$dx<=$radius;$dx++){$k=($y+$dy)*$s['w']+$x+$dx;$s['tiles'][$k]['ground']='grass';$s['tiles'][$k]['relief']=null;}
        $s['tiles'][$y*$s['w']+$x+1]['resource']='copper';$s['tiles'][($y+1)*$s['w']+$x]['resource']='stone';$s['tiles'][($y+1)*$s['w']+$x]['relief']='hill';
    }
    // Fluss vom nördlichen Hochland in Richtung südlicher Küste, keine Sprünge.
    $x=12+rnd($s,8);for($y=3;$y<$s['h']-2;$y++){ $k=$y*$s['w']+$x;if($s['tiles'][$k]['ground']!=='water')$s['tiles'][$k]['river']=true;if($y%3===0&&$x>3){$x--;if($s['tiles'][$y*$s['w']+$x]['ground']!=='water')$s['tiles'][$y*$s['w']+$x]['river']=true;}}
    if($large)foreach($centers as [$rx,$ry]){
        $riverX=$rx;for($riverY=$ry;$riverY<$s['h']-2;$riverY++){
            $key=worldIndex($s,$riverX,$riverY);if(isWater($s['tiles'][$key]))break;$s['tiles'][$key]['river']=true;
            if($riverY%3===0){$riverX=worldX($s,$riverX-1);$key=worldIndex($s,$riverX,$riverY);if($key===null||isWater($s['tiles'][$key]))break;$s['tiles'][$key]['river']=true;}
        }
    }
    foreach($s['tiles'] as $k=>$t)if($t['ground']==='water'){foreach(neighbourKeys($s,$t['x'],$t['y']) as $n)if(!in_array($s['tiles'][$n]['ground'],['water','shallow','ice'],true)){$s['tiles'][$k]['ground']='shallow';break;}}
    for($attempt=0;$attempt<30;$attempt++){$lx=5+rnd($s,$s['w']-10);$ly=4+rnd($s,$s['h']-8);$okay=true;foreach($starts as $p)if(max(abs($p[0]-$lx),abs($p[1]-$ly))<4)$okay=false;for($dy=-1;$dy<=2;$dy++)for($dx=-1;$dx<=2;$dx++)if(in_array($s['tiles'][($ly+$dy)*$s['w']+$lx+$dx]['ground'],['water','shallow','ice'],true))$okay=false;if(!$okay)continue;for($dy=0;$dy<2;$dy++)for($dx=0;$dx<2;$dx++){$t=&$s['tiles'][($ly+$dy)*$s['w']+$lx+$dx];$t['ground']='shallow';$t['waterKind']='lake';$t['resource']=null;$t['vegetation']=null;$t['relief']=null;unset($t);}break;}
    foreach($starts as [$sx,$sy]){$hasCopper=false;foreach(neighbourKeys($s,$sx,$sy) as $k)if($s['tiles'][$k]['resource']==='copper'&&!$s['tiles'][$k]['river']&&!isWater($s['tiles'][$k]))$hasCopper=true;if(!$hasCopper)foreach(neighbourKeys($s,$sx,$sy) as $k)if(!$s['tiles'][$k]['river']&&!isWater($s['tiles'][$k])){$s['tiles'][$k]['resource']='copper';break;}}
    foreach($starts as [$sx,$sy]){foreach(neighbourKeys($s,$sx,$sy) as $k){$t=$s['tiles'][$k];if(!isWater($t)&&!$t['river']&&$t['resource']===null){$s['tiles'][$k]['resource']='iron';break;}}}
    return $starts;
}
