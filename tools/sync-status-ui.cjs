'use strict';
const fs=require('node:fs'),file='spiel/assets/interface.js',marker='// Statusleiste und Overlay-Menüs\n',source=fs.readFileSync(file,'utf8'),index=source.indexOf(marker);
if(index<0)throw Error('Statusoberfläche fehlt');
fs.writeFileSync(file,source.slice(0,index)+marker+fs.readFileSync('tools/status-ui-source.js','utf8'));
