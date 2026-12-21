'use strict';
const fs=require('node:fs');
for(const file of fs.readdirSync('tests').filter(n=>n.endsWith('.php')&&n!=='small-world.php')){
 let s=fs.readFileSync('tests/'+file,'utf8');
 if(s.includes('createGame(')){
  s=s.replaceAll('createGame(','smallGame(');
  const declaration=s.indexOf('declare(strict_types=1);');
  if(declaration>=0&&declaration<150)s=s.slice(0,declaration+24)+"\nrequire_once __DIR__.'/small-world.php';"+s.slice(declaration+24);
  else s=s.replace('<?php',"<?php\nrequire_once __DIR__.'/small-world.php';");
 }
 s=s.replaceAll("['ruleVersion']===11","['ruleVersion']===12");
 fs.writeFileSync('tests/'+file,s);
}
let file='tests/status-ui.cjs',s=fs.readFileSync(file,'utf8');s=s.replace("vm.createContext(context);vm.runInContext(fs.readFileSync('spiel/assets/interface.js','utf8'),context);","vm.createContext(context);vm.runInContext(fs.readFileSync('spiel/assets/camera.js','utf8'),context);vm.runInContext(fs.readFileSync('spiel/assets/interface.js','utf8'),context);");fs.writeFileSync(file,s);
file='tests/city-labels.cjs';s=fs.readFileSync(file,'utf8').replace("for(const c of state.cities)","for(const c of EpochalonCamera.copies(state.cities,drawnBounds,state.w,state.wrapX))");s=s.replace('EpochalonCamera:{contains:','EpochalonCamera:{copies:objects=>objects,contains:');fs.writeFileSync(file,s);
file='spiel/private/backup.php';fs.writeFileSync(file,fs.readFileSync(file,'utf8').replace("'ruleVersion'=>11","'ruleVersion'=>12"));
file='spiel/private/state-validation.php';fs.writeFileSync(file,fs.readFileSync(file,'utf8').replace("max(abs($u['x']-$k%$w),abs($u['y']-intdiv($k,$w)))","worldDistance($s,$u,['x'=>$k%$w,'y'=>intdiv($k,$w)])"));
