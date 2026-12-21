'use strict';
const fs=require('node:fs'),file='tests/status-ui.cjs';let s=fs.readFileSync(file,'utf8');
s=s.replace('let document,sendReply=null;','let document,sendReply=null;const timers=new Map(),documentEvents={},windowEvents={};let timerSerial=0;');
s=s.replace('addEventListener:()=>{}};','addEventListener:(name,fn)=>{(documentEvents[name]??=[]).push(fn);}};');
const old="send:async(action,params)=>{sends.push([action,params]);if(sendReply)await sendReply(action,params);}";
if(!s.includes(old))throw Error('Befehlsersatz fehlt');
s=s.replace(old,"send:async(action,params={})=>{const previous={game:context.gameId,turn:context.state?.turn,version:context.state?.version,queue:[...(context.state?.activation?.queue||[])],input:context.EpochalonInputEpoch?.()};sends.push([action,params]);if(sendReply)await sendReply(action,params);context.EpochalonCommandCompleted?.(action,params,previous);}");
s=s.replace('vm.createContext(context);',"context.setTimeout=(fn,delay)=>{const id=++timerSerial;timers.set(id,{fn,delay});return id;};context.clearTimeout=id=>timers.delete(id);context.addEventListener=(name,fn)=>{(windowEvents[name]??=[]).push(fn);};\nvm.createContext(context);");
fs.writeFileSync(file,s);
