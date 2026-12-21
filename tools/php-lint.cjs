'use strict';
const fs=require('node:fs'),cp=require('node:child_process');let count=0;
for(const dir of ['spiel/private','tests'])for(const file of fs.readdirSync(dir).filter(n=>n.endsWith('.php'))){const r=cp.spawnSync('C:/xampp/php/php.exe',['-l',dir+'/'+file],{encoding:'utf8'});if(r.status!==0){process.stdout.write(r.stdout+r.stderr);process.exit(1);}count++;}
console.log(count+' PHP-Dateien syntaxgeprüft.');
