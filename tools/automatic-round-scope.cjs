'use strict';
const fs=require('node:fs'),file='spiel/assets/game.js';let s=fs.readFileSync(file,'utf8');
s=s.replace("state=await api('',{game:gameId,commandId:crypto.randomUUID(),version:state.version,action,params});await completePendingTurn();render();succeeded=true;", "const response=await api('',{game:previous.game,commandId:crypto.randomUUID(),version:state.version,action,params});if(gameId!==previous.game)return false;state=response;await completePendingTurn();if(gameId!==previous.game)return false;render();succeeded=true;");
s=s.replace("catch(e){message(e);if(gameId){state=await api('?game='+gameId);render();}}\n finally", "catch(e){if(gameId!==previous.game)return false;message(e);if(gameId){const fresh=await api('?game='+previous.game);if(gameId!==previous.game)return false;state=fresh;render();}}\n finally");
s=s.replace("gameId=id;state=await api('?game='+id);", "gameId=id;const loaded=await api('?game='+id);if(gameId!==id)return false;state=loaded;");
s=s.replace("try{await completePendingTurn();render();}finally{busy=false;}}return true;", "try{await completePendingTurn();if(gameId!==id)return false;render();}finally{busy=false;}}return true;");
const start=s.indexOf('function completePendingTurn()');if(start<0)throw Error('Rundenfortsetzung fehlt');
s=s.slice(0,start)+`function completePendingTurn(){return (async()=>{const id=gameId;let steps=0;while(gameId===id&&state?.phase==='ai'){if(steps++>=16)throw Error('Rundenfortsetzung bitte erneut starten.');message('Computerzüge werden in gespeicherten Schritten verarbeitet …');const next=await api('',{game:id,commandId:crypto.randomUUID(),version:state.version,action:'continueTurn',params:{}});if(gameId!==id)return;state=next;}if(gameId===id)message('');})();}\n`;
fs.writeFileSync(file,s);
