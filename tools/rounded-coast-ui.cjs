'use strict';
const fs=require('node:fs');
for(const file of ['spiel/assets/reference.js','tools/c-reference-source.js']){
 let s=fs.readFileSync(file,'utf8');
 s=s.replace("const sheet=await PIXI.Assets.load('assets/networks.json');Object.assign(textures,sheet.textures);","const sheet=await PIXI.Assets.load('assets/networks.json');Object.assign(textures,sheet.textures);const corners=await PIXI.Assets.load('assets/connections-2.json');Object.assign(textures,corners.textures);");
 s=s.replace("if(coast)sprite('coast-'+coast,t.x,t.y);}","if(coast)sprite('coast-'+coast,t.x,t.y);const edge=EpochalonNetworks.edges(t,tiles,12,8);if(edge.corner)sprite('edge-coast-corner-'+edge.corner,t.x,t.y);}");
 fs.writeFileSync(file,s);
}
for(const file of ['spiel/index.php','spiel/graphics.php','spiel/assets/game.js'])fs.writeFileSync(file,fs.readFileSync(file,'utf8').replaceAll('v=stadtnamen1','v=kuesten1'));
fs.writeFileSync('spiel/referenz.html',fs.readFileSync('spiel/referenz.html','utf8').replace('reference.js?v=c1','reference.js?v=kuesten1'));
for(const file of ['tools/package.php','tools/manifest.php'])fs.writeFileSync(file,fs.readFileSync(file,'utf8').replaceAll('0.14.1-stadtnamen','0.14.2-kuesten'));
