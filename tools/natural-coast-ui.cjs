'use strict';
const fs=require('node:fs');let file='spiel/assets/game.js',s=fs.readFileSync(file,'utf8');
s=s.replace("async function list(){", "async function list(){if(!textures['coast-1-v1']){const coastSheet=await PIXI.Assets.load('assets/coastal-details.json');Object.assign(textures,coastSheet.textures);}");
s=s.replace("sprite('coast-'+coast,x,y)","sprite(EpochalonNetworks.coastKey(t,coast),x,y)").replace("sprite('edge-coast-corner-'+edge.corner,x,y)","sprite(EpochalonNetworks.coastKey(t,edge.corner,true),x,y)");
s=s.replace("}}if(t.river)sprite('river-'", "}}for(const key of EpochalonNetworks.coastRocks(t,state.tiles,state.w,state.h,state.wrapX))sprite(key,x,y);if(t.river)sprite('river-'");fs.writeFileSync(file,s);
for(const file of ['spiel/assets/reference.js','tools/c-reference-source.js']){
 s=fs.readFileSync(file,'utf8').replace("const sprite=(key,x,y)=>", "const coastDetails=await PIXI.Assets.load('assets/coastal-details.json');Object.assign(textures,coastDetails.textures);\n const sprite=(key,x,y)=>");
 s=s.replace("sprite('coast-'+coast,t.x,t.y)","sprite(EpochalonNetworks.coastKey(t,coast),t.x,t.y)").replace("sprite('edge-coast-corner-'+edge.corner,t.x,t.y)","sprite(EpochalonNetworks.coastKey(t,edge.corner,true),t.x,t.y)");
 s=s.replace("}if(t.river)sprite('river-'", "}for(const key of EpochalonNetworks.coastRocks(t,tiles,12,8))sprite(key,t.x,t.y);if(t.river)sprite('river-'");fs.writeFileSync(file,s);
}
for(const file of ['spiel/index.php','spiel/graphics.php','spiel/assets/game.js'])fs.writeFileSync(file,fs.readFileSync(file,'utf8').replaceAll('v=tests1','v=naturkueste1'));
file='spiel/referenz.html';fs.writeFileSync(file,fs.readFileSync(file,'utf8').replace('network-topology.js?v=welt1','network-topology.js?v=naturkueste1').replace('reference.js?v=kuesten1','reference.js?v=naturkueste1'));
for(const file of ['tools/package.php','tools/manifest.php'])fs.writeFileSync(file,fs.readFileSync(file,'utf8').replaceAll('0.16.0-testwerkzeuge','0.16.1-naturkuesten'));
