'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),ctx={};vm.createContext(ctx);vm.runInContext(fs.readFileSync('spiel/assets/network-topology.js','utf8'),ctx);const N=ctx.EpochalonNetworks;let checks=0;const ok=(v,label)=>{assert.ok(v,label);checks++;};
const fixture=()=>Array.from({length:9},(_,i)=>({x:i%3,y:Math.floor(i/3),ground:'grass',improvements:[]}));
for(const ground of ['water','shallow','ice','unknown'])for(const side of [1,3,5,7]){const tiles=fixture();tiles[4].ground=ground;tiles[side].ground='sand';ok(N.edges(tiles[4],tiles,3,3).sand===0,'Keine Wüstenfarbe auf '+ground);}
for(const ground of ['grass','steppe','marsh','tundra']){const tiles=fixture();tiles[4].ground=ground;tiles[1].ground='sand';ok(N.edges(tiles[4],tiles,3,3).sand===1,'Sandübergang auf trockenem Land bleibt erhalten');}
const canal=fixture();canal[4].improvements=['B9-I1'];canal[1].ground='sand';ok(N.edges(canal[4],canal,3,3).sand===0,'Kein Sandstreifen im Kanal');
const tiles=fixture();tiles[4].ground='shallow';for(const t of tiles)if(t!==tiles[4])t.ground='unknown';ok(N.coastRocks(tiles[4],tiles,3,3).length===0,'Keine Felsen aus unerforschtem Land ableiten');
const expectedSides=[[1,16],[5,64],[7,1],[3,4]];for(const [k,side] of expectedSides){tiles[k].ground='grass';const keys=N.coastRocks(tiles[4],tiles,3,3);ok(keys.some(key=>key==='coast-rock-water-'+side+'-v'+N.coastVariant(tiles[k])),'Wasserhälfte verweist auf Nachbarland und korrekte Seite');tiles[k].ground='unknown';}
const wrapped=Array.from({length:12},(_,i)=>({x:i%4,y:Math.floor(i/4),ground:'water',improvements:[]}));wrapped[7].ground='sand';ok(N.coastRocks(wrapped[4],wrapped,4,3,true).includes('coast-rock-water-4-v'+N.coastVariant(wrapped[7])),'Felsvorsprung über Zylindernaht korrekt zugeordnet');ok(N.coastRocks(wrapped[4],wrapped,4,3,false).length===0,'Begrenzte Karte bleibt begrenzt');
const variants=new Set();for(let y=0;y<50;y++)for(let x=0;x<50;x++){const t={x,y};variants.add(N.coastVariant(t));ok(N.coastKey(t,5)===N.coastKey(JSON.parse(JSON.stringify(t)),5),'Neuladen ändert Küstenmotiv nicht');}
ok(variants.size===3,'Drei Küstenvarianten genutzt');
const manifest=JSON.parse(fs.readFileSync('spiel/assets/manifest.json','utf8')),keys=new Set(manifest.assets.map(a=>a.key)),sheet=JSON.parse(fs.readFileSync('spiel/assets/coastal-details.json','utf8'));
for(const t of [{x:0,y:0},{x:1,y:2},{x:3,y:7},{x:159,y:99}])for(let mask=0;mask<256;mask++){if(!(mask&170))ok(keys.has(N.coastKey(t,mask)),'Küstenvariante registriert');if(!(mask&85))ok(keys.has(N.coastKey(t,mask,true)),'Buchtenvariante registriert');}
ok(Object.keys(sheet.frames).length===76&&sheet.meta.size.w<=2048&&sheet.meta.size.h<=2048,'Zusatzatlas vollständig und begrenzt');
const game=fs.readFileSync('spiel/assets/game.js','utf8');ok(game.includes('EpochalonNetworks.coastRocks(t,state.tiles,state.w,state.h,state.wrapX)')&&game.includes('EpochalonNetworks.coastKey(t,coast)'),'Produktive Karte verwendet Varianten und Wasserfelsen');
console.log(checks+' Naturküsten-/Wüsten-/Nahtprüfungen bestanden.');
