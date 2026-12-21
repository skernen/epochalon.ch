'use strict';
const fs=require('node:fs'),file='tests/status-ui.cjs';let s=fs.readFileSync(file,'utf8');
s=s.replace('if(sendReply)await sendReply(action,params);context.EpochalonCommandCompleted?.(action,params,previous);','const result=sendReply?await sendReply(action,params):true;if(result!==false)context.EpochalonCommandCompleted?.(action,params,previous);return result!==false;');
const marker=" context.state=null;context.render();ok($('turn').disabled&&$('empireStatus').textContent.includes('Spielmenü'),'Archivierter oder entladener Stand leert Status');";if(!s.includes(marker))throw Error('Prüfpunkt fehlt');
s=s.replace(marker,` // Automatische Runde nur nach bestätigtem Abschluss einer aktiven Einheitenfolge.
 const emit=name=>(documentEvents[name]||[]).forEach(fn=>fn({}));
 const tick=async()=>{const pending=[...timers.values()];timers.clear();for(const timer of pending)await timer.fn();};
 const resetAuto=()=>{
  emit('pointerdown');document.hidden=false;context.state=fixture();context.gameId=91;context.state.turn=40;context.state.version=300;context.state.civs[0].active='F';context.state.choices=[];context.state.report=[];context.state.activation={queue:[17],waiting:[],paused:[]};context.selected=null;
  if(dialog.open)dialog.close();if(overlay.open)overlay.close();context.render();
  sendReply=async(action,params)=>{
   const s=context.state,u=s.units.find(u=>u.id===params.unit);s.version++;
   if(action==='move'||action==='pauseUnit'){if(action==='move')u.mp=0;else u.pausedTurn=s.turn;s.activation.queue=s.activation.queue.filter(id=>id!==u.id);}
   if(action==='wait'){u.deferredTurn=s.turn;u.deferredOrder=(u.deferredOrder||0)+1;}
   if(action==='turn'||action==='beginTurn'){s.turn++;s.units.forEach(u=>{u.mp=12;});s.activation.queue=s.units.filter(u=>u.owner===0).map(u=>u.id);}
   context.render();return true;
  };
 };
 resetAuto();const autoStart=sends.length;await context.send('move',{unit:17,dx:1,dy:0});ok(timers.size===1&&context.state.turn===40,'Letzte Bewegung plant einmaligen automatischen Rundenwechsel');
 await tick();ok(context.state.turn===41&&context.selected.unit===17&&sends.length===autoStart+2,'Automatischer Wechsel bucht eine Runde und aktiviert Einheiten erneut');ok(timers.size===0,'Neue Runde startet keine selbstlaufende Endlosschleife');
 resetAuto();await context.send('pauseUnit',{unit:17});await tick();ok(context.state.turn===41&&context.selected.unit===17,'Escape bei letzter Einheit startet nächste Runde und reaktiviert sie');
 resetAuto();await context.send('wait',{unit:17});await tick();ok(context.state.turn===40&&context.selected.unit===17&&timers.size===0,'Letzte wartende Einheit bleibt vor automatischem Rundenende dran');
 resetAuto();context.state.units.push({...context.state.units[0],id:18});context.state.activation.queue=[17,18];await context.send('move',{unit:17,dx:1,dy:0});ok(context.selected.unit===18&&timers.size===0,'Noch offene Einheit verhindert vorzeitigen Rundenwechsel');
 resetAuto();context.state.units=[];context.state.activation.queue=[];context.render();await tick();ok(context.state.turn===40&&timers.size===0,'Ohne aktive Einheiten bleibt die Runde manuell');await context.send('turn');await tick();ok(context.state.turn===41&&timers.size===0,'Manuell gestartete Runde ohne Einheiten läuft nicht weiter');
 resetAuto();const baseReply=sendReply;sendReply=async(a,p)=>{await baseReply(a,p);context.state.report=['Neues Ereignis'];context.render();};await context.send('move',{unit:17,dx:1,dy:0});ok(timers.size===0&&overlay.open&&!section('report').hidden,'Neues Ereignis hält automatische Runde an und öffnet Bericht');
 resetAuto();context.state.units.push({id:80,owner:1,x:3,y:3,definition:{attack:3}});await context.send('move',{unit:17,dx:1,dy:0});ok(timers.size===0&&$('message').textContent.includes('Kampfeinheiten'),'Nahe fremde Kampfeinheit verhindert automatisches Weiterschalten');
 resetAuto();context.state.units.push({id:80,owner:1,x:3,y:3,definition:{attack:3}});context.state.diplomacy.embassies=[{a:0,b:1,usable:true}];await context.send('move',{unit:17,dx:1,dy:0});ok(timers.size===1,'Aktive Friedensbotschaft wird nicht als Gefahr gewertet');
 resetAuto();await context.send('move',{unit:17,dx:1,dy:0});emit('keydown');await tick();ok(context.state.turn===40&&timers.size===0,'Neue Tastatureingabe stoppt geplanten Rundenwechsel');
 resetAuto();await context.send('move',{unit:17,dx:1,dy:0});emit('wheel');await tick();ok(context.state.turn===40,'Kartenzoom stoppt geplanten Rundenwechsel');
 resetAuto();await context.send('move',{unit:17,dx:1,dy:0});await $('menuButton').click();await tick();ok(context.state.turn===40&&overlay.open,'Geöffnetes Menü stoppt geplanten Rundenwechsel');
 resetAuto();await context.send('move',{unit:17,dx:1,dy:0});document.hidden=true;emit('visibilitychange');await tick();ok(context.state.turn===40,'Hintergrundtab startet keine automatische Runde');
 resetAuto();await context.send('move',{unit:17,dx:1,dy:0});(windowEvents.blur||[]).forEach(fn=>fn());await tick();ok(context.state.turn===40,'Fensterwechsel stoppt geplante Runde');
 resetAuto();await context.send('move',{unit:17,dx:1,dy:0});context.state.version++;await tick();ok(context.state.turn===40,'Geänderter Spielstand verwirft alten Zeitgeber');
 resetAuto();await context.send('move',{unit:17,dx:1,dy:0});context.gameId=92;await tick();ok(context.state.turn===40,'Partiewechsel verwirft alten Zeitgeber');
 resetAuto();const delayedReply=sendReply;sendReply=async(a,p)=>{await delayedReply(a,p);emit('pointerdown');};await context.send('move',{unit:17,dx:1,dy:0});await tick();ok(context.state.turn===40,'Eingriff während Serveranfrage verhindert nachträglichen Autostart');
 resetAuto();const failedReply=sendReply;sendReply=async(a,p)=>{await failedReply(a,p);return false;};await context.send('move',{unit:17,dx:1,dy:0});await tick();ok(context.state.turn===40,'Fehlgeschlagener Befehl startet trotz aktualisiertem Konfliktstand keine Runde');
 resetAuto();const researchReply=sendReply;sendReply=async(a,p)=>{await researchReply(a,p);context.state.civs[0].active=null;context.state.choices=[{id:'T',name:'Werkzeuge'}];context.render();};await context.send('move',{unit:17,dx:1,dy:0});await tick();ok(context.state.turn===40&&overlay.open&&!section('research').hidden,'Pflichtforschung stoppt automatischen Wechsel');
 resetAuto();const eventReply=sendReply;sendReply=async(a,p)=>{await eventReply(a,p);if(a==='turn')context.state.report=['Arbeitsauftrag abgeschlossen'];context.render();};await context.send('move',{unit:17,dx:1,dy:0});await tick();ok(context.state.turn===41&&overlay.open&&!section('report').hidden,'Nach automatischer Runde öffnet neues Ereignis den Bericht');
 resetAuto();await context.send('move',{unit:17,dx:1,dy:0});const completed={game:91,turn:40,version:300,queue:[17],input:context.EpochalonInputEpoch()};context.EpochalonCommandCompleted('move',{unit:17},completed);context.EpochalonCommandCompleted('move',{unit:17},completed);ok(timers.size===1,'Mehrfache Abschlussmeldung hinterlässt nur einen Zeitgeber');await tick();ok(context.state.turn===41,'Mehrfache Abschlussmeldung bucht nur eine automatische Runde');
 emit('pointerdown');sendReply=null;
`+marker);fs.writeFileSync(file,s);
