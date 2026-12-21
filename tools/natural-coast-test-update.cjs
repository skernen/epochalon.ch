'use strict';
const fs=require('node:fs');let file='tests/networks.cjs',s=fs.readFileSync(file,'utf8');s=s.replace("filter(a=>/^(net-|edge-)/.test(a.key))", "filter(a=>/^(net-|edge-)/.test(a.key)&&a.atlas.startsWith('connections-'))");fs.writeFileSync(file,s);
file='tests/rounded-coasts.php';s=fs.readFileSync(file,'utf8').replace("'/^(coast-|edge-coast-corner-)/'","'/^(coast-(?:\\d+|rock-water-)|edge-coast-corner-)/'");
s=s.replace("alphaAt($straight,128,20)>0&&alphaAt($straight,128,20)<127","alphaAt($straight,0,20)>0&&alphaAt($straight,0,20)<127");
s=s.replaceAll('alphaAt($straight,128,$i)','alphaAt($straight,0,$i)');
s=s.replace("str_contains($game,\"if(edge.corner)sprite('edge-coast-corner-'+edge.corner,x,y);}}\")","str_contains($game,\"if(edge.corner)sprite(EpochalonNetworks.coastKey(t,edge.corner,true),x,y);}}\")");
fs.writeFileSync(file,s);
