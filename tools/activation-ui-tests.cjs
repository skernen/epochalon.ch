'use strict';
const fs=require('node:fs'),file='tests/status-ui.cjs';let s=fs.readFileSync(file,'utf8'),marker=" context.state=null;context.render();ok($('turn').disabled&&$('empireStatus').textContent.includes('Spielmenü'),'Archivierter oder entladener Stand leert Status');";if(!s.includes(marker))throw Error('Prüfpunkt fehlt');
s=s.replace(marker,` // Serverbestätigte Aktivierungsfolge steuert Auswahl und Rundenabschluss.
 context.state=fixture();context.state.turn=30;context.state.version=100;context.state.civs[0].active='F';context.state.choices=[];context.selected=null;
 const second={...context.state.units[0],id:18,x:10};context.state.units.push(second);context.state.activation={queue:[17,18],waiting:[],paused:[]};context.render();
 ok(context.selected.unit===17,'Erste freie Einheit wird ohne Klick aktiviert');
 context.selected={city:4};context.render();ok(context.selected.city===4,'Karten-Neuzeichnen überschreibt manuelle Ortsauswahl nicht');
 const beforeUnits=sends.length;await context.send('turn');ok(context.selected.unit===17&&sends.length===beforeUnits,'Rundenende führt zuerst zu noch offenen Einheiten');
 sendReply=async(action,params)=>{
  const s=context.state,u=s.units.find(u=>u.id===params?.unit);s.version++;
  if(action==='move'){u.mp-=6;if(!u.mp)s.activation.queue=s.activation.queue.filter(id=>id!==u.id);}
  if(action==='wait'){u.deferredTurn=s.turn;u.deferredOrder=(u.deferredOrder||0)+1;s.activation.queue=[...s.activation.queue.filter(id=>id!==u.id),u.id];}
  if(action==='pauseUnit'){u.pausedTurn=s.turn;s.activation.queue=s.activation.queue.filter(id=>id!==u.id);}
  if(action==='turn'){s.turn++;s.units.forEach(u=>{u.mp=12;});s.activation.queue=[17,18];}
  context.render();
 };
 await context.send('move',{unit:17,dx:1,dy:0});ok(context.selected.unit===17,'Teilbewegung behält die aktive Einheit');
 await context.send('move',{unit:17,dx:1,dy:0});ok(context.selected.unit===18,'Nach verbrauchter Bewegung wird die nächste Einheit gewählt');
 context.state.units[0].mp=12;context.state.activation.queue=[17,18];context.state.version++;context.selected=null;context.render();
 await context.send('wait',{unit:17});ok(context.selected.unit===18&&context.state.units[0].mp===12,'Warten aktiviert nächste Einheit und erhält Restbewegung');
 await context.send('pauseUnit',{unit:18});ok(context.selected.unit===17&&second.mp===12,'Pause überspringt Einheit und ruft wartende Einheit wieder auf');
 await $('actionsButton').click();await $('selectionActions').querySelectorAll('button').find(b=>b.textContent==='Warten · X / Num 5').click();
 ok(context.selected.unit===17&&!overlay.open,'Letzte wartende Einheit wird erneut aktiv und Aktionsdialog schliesst');
 const beforeLast=sends.length;await context.send('turn');ok(sends.length===beforeLast&&context.selected.unit===17,'Letzte wartende Einheit wird nicht mit Rundenende übergangen');
 await context.send('pauseUnit',{unit:17});ok(context.selected===null&&context.state.activation.queue.length===0,'Keine weitere automatische Auswahl nach Pause aller Einheiten');
 await context.send('turn');ok(context.state.turn===31&&context.selected.unit===17,'Neue Runde beginnt wieder mit der ersten freien Einheit');
 context.selected={unit:18};context.render();ok(context.selected.unit===18,'Manuelle Einheitenwahl bleibt bei Kameradarstellung bestehen');
 sendReply=async()=>{context.message('Test: Warten fehlgeschlagen');context.render();};await context.send('wait',{unit:18});ok(context.selected.unit===18,'Fehlgeschlagenes Warten überspringt keine Einheit');
 context.state.phase='ai';context.state.activation.queue=[];const beforeResume=sends.length;await context.send('turn');ok(sends.length===beforeResume+1&&sends.at(-1)[0]==='continueTurn','Enter setzt unterbrochene KI-Runde fort');
 context.state.phase='orders';context.state.civs[0].active=null;context.state.choices=[{id:'F',name:'Feuer'}];context.state.version++;context.state.activation.queue=[17,18];context.render();
 const beforeRequired=sends.length;await context.send('turn');ok(overlay.open&&!section('research').hidden&&sends.length===beforeRequired,'Pflichtforschung hat Vorrang vor offenen Einheiten');
 overlay.close();sendReply=null;
`+marker);fs.writeFileSync(file,s);
