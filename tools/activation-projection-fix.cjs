'use strict';
const fs=require('node:fs'),file='spiel/private/engine.php';let s=fs.readFileSync(file,'utf8');
if(!s.includes("hydrate($s);refreshPower($s);$victory="))throw Error('Ansichtsaufbau fehlt');
s=s.replace("hydrate($s);refreshPower($s);$victory=","hydrate($s);refreshPower($s);$activation=activationView($s,$slot);$victory=").replace("$s['activation']=activationView($s,$slot);","$s['activation']=$activation;");fs.writeFileSync(file,s);
const docs='tools/activation-docs.cjs';s=fs.readFileSync(docs,'utf8').replaceAll('33 Aktivierungs-','35 Aktivierungs-').replaceAll('33 neue PHP-Aktivierungsprüfungen','35 neue PHP-Aktivierungsprüfungen');fs.writeFileSync(docs,s);
