'use strict';
const fs=require('fs'),file='spiel/assets/interface.js';let s=fs.readFileSync(file,'utf8');const start=s.indexOf('// Nation wird pro neuer Partie gewählt;'),end=s.indexOf('const baseRender=render,baseSend=send');if(end<0)throw Error('Einfügepunkt fehlt');fs.writeFileSync(file,s.slice(0,start<0?end:start)+fs.readFileSync('tools/nations-ui-source.js','utf8')+'\n'+s.slice(end));
