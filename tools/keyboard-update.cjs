'use strict';
const fs=require('node:fs');
function change(file,from,to){const s=fs.readFileSync(file,'utf8');if(!s.includes(from))throw Error('Text fehlt: '+file+' '+from.slice(0,70));fs.writeFileSync(file,s.replace(from,to));}
const game='spiel/assets/game.js',source=fs.readFileSync(game,'utf8'),start=source.indexOf("document.addEventListener('keydown',"),end=source.indexOf(';const uiScript=',start);
if(start<0||end<0)throw Error('Tastaturhandler fehlt');
const handler=`document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.isComposing||e.repeat||e.ctrlKey||e.altKey||e.metaKey||$('dialog').open||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.target.isContentEditable||e.target.closest('button,a,[contenteditable]:not([contenteditable="false"])'))return;
 if(e.key==='Enter'){e.preventDefault();send('turn');return;}
 const key=(e.key||'').toLowerCase();
 const dir={Numpad7:[-1,-1],Numpad8:[0,-1],Numpad9:[1,-1],Numpad4:[-1,0],Numpad6:[1,0],Numpad1:[-1,1],Numpad2:[0,1],Numpad3:[1,1]}[e.code]||{w:[0,-1],a:[-1,0],s:[0,1],d:[1,0],q:[-1,-1],e:[1,-1],y:[-1,1],z:[-1,1],c:[1,1],ArrowUp:[0,-1],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowRight:[1,0]}[e.key?.startsWith('Arrow')?e.key:key];
 if(!selected?.unit)return;
 if(dir){e.preventDefault();send('move',{unit:selected.unit,dx:dir[0],dy:dir[1]});}
 else if(e.code==='Numpad5'||key==='x'){e.preventDefault();send('wait',{unit:selected.unit});}
})`;
fs.writeFileSync(game,source.slice(0,start)+handler+source.slice(end));
change(game,'assets/interface.js?v=c1','assets/interface.js?v=keys1');
const ui='spiel/assets/interface.js';
const before=fs.readFileSync(ui,'utf8'),lines=before.split('\n');const old=lines.find(l=>l.startsWith("document.addEventListener('keydown',"));if(!old)throw Error('Warten-Handler fehlt');change(ui,old+'\n','');
change(ui,'Warten · 5','Warten · X / Num 5');
change(ui,'Weltkarte. Einheit mit Ziffernblock bewegen, Enter für nächste Runde.','Weltkarte. Einheit mit WASD oder Pfeiltasten bewegen. Q/E/Y/C für Diagonalen, auch Z statt Y. X wartet. Alternativ Ziffernblock. Enter für nächste Runde.');
change(ui,"text('h1','Epochalon · Spielhilfe',el);","text('h1','Epochalon · Spielhilfe',el);text('h2','Steuerung ohne Zahlenblock',el);text('p','Einheit auf der Karte auswählen. W/A/S/D oder Pfeiltasten bewegen nach Norden/Westen/Süden/Osten. Diagonal: Q nach Nordwesten, E nach Nordosten, Y oder Z nach Südwesten, C nach Südosten. X wartet. Alternativ Ziffernblock 7/8/9, 4/6, 1/2/3 und 5 zum Warten. Enter beendet die Runde. Bei geöffneten Dialogen und in Eingabefeldern sind die Spieltasten ausgesetzt. Mit der Maus Einheit und Ziel anklicken; entfernte Ziele nach Wegvorschau bestätigen. Mausrad zoomt, Ziehen verschiebt die Karte.',el);");
change('spiel/index.php','Ziffernblock: bewegen · 5: warten<br>Mausrad: Zoom · Ziehen: Karte verschieben','WASD / Pfeiltasten: bewegen<br>Q/E: diagonal nach NW/NO · Y oder Z/C: SW/SO<br>X: warten · Enter: nächste Runde<br>Alternativ Ziffernblock · 5: warten<br>Mausrad: Zoom · Ziehen: Karte verschieben');
for(const file of ['spiel/index.php','spiel/graphics.php'])change(file,'assets/game.js?v=c1','assets/game.js?v=keys1');
change('KURZANLEITUNG.md','Version 0.11.0-c-pruefung','Version 0.11.1-tastatur');
change('KURZANLEITUNG.md','acht Richtungen per Ziffernblock oder Maus, 5 wartet.','Bewegung mit W/A/S/D oder Pfeiltasten; Diagonalen mit Q (NW), E (NO), Y oder Z (SW) und C (SO). X wartet. Alternativ Ziffernblock oder Maus, Num 5 wartet. Spieltasten sind in Dialogen, Eingabefeldern und auf fokussierten Schaltflächen/Links ausgesetzt.');
for(const file of ['tools/package.php','tools/manifest.php']){const s=fs.readFileSync(file,'utf8');fs.writeFileSync(file,s.replaceAll('0.11.0-c-pruefung','0.11.1-tastatur'));}
