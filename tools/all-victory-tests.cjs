'use strict';
const fs=require('node:fs');function change(file,from,to){const s=fs.readFileSync(file,'utf8');if(!s.includes(from))throw Error('Text fehlt in '+file+': '+from.slice(0,80));fs.writeFileSync(file,s.replace(from,to));}
for(const name of ['future','medieval','industrial','information','modern']){const file='tests/'+name+'.php';let s=fs.readFileSync(file,'utf8');s=s.replace('declare(strict_types=1);',"declare(strict_types=1);\nrequire_once __DIR__.'/continue-fixture.php';");
 const line=s.split('\n').find(l=>new RegExp('^function [a-z]Rounds\\(').test(l));if(!line)throw Error('Rundenhelfer fehlt: '+name);
 let next=line.replaceAll("$s=command($s,0,'turn',[]);","$s=continueContentFixture(command($s,0,'turn',[]));");s=s.replace(line,next);fs.writeFileSync(file,s);}
const v='tests/victory.php';change(v,"$s['victory']=victoryDefaults($enabled)","$s['victory']=victoryDefaults()");
change(v,"$s=vBase(['science']);$s['cities'][0]", "$s=vBase(['science']);foreach(array_keys($s['civs']) as $slot)fUnit($s,'L2-Z2',28+$slot,18,$slot);$s['cities'][0]");
let s=fs.readFileSync(v,'utf8');const initial=s.split('\n').find(l=>l.startsWith('vOk(createGame(601)'));
s=s.replace(initial,"vOk(createGame(601)['victory']['enabled']===array_keys(victoryTypes()),'Neue Partien aktivieren alle drei Siegwege');vOk(createGame(601,'hard')['victory']['enabled']===array_keys(victoryTypes()),'Alle Siegwege gelten auch bei anderer Schwierigkeit');vReject(fn()=>victoryDefaults(['culture']),'Alte Sicherung mit unbekanntem Siegweg wird abgewiesen');vReject(fn()=>victoryDefaults(['science','science']),'Alte Sicherung mit doppelten Siegwegen wird abgewiesen');");
s=s.replace("$s['ruleVersion']===9","$s['ruleVersion']===10").replace("vReject(fn()=>createGame(601,'normal',[[]]),'Nichttextliche Siegwege werden neutral abgewiesen')","vReject(fn()=>victoryDefaults([[]]),'Nichttextliche Siegwege in alten Sicherungen werden neutral abgewiesen')");fs.writeFileSync(v,s);
change('tests/strategy.php',"$s['ruleVersion']===9","$s['ruleVersion']===10");
// Entferne historische Auswahlargumente aus lokalen Tests und Szenarien.
for(const file of fs.readdirSync('tests').filter(n=>n.endsWith('.php')).map(n=>'tests/'+n)){
 let s=fs.readFileSync(file,'utf8');s=s.replace(/createGame\((\d+|'[^']*'|\$[a-zA-Z]+),\s*('(?:easy|normal|hard)'),\s*\[(?:'[^']*'(?:,'[^']*')*)?\]\)/g,'createGame($1,$2)');fs.writeFileSync(file,s);
}
change('tests/victory-http.php',"createGame(2027,'easy',$enabled)","createGame(2027,'easy')");
// Wissenschaftstests benötigen lebende Mitspieler, da nun auch Weltherrschaft aktiv ist.
change('tests/victory-http.php',"$s['units']=[];", "$s['units']=[];if($enabled===['science'])foreach(array_keys($s['civs']) as $slot){$s['units'][]=['id'=>$s['nextUnit']++,'owner'=>$slot,'type'=>'L2-Z2','x'=>28+$slot,'y'=>18,'mp'=>12,'hp'=>100,'experience'=>0,'job'=>null,'aboard'=>null,'route'=>[],'home'=>null];}");
const http='tests/victory-http.php';s=fs.readFileSync(http,'utf8');const oldLines=s.split('\n').filter(l=>l.startsWith("[$status,$body]=request('api.php',json_encode(['action'=>'new','victories'"));if(oldLines.length!==2)throw Error('HTTP-Fälle fehlen');
s=s.replace(oldLines[0],"foreach([[],['science'],['science','culture'],'science'] as $attempt){[$status,$body]=request('api.php',json_encode(['action'=>'new','victories'=>$attempt]),$csrf);ok($status===200,'HTTP: Historische Siegwegauswahl kann keine feste Siegregel verändern');$configuredGame=(int)json_decode($body,true)['id'];[$status,$body]=request('api.php?game='.$configuredGame);ok(json_decode($body,true)['victory']['enabled']===array_keys(victoryTypes()),'HTTP: Alle drei Siegwege bleiben serverseitig aktiv');}").replace(oldLines[1],'');fs.writeFileSync(http,s);
