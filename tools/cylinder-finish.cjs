'use strict';
const fs=require('node:fs');
let file='tools/status-ui-source.js',s=fs.readFileSync(file,'utf8');s=s.replace('(c.x+.5)*128*zoom','(mapFocusX(c.x,width)+.5)*128*zoom').replace('(u.x+.5)*128*zoom','(mapFocusX(u.x,width)+.5)*128*zoom');fs.writeFileSync(file,s);
file='spiel/assets/interface.js';s=fs.readFileSync(file,'utf8').replace('(x+.5)*128*zoom',"(mapFocusX(x,$('map').clientWidth)+.5)*128*zoom");
s=s.replace("text('h2','Steuerung ohne Zahlenblock',el);","text('h2','Weltkarte',el);text('p','Neue Partien spielen auf 160 × 100 Feldern. Der linke und rechte Rand sind verbunden: Bewege Einheiten nach Westen oder Osten, um die Welt zu umrunden. Auch beim Verschieben der Karte setzt sich die Landschaft über diesen Übergang fort. Nord- und Südpol bleiben begrenzt. Ältere Partien behalten ihre bisherige Karte.',el);text('h2','Steuerung ohne Zahlenblock',el);");fs.writeFileSync(file,s);
file='spiel/private/orders.php';s=fs.readFileSync(file,'utf8').replace("if($action==='disembark'){$x=(int)($p['x']??-1);","if($action==='disembark'){$x=worldX($s,(int)($p['x']??-1));");fs.writeFileSync(file,s);
for(const file of ['spiel/index.php','spiel/graphics.php','spiel/assets/game.js'])fs.writeFileSync(file,fs.readFileSync(file,'utf8').replaceAll('v=kuesten1','v=welt1').replaceAll('camera.js?v=1','camera.js?v=welt1').replaceAll('network-topology.js?v=c1','network-topology.js?v=welt1'));
file='spiel/referenz.html';fs.writeFileSync(file,fs.readFileSync(file,'utf8').replaceAll('network-topology.js?v=c1','network-topology.js?v=welt1'));
for(const file of ['tools/package.php','tools/manifest.php'])fs.writeFileSync(file,fs.readFileSync(file,'utf8').replaceAll('0.14.2-kuesten','0.15.0-zylinderwelt'));
