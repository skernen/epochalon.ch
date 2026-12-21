'use strict';
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
for(const name of ['Epochalon-Entdeckungsbaum.json','Epochalon-Forschungsfolgen.json']){
 if(!fs.readFileSync(path.join(root,name)).equals(fs.readFileSync(path.join(root,'spiel','private',name))))throw Error('Originaldatei weicht ab: '+name);
 console.log(name+': bytegleich');
}
