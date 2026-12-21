'use strict';
const fs=require('node:fs');
for(const file of ['spiel/index.php','spiel/graphics.php','spiel/assets/game.js']){
 let s=fs.readFileSync(file,'utf8').replaceAll('v=produktion1','v=stadtnamen1');
 if(file.endsWith('game.js'))s=s.replace("()=>send('found',{unit:u.id})","()=>typeof openFoundingDialog==='function'?openFoundingDialog(u):message('Die Spieloberfläche wird noch geladen.')");
 fs.writeFileSync(file,s);
}
for(const file of ['tools/package.php','tools/manifest.php'])fs.writeFileSync(file,fs.readFileSync(file,'utf8').replaceAll('0.14.0-stadtproduktion','0.14.1-stadtnamen'));
