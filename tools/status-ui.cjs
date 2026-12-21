'use strict';
const fs=require('node:fs');
function change(file,from,to){const s=fs.readFileSync(file,'utf8');if(!s.includes(from))throw Error('Text fehlt in '+file+': '+from.slice(0,60));fs.writeFileSync(file,s.replace(from,to));}
change('spiel/assets/interface.js',"function selection(){const el=$('selection');el.replaceChildren();","function selectionActions(el){el.replaceChildren();");
change('spiel/assets/interface.js',"btn('Archiv anzeigen',","const showArchiveButton=btn('Archiv anzeigen',");
change('spiel/assets/interface.js',"if(state.phase==='ai')btn('Unterbrochene Runde fortsetzen',()=>baseSend('continueTurn'),$('selection'));","if(state.phase==='ai'&&!document.body.classList.contains('compact-ui'))btn('Unterbrochene Runde fortsetzen',()=>baseSend('continueTurn'),$('selection'));");
// Grafikdiagnose behält ihre eigene Oberfläche und die bisherige Auswahlfunktion.
const ui='spiel/assets/interface.js';fs.appendFileSync(ui,"\n// Statusleiste und Overlay-Menüs\n"+fs.readFileSync('tools/status-ui-source.js','utf8'));
change('spiel/assets/game.js',"$('dialog').open||/INPUT", "document.querySelector('dialog[open]')||/INPUT");
change('spiel/assets/game.js',"assets/interface.js?v=keys1","assets/interface.js?v=panels1");
for(const file of ['spiel/index.php','spiel/graphics.php']){change(file,'assets/game.js?v=keys1','assets/game.js?v=panels1');change(file,'href="assets/style.css"','href="assets/style.css?v=panels1"');}
change('spiel/index.php','<body class="game">','<body class="game compact-ui">');
change('spiel/index.php','<button id="help">Spielhilfe</button>','<button id="help">Spielhilfe</button>');
change('spiel/assets/game.js',"}catch(e){message(e);}}\nfunction sprite", "return true;}catch(e){message(e);return false;}}\nfunction sprite");
for(const file of ['tools/package.php','tools/manifest.php']){const s=fs.readFileSync(file,'utf8');fs.writeFileSync(file,s.replaceAll('0.11.1-tastatur','0.12.0-dialoge'));}
