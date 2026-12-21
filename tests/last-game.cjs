'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('spiel/assets/game.js','utf8'),code=source.slice(source.indexOf('async function list('),source.indexOf('function sprite('));
let checks=0;const ok=(v,label)=>{assert.ok(v,label);checks++;};
const store=new Map(),key='epochalon:last-game:/spiel/:3';
function client({account='3',path='/spiel/index.php',games=[{id:7},{id:9}],fail=false,blocked=false,phase='orders',graphics=false}={}){
 const calls=[],buttons=[],renders=[],messages=[],resumes=[];const textures={'coast-1-v1':true,'net-rail-0':true,'road-0':true};for(const id of ['wood','stone','horses','copper','iron','coal','lithium','rare-earths','oil','gas'])textures['resource-'+id]=true;
 const ctx={autoResumePending:true,textures,state:null,gameId:null,selected:null,zoom:1,origin:{},document:{body:{dataset:{accountId:account,graphicsTest:graphics?'1':'0'}}},location:{pathname:path},localStorage:{getItem:k=>{if(blocked)throw Error('Gesperrt');return store.get(k)??null;},setItem:(k,v)=>{if(blocked)throw Error('Gesperrt');store.set(k,v);},removeItem:k=>{if(blocked)throw Error('Gesperrt');store.delete(k);}},$:id=>id==='games'?{replaceChildren:()=>buttons.splice(0)}:{clientWidth:1000,clientHeight:700},btn:(name,fn)=>buttons.push({name,fn}),api:async(path='')=>{calls.push(path);if(!path)return games;if(fail)throw Error('Partie nicht verfügbar');return {units:[{owner:0,x:1,y:2}],cities:[],phase};},render:()=>renders.push(ctx.gameId),completePendingTurn:()=>resumes.push(ctx.gameId),message:e=>messages.push(e.message||e)};
 vm.createContext(ctx);vm.runInContext(code,ctx);return {ctx,calls,buttons,renders,messages,resumes};
}
(async()=>{
 store.clear();let a=client();await a.ctx.load(9);ok(store.get(key)==='9','Erfolgreiches Laden merkt Partie für Konto und Installationspfad');
 let b=client();await b.ctx.list();ok(b.ctx.gameId===9&&b.ctx.state&&b.calls.join(',')===',?game=9','Seitenneustart lädt zuletzt aktive Partie nach Prüfung der aktiven Partienliste');
 await b.ctx.list();ok(b.calls.filter(c=>c==='?game=9').length===1,'Aktualisieren der Partienliste lädt nicht erneut automatisch');
 b=client({account:'4'});await b.ctx.list();ok(b.ctx.state===null&&!b.calls.some(c=>c.startsWith('?game=')),'Anderes Konto übernimmt keine gespeicherte Auswahl');
 b=client({path:'/anderer/spiel/index.php'});await b.ctx.list();ok(b.ctx.state===null,'Andere Installation übernimmt keine Partie-ID');
 b=client({path:'/spiel/'});await b.ctx.list();ok(b.ctx.gameId===9,'Verzeichnis-URL und index.php teilen dieselbe Auswahl');
 store.set(key,'999');b=client();await b.ctx.list();ok(b.ctx.state===null&&!store.has(key)&&!b.calls.some(c=>c.startsWith('?game=')),'Archivierte, gelöschte oder fremde Partie aus Merkliste entfernt ohne Ladeversuch');
 store.set(key,'9');b=client({fail:true});await b.ctx.list();ok(b.ctx.state===null&&store.get(key)==='9'&&b.messages.length===1,'Temporärer Ladefehler behält Auswahl für nächsten Seitenstart');
 b=client({blocked:true});await b.ctx.list();ok(!b.ctx.state,'Gesperrter Browserspeicher verhindert Seitenstart nicht');ok(await b.ctx.load(7),'Manuelles Spielen funktioniert bei gesperrtem Browserspeicher');
 b=client({account:undefined});delete b.ctx.document.body.dataset.accountId;await b.ctx.list();ok(b.ctx.state===null,'Ohne Kontoidentität keine automatische Wiederaufnahme');
 b=client({graphics:true});await b.ctx.list();ok(b.ctx.state===null&&store.get(key)==='9','Grafiktest lädt keine echte Partie und verändert Merkliste nicht');
 store.set(key,'NaN');b=client();await b.ctx.list();ok(b.ctx.state===null,'Ungültige gespeicherte IDs werden ignoriert');
 store.set(key,'9007199254740993');b=client();await b.ctx.list();ok(b.ctx.state===null,'Nicht sicher darstellbare Partie-IDs werden ignoriert');
 store.set(key,'9');b=client({phase:'ai'});await b.ctx.list();ok(b.resumes.join(',')==='9','Gespeicherte unterbrochene KI-Runde wird regulär fortgesetzt');
 store.set(key,'7');a=client();let finish;const baseApi=a.ctx.api;a.ctx.api=(path='')=>path===''?new Promise(resolve=>finish=()=>resolve([{id:7},{id:9}])):baseApi(path);const pending=a.ctx.list();await Promise.resolve();await Promise.resolve();await a.ctx.load(9);finish();await pending;ok(a.ctx.gameId===9&&store.get(key)==='9'&&!a.calls.includes('?game=7'),'Manuelle Auswahl während Startabfrage wird nicht durch automatische Wiederaufnahme ersetzt');
 store.set(key,'7');a=client();a.ctx.autoResumePending=false;await a.ctx.list();ok(!a.ctx.state,'Begonnene neue Partie unterdrückt Wiederaufnahme der alten Auswahl');
 store.set(key,'7');a=client();let confirm; a.ctx.api=()=>new Promise(resolve=>confirm=()=>resolve({units:[],cities:[],phase:'orders'}));const loading=a.ctx.load(9);ok(store.get(key)==='7','Merkliste ändert sich erst nach erfolgreicher Serverantwort');confirm();await loading;ok(store.get(key)==='9','Bestätigte Partie ersetzt bisherigen Merkeintrag');
 console.log(checks+' Wiederaufnahme-Prüfungen bestanden.');
})().catch(e=>{console.error(e);process.exitCode=1;});
