'use strict';
const fs=require('node:fs'),dir='spiel/private/';
// Gleiche zylindrische Entfernung für alle Nahbereichsregeln und KI-Bewertungen.
const expr="(\\$[A-Za-z_][A-Za-z_0-9]*(?:\\[[^\\]\\r\\n]+\\])*)";
const distance=new RegExp("max\\(abs\\("+expr+"\\['x'\\]-"+expr+"\\['x'\\]\\),abs\\(\\1\\['y'\\]-\\2\\['y'\\]\\)\\)",'g');
for(const name of fs.readdirSync(dir).filter(n=>n.endsWith('.php'))){
 let s=fs.readFileSync(dir+name,'utf8');s=s.replace(distance,(_,a,b)=>`worldDistance($s,${a},${b})`);
 if(name==='paths.php'){
  s=s.replaceAll("$s['tiles'][$b*$s['w']+$a]","$s['tiles'][worldIndex($s,$a,$b)]");
  s=s.replace("max(abs($home['x']-$x),abs($home['y']-$y))","worldDistance($s,$home,['x'=>$x,'y'=>$y])");
 }
 if(name==='orders.php'){
  s=s.replace("    hydrate($s);","    hydrate($s);if(isset($p['x'])&&is_int($p['x']))$p['x']=worldX($s,$p['x']);");
  s=s.replace("if($action==='move'){if(!stepUnit", "if($action==='move'){if(abs((int)($p['dx']??0))>1||abs((int)($p['dy']??0))>1)throw new RuntimeException('Nur benachbarte Bewegung erlaubt.');if(!stepUnit");
  s=s.replace("max(abs($x-$u['x']),abs($y-$u['y']))","worldDistance($s,['x'=>$x,'y'=>$y],$u)");
 }
 if(name==='activation.php')s=s.replace("$key=worldIndex($s,$x,$y);if($key===null)continue;","$key=worldIndex($s,$x,$y);if($key===null)continue;$x=worldX($s,$x);");
 if(name==='ferries.php')s=s.replace("$nx=$x+$dx;","$nx=worldX($s,$x+$dx);");
 if(name==='medieval.php')s=s.replaceAll("abs($n['x']-$t['x'])+abs($n['y']-$t['y'])","abs(worldDeltaX($s,$t['x'],$n['x']))+abs($n['y']-$t['y'])");
 if(name==='information.php')s=s.replace("max(abs($x-$city['x']),abs($y-$city['y']))","worldDistance($s,['x'=>$x,'y'=>$y],$city)");
 if(name==='future.php'){
  s=s.replace("max(abs($x-$home['x']),abs($y-$home['y']))","worldDistance($s,['x'=>$x,'y'=>$y],$home)");
  s=s.replace("worldIndex($s,$t['x'],$t['y']):null","(worldPositionValid($s,$t['x'],$t['y'])?worldIndex($s,$t['x'],$t['y']):null):null");
  s=s.replace("max(0,min($s['w']-1,$u['x']+6))","(($s['wrapX']??false)?worldX($s,$u['x']+6):max(0,min($s['w']-1,$u['x']+6)))");
 }
 if(name==='ai.php')s=s.replaceAll("'dx'=>$target['x']-$u['x']","'dx'=>worldDeltaX($s,$u['x'],$target['x'])");
 if(name==='ai-strategy.php')for(const v of ['a','b'])s=s.replace(`max(abs($${v}['key']%$s['w']-$u['x']),abs(intdiv($${v}['key'],$s['w'])-$u['y']))`,`worldDistance($s,['x'=>$${v}['key']%$s['w'],'y'=>intdiv($${v}['key'],$s['w'])],$u)`);
 if(name==='state-validation.php'){
  s=s.replaceAll('[1,2,3,4,5,6,7,8,9,10,11]','[1,2,3,4,5,6,7,8,9,10,11,12]');
  s=s.replace('    validateVictoryState($s);',"    if(isset($s['wrapX'])&&!is_bool($s['wrapX']))throw new RuntimeException('Welttopologie ungültig.');\n    validateVictoryState($s);");
  s=s.replace(/worldIndex\(\$s,([^,]+),([^\)]+)\)===null/g,'!worldPositionValid($s,$1,$2)');
 }
 if(name==='simulation.php'){
  s=s.replace("'ruleVersion'=>11","'ruleVersion'=>12").replace('[1,2,3,4,5,6,7,8,9,10,11]','[1,2,3,4,5,6,7,8,9,10,11,12]');
  s=s.replace("    $s+=['difficulty'", "    if($s['ruleVersion']===11){$s['previousRuleVersion']??=11;$s['ruleVersion']=12;}\n    $s['wrapX']??=false;\n    $s+=['difficulty'");
 }
 fs.writeFileSync(dir+name,s);
}
