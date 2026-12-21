'use strict';
const fs=require('node:fs');for(const name of fs.readdirSync('tests').filter(n=>n.endsWith('.php'))){const file='tests/'+name,old=fs.readFileSync(file,'utf8');fs.writeFileSync(file,old.replaceAll("['ruleVersion']===9","['ruleVersion']===10"));}
