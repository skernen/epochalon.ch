'use strict';
const fs=require('node:fs'),file='spiel/assets/game.js';let s=fs.readFileSync(file,'utf8'),start=s.indexOf('async function send('),end=s.indexOf('\nasync function list(',start);if(start<0||end<0)throw Error('Befehlsfunktion fehlt');
s=s.slice(0,start)+`async function send(action,params={}){
 if(busy||!state)return false;
 const previous={game:gameId,turn:state.turn,version:state.version,queue:[...(state.activation?.queue||[])],input:globalThis.EpochalonInputEpoch?.()};
 let succeeded=false;busy=true;
 try{if(action==='turn')action='beginTurn';state=await api('',{game:gameId,commandId:crypto.randomUUID(),version:state.version,action,params});await completePendingTurn();render();succeeded=true;}
 catch(e){message(e);if(gameId){state=await api('?game='+gameId);render();}}
 finally{busy=false;}
 if(succeeded)globalThis.EpochalonCommandCompleted?.(action,params,previous);
 return succeeded;
}`+s.slice(end);s=s.replace('assets/interface.js?v=folge1','assets/interface.js?v=autorunde1');fs.writeFileSync(file,s);
for(const name of ['spiel/index.php','spiel/graphics.php']){s=fs.readFileSync(name,'utf8');fs.writeFileSync(name,s.replace('assets/game.js?v=folge1','assets/game.js?v=autorunde1'));}
for(const name of ['tools/package.php','tools/manifest.php']){s=fs.readFileSync(name,'utf8');fs.writeFileSync(name,s.replaceAll('0.13.0-einheitenfolge','0.13.1-autorunden'));}
