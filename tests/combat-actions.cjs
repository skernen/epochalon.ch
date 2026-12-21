'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),source=fs.readFileSync('tests/map-context.cjs','utf8'),harness=source.slice(0,source.indexOf('(async()=>{'));
const {context,$,setup:base,right,sends,menu}=new Function('require',harness+'\nreturn {context,$,setup,right,sends,menu};')(require);
let checks=0;const ok=(v,label)=>{assert.ok(v,label);checks++;};
function setup(){const u=base();u.definition={op:'military',attack:3,defense:3,name:'Kriegerverband'};const city=context.state.cities[0];Object.assign(city,{owner:1,x:3,y:3,name:'Burg'});u.attackTargets=[{x:3,y:3,kind:'city',name:'Burg',label:'Stadt erobern',canAttack:true,reason:null}];context.selected={unit:u.id};context.render();return u;}
const attack=()=> $('mapContextMenu').querySelectorAll('button').find(b=>b.textContent.startsWith('Stadt'));
(async()=>{
 let u=setup(),sent=sends.length;right(3,3);ok(attack()?.textContent==='Stadt erobern · Burg'&&!attack().disabled,'Kontextmenü bietet konkrete Eroberung');ok(sends.length===sent,'Menü öffnen greift nicht an');await attack().click();ok(sends.length===sent+1&&sends.at(-1)[0]==='move'&&sends.at(-1)[1].unit===17&&sends.at(-1)[1].dx===1&&sends.at(-1)[1].dy===0,'Eroberung verwendet genau einen vorhandenen Bewegungsbefehl');ok(!$('mapContextMenu')&&!$('dialog').open&&context.selected.unit===17,'Angriff direkt ohne Auswahlwechsel oder Zusatzmodal');
 u=setup();ok($('unitStatusActions').querySelectorAll('button').some(b=>b.textContent==='Stadt erobern · Burg'),'Angriff auch links an aktiver Einheit');sent=sends.length;await $('unitStatusActions').querySelectorAll('button').find(b=>b.textContent==='Stadt erobern · Burg').click();ok(sends.length===sent+1&&sends.at(-1)[0]==='move','Linke Aktion greift korrekt an');
 u=setup();u.attackTargets[0].label='Stadt angreifen';right(3,3);ok(attack().textContent==='Stadt angreifen · Burg','Verteidigte Stadt klar als Angriff bezeichnet');
 for(const reason of ['Friedensschutz verhindert den Angriff.','Nicht genügend Bewegungspunkte.','Zielfeld ist nicht erreichbar.']){u=setup();Object.assign(u.attackTargets[0],{canAttack:false,reason});context.render();right(3,3);sent=sends.length;ok(attack().disabled&&$('mapContextMenu').textContent.includes(reason),'Gesperrter Angriff erklärt: '+reason);await attack().click();ok(sends.length===sent,'Gesperrter Angriff sendet nichts');}
 u=setup();u.definition.attack=0;u.attackTargets=[];right(3,3);ok(attack().disabled&&$('mapContextMenu').textContent.includes('Zivile'),'Zivile Eroberung gesperrt');
 u=setup();u.attackTargets=[];context.state.cities[0].x=8;right(8,3);ok(attack().disabled&&$('mapContextMenu').textContent.includes('benachbart'),'Entfernte Stadt muss zuerst erreicht werden');
 u=setup();right(3,3);const stale=attack();context.state.version++;sent=sends.length;await stale.onclick();ok(sends.length===sent,'Veraltetes Angriffsmenü sendet nichts');
 u=setup();right(3,3);const wrong=attack();context.gameId++;sent=sends.length;await wrong.onclick();ok(sends.length===sent,'Alte Partie kann keinen Angriff senden');
 u=setup();context.state.phase='ai';right(3,3);sent=sends.length;await attack().click();ok(sends.length===sent,'Kein ungeprüfter Angriff während KI');
 u=setup();context.state.wrapX=true;u.x=31;u.attackTargets[0].x=0;context.state.cities[0].x=0;right(0,3);await attack().click();ok(sends.at(-1)[1].dx===1,'Angriff über Weltnaht nutzt kurzen Schritt');
 u=setup();right(3,3);$('mapContextMenu').onkeydown({key:'End',preventDefault(){},stopPropagation(){}});ok(context.document.activeElement===attack(),'Tastatur erreicht Angriffsaktion');
 console.log(checks+' Angriffsoberflächenprüfungen bestanden.');
})().catch(e=>{console.error(e);process.exitCode=1;});
