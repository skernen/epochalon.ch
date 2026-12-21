'use strict';
const fs=require('node:fs'),file='spiel/assets/interface.js';let source=fs.readFileSync(file,'utf8');
const start=source.indexOf('// Datenbasierte Spielhilfe;'),legacy=source.indexOf('async function help(){'),end=source.indexOf('const difficulty=',start>=0?start:legacy);
if(end<0||start<0&&legacy<0)throw Error('Spielhilfe-Einstieg fehlt');
if(start<0){const old=source.slice(legacy,end),intro=old.slice(old.indexOf("text('h2','Weltkarte'"),old.indexOf(' for(const n of catalog.nodes)'));fs.writeFileSync('tools/help-basics-source.js','function renderHelpBasics(el){\n'+intro.trim()+'\n}\n');}
source=source.slice(0,start>=0?start:legacy)+fs.readFileSync('tools/help-ui-source.js','utf8')+'\n'+fs.readFileSync('tools/help-basics-source.js','utf8')+'\n'+source.slice(end);
source=source.replace(/const helpBeforeVictory=help;help=async function\(\)\{await helpBeforeVictory\(\);if\(\$\('dialog'\)\.open\)victoryHelp\(\$\('dialogContent'\)\);\};\$\('help'\)\.onclick=help;\n/,'');
fs.writeFileSync(file,source);
