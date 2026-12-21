'use strict';
const fs=require('node:fs');for(const [name,variable] of [['future','fs'],['information','is'],['modern','modern'],['industrial','industry'],['medieval','mid']]){
 const file='tests/'+name+'-http.php';let s=fs.readFileSync(file,'utf8'),token="$q=$pdo->prepare('UPDATE";
 if(!s.includes(token))throw Error('SQL-Prüfpunkt fehlt '+name);
 s=s.replace('<?php',"<?php\nrequire_once __DIR__.'/keep-http-opponents.php';").replace(token,'keepHttpOpponents($'+variable+');'+token);fs.writeFileSync(file,s);
}
