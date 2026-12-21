'use strict';
// Unveränderte Referenzfunktionen aus der zuletzt ausgelieferten Version.
const fs=require('node:fs');
const source='dist/upload-C-20261216-154441/spiel/private/';
let out='<?php\ndeclare(strict_types=1);\n// Referenz 0.16.2: unabhängiger Vergleich von Wegen und alten Spielständen.\n';
for(const [file,name] of [['ai-strategy.php','aiBuildPath'],['simulation.php','hydrate']]){
 const text=fs.readFileSync(source+file,'utf8');const start=text.indexOf('function '+name+'(');const end=text.indexOf('\nfunction ',start+1);
 if(start<0||end<0)throw Error('Referenzfunktion fehlt');
 out+=text.slice(start,end).replace('function '+name+'(','function baseline'+name+'(')+'\n';
}
fs.mkdirSync('tests/fixtures',{recursive:true});fs.writeFileSync('tests/fixtures/performance-baseline.php',out);
