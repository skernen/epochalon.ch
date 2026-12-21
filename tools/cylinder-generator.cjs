'use strict';
const fs=require('node:fs'),file='spiel/private/world.php';let s=fs.readFileSync(file,'utf8');
const replace=(a,b)=>{if(!s.includes(a))throw Error('Generatorstelle fehlt: '+a.slice(0,55));s=s.replace(a,b);};
replace("    $centers=[];for($i=0;$i<4;$i++)$centers[]=[5+rnd($s,$s['w']-10),4+rnd($s,$s['h']-8),5+rnd($s,5),4+rnd($s,4)];",`    $large=$s['w']*$s['h']>2000;$minimumStartDistance=$large?20:7;
    $centers=[];for($i=0;$i<($large?(int)ceil($s['w']*$s['h']/900):4);$i++)$centers[]=$large?[rnd($s,$s['w']),4+rnd($s,$s['h']-8),8+rnd($s,10),6+rnd($s,8)]:[5+rnd($s,$s['w']-10),4+rnd($s,$s['h']-8),5+rnd($s,5),4+rnd($s,4)];`);
replace("(($x-$cx)/$rx)**2","(worldDeltaX($s,$cx,$x)/$rx)**2");
replace("if($x<2||$x>=$s['w']-2||$y<2||$y>=$s['h']-2)","if((!($s['wrapX']??false)&&($x<2||$x>=$s['w']-2))||$y<2||$y>=$s['h']-2)");
replace('function($k)use($s,$starts)','function($k)use($s,$starts,$minimumStartDistance)');
replace("max(abs($t['x']-$p[0]),abs($t['y']-$p[1]))<7","worldDistance($s,$t,['x'=>$p[0],'y'=>$p[1]])<$minimumStartDistance");
replace("max(abs($fx-$p[0]),abs($fy-$p[1]))<7","worldDistance($s,['x'=>$fx,'y'=>$fy],['x'=>$p[0],'y'=>$p[1]])<$minimumStartDistance");
replace("$corners=[[5,5],[26,5],[5,14],[26,14]]","$corners=[[5,5],[$s['w']-6,5],[5,$s['h']-6],[$s['w']-6,$s['h']-6]]");
replace("    foreach($s['tiles'] as $k=>$t)if($t['ground']==='water')",`    if($large)foreach($centers as [$rx,$ry]){
        $riverX=$rx;for($riverY=$ry;$riverY<$s['h']-2;$riverY++){
            $key=worldIndex($s,$riverX,$riverY);if(isWater($s['tiles'][$key]))break;$s['tiles'][$key]['river']=true;
            if($riverY%3===0){$riverX=worldX($s,$riverX-1);$key=worldIndex($s,$riverX,$riverY);if($key===null||isWater($s['tiles'][$key]))break;$s['tiles'][$key]['river']=true;}
        }
    }
    foreach($s['tiles'] as $k=>$t)if($t['ground']==='water')`);
fs.writeFileSync(file,s);
for(const file of ['spiel/private/backup.php'])fs.writeFileSync(file,fs.readFileSync(file,'utf8').replaceAll('[1,2,3,4,5,6,7,8,9,10,11]','[1,2,3,4,5,6,7,8,9,10,11,12]'));
const graphics='spiel/private/graphics-fixture.php';fs.writeFileSync(graphics,fs.readFileSync(graphics,'utf8').replace("createGame(2027,'normal',[])","createGame(2027,'normal',['w'=>32,'h'=>20,'wrapX'=>false])"));
