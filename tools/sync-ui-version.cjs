'use strict';
const fs=require('node:fs'),version=JSON.parse(fs.readFileSync('spiel/private/versions.json','utf8')).releases[0].version;
for(const file of ['spiel/index.php','spiel/assets/game.js']){
 let source=fs.readFileSync(file,'utf8');if(file==='spiel/index.php'&&!source.includes('assets/order-planning.js'))source=source.replace('<script src="assets/game.js','<script src="assets/order-planning.js?v='+version+'"></script><script src="assets/game.js');
 fs.writeFileSync(file,source.replace(/(assets\/(?:style\.css|camera\.js|network-topology\.js|order-planning\.js|game\.js|testing\.js|interface\.js)\?v=)[^"'<>\s]+/g,'$1'+version));
}
