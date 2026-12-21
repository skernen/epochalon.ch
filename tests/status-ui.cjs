'use strict';
// Führt die produktive Oberfläche ohne WebGL aus; keine visuelle Browserabnahme.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let document,sendReply=null;const timers=new Map(),documentEvents={},windowEvents={};let timerSerial=0;
class Element{
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.parentElement=null;this.attributes={};this.dataset={};this.className='';this._text='';this.value='';this.open=false;this.disabled=false;this.listeners={};this.classList={contains:s=>this.className.split(' ').includes(s),add:s=>{if(!this.classList.contains(s))this.className+=' '+s;},toggle:(s,v)=>{this.className=this.className.split(' ').filter(x=>x!==s).join(' ');if(v)this.className+=' '+s;}};}
 get textContent(){return this._text+this.children.map(n=>n.textContent).join('');}set textContent(v){this.replaceChildren();this._text=String(v);}
 append(...nodes){for(const node of nodes){node.remove();node.parentElement=this;this.children.push(node);}}
 prepend(...nodes){for(const node of nodes.reverse()){node.remove();node.parentElement=this;this.children.unshift(node);}}
 remove(){if(this.parentElement){const list=this.parentElement.children;list.splice(list.indexOf(this),1);this.parentElement=null;}}
 before(node){const parent=this.parentElement;if(!parent)return;node.remove();node.parentElement=parent;parent.children.splice(parent.children.indexOf(this),0,node);}
 after(node){const parent=this.parentElement;if(!parent)return;node.remove();node.parentElement=parent;parent.children.splice(parent.children.indexOf(this)+1,0,node);}
 replaceChildren(...nodes){for(const node of this.children)node.parentElement=null;this.children=[];this._text='';this.append(...nodes);}
 setAttribute(k,v){this.attributes[k]=String(v);}getAttribute(k){return this.attributes[k];}
 matches(selector){return selector.split(',').some(s=>{s=s.trim();if(s==='a:not(.brand)')return this.tagName==='A'&&!this.classList.contains('brand');if(s==='dialog[open]')return this.tagName==='DIALOG'&&this.open;if(s==='input:checked')return this.tagName==='INPUT'&&this.checked;if(s.startsWith('#'))return this.id===s.slice(1);return this.tagName===s.toUpperCase();});}
 querySelectorAll(selector){return this.children.flatMap(child=>[...(child.matches(selector)?[child]:[]),...child.querySelectorAll(selector)]);}
 querySelector(selector){return this.querySelectorAll(selector)[0]||null;}
 closest(selector){return this.matches(selector)?this:this.parentElement?.closest(selector)||null;}
 contains(node){return node===this||this.children.some(c=>c.contains(node));}
 focus(){document.activeElement=this;}
 showModal(){if(this.open)return;this.opener=document.activeElement;this.open=true;}
 close(){this.open=false;this.opener?.focus();for(const fn of this.listeners.close||[])fn({target:this});}
 addEventListener(name,fn){(this.listeners[name]??=[]).push(fn);}
 async click(){if(this.disabled)return;this.focus();await this.onclick?.({target:this});}
}
document={body:new Element('body'),activeElement:null,createElement:t=>new Element(t),createTextNode:t=>{const n=new Element('text');n.textContent=t;return n;},querySelector:s=>document.body.querySelector(s),getElementById:id=>document.body.querySelector('#'+id),addEventListener:(name,fn)=>{(documentEvents[name]??=[]).push(fn);}};
const $=id=>document.getElementById(id),text=(tag,value,parent)=>{const node=document.createElement(tag);node.textContent=value;parent.append(node);return node;},btn=(value,fn,parent)=>{const node=text('button',value,parent);node.onclick=fn;return node;};
const header=text('header','',document.body),brand=text('a','Epochalon',header);brand.className='brand';text('span','',header).id='stats';text('button','Hilfe',header).id='help';text('a','Profil',header);text('a','Verwaltung',header);text('form','Abmelden',header);
const aside=text('aside','',document.body);for(const id of ['games','new','selection','research','turn','message','report']){const node=text(['new','turn'].includes(id)?'button':'div','',aside);node.id=id;}
const label=text('label','Raster',aside);text('input','',label).id='grid';text('section','',document.body).id='map';const dialog=text('dialog','',document.body);dialog.id='dialog';text('div','',dialog).id='dialogContent';
const requests=[],sends=[];let checks=0;
const ok=(value,label)=>{assert.ok(value,label);checks++;};
const fixture=()=>({turn:12,phase:'orders',civs:[{slot:0,money:54,knowledge:8,culture:4,era:0,active:null,done:[],budget:[40,40,20],income:[1,2,3],visible:[]}],eras:['Frühzeit'],units:[{id:17,owner:0,type:'settler',x:2,y:3,hp:100,mp:12,experience:2,definition:{op:'settler',attack:0,defense:0}}],cities:[{id:4,owner:0,name:'Auen',x:1,y:1,population:3,food:8,production:2,health:50,buildings:[],options:[],access:[],power:{outages:[]},foodNet:1},{id:5,owner:1,name:'Fremd',population:99,buildings:[]}],choices:[{id:'F',name:'Feuer'}],tiles:[],rules:{},report:['Ernte in Auen'],diplomacy:{offers:[],embassies:[],treaties:[]},groups:[],conferences:[]});
const context={document,$,text,btn,console,matchMedia:()=>({matches:false}),localStorage:{getItem:()=>null,setItem:()=>{}},setInterval:()=>1,clearInterval:()=>{},state:null,selected:null,gameId:null,busy:false,world:{addChild:()=>{},removeChildren:()=>[]},PIXI:{Graphics:class{}},drawnBounds:{top:0,bottom:0,left:0,right:0},origin:{},zoom:1,app:null,crypto:{randomUUID:()=> 'test-command'},confirm:()=>true,sprite:()=>{},message:e=>{$('message').textContent=e.message||e;},send:async(action,params={})=>{const previous={game:context.gameId,turn:context.state?.turn,version:context.state?.version,queue:[...(context.state?.activation?.queue||[])],input:context.EpochalonInputEpoch?.()};sends.push([action,params]);const result=sendReply?await sendReply(action,params):true;if(result!==false)context.EpochalonCommandCompleted?.(action,params,previous);return result!==false;},api:async(url,data)=>{requests.push([url,data]);if(data?.action==='new')return {id:42};if(url==='?nations=1')return [{id:'steinmark',name:'Steinmark',style:'Germanisch angelehnt',description:'Markante Namen',examples:['Steinburg','Dornheim']}];return [];},load:async id=>{context.gameId=id;context.state=fixture();context.render();return true;},list:async()=>{$('games').replaceChildren();btn('Partie 42',()=>context.load(42),$('games'));},render:()=>{if(!context.state)return;const research=$('research');research.replaceChildren();for(const choice of context.state.choices)btn(choice.name,()=>context.send('research',{id:choice.id}),research);},requestAnimationFrame:fn=>fn(0)};
context.setTimeout=(fn,delay)=>{const id=++timerSerial;timers.set(id,{fn,delay});return id;};context.clearTimeout=id=>timers.delete(id);context.addEventListener=(name,fn)=>{(windowEvents[name]??=[]).push(fn);};
vm.createContext(context);vm.runInContext(fs.readFileSync('spiel/assets/camera.js','utf8'),context);vm.runInContext(fs.readFileSync('spiel/assets/order-planning.js','utf8'),context);vm.runInContext(fs.readFileSync('spiel/assets/interface.js','utf8'),context);
const originalPromptAsk=context.EpochalonDialogs.ask;context.EpochalonDialogs.ask=async message=>context.confirm(message);
const overlay=$('panelDialog'),nav=overlay.querySelector('nav'),tab=name=>nav.children.find(b=>b.textContent===name),section=name=>$('panel-'+name);
(async()=>{
 ok(document.body.classList.contains('compact-ui'),'Kompakte Darstellung aktiviert');
 ok(!aside.querySelector('input')&&!aside.querySelector('select')&&!aside.querySelector('button'),'Keine Einstellungen oder Aktionslisten mehr links');
 ok($('empireStatus').textContent.includes('Spielmenü'),'Ohne Partie verständlicher Einstieg');
 ok($('turn').disabled&&$('actionsButton').disabled&&$('researchButton').disabled,'Spielbefehle ohne Partie gesperrt');
 await $('menuButton').click();ok(overlay.open&&!section('games').hidden,'Spielmenü öffnet Partien als Overlay');
 ok(tab('Forschung').disabled,'Forschung ohne Partie nicht wählbar');
 await tab('Neue Partie').click();ok(!section('new').hidden&&section('games').hidden,'Neue Partie in eigenem Dialogbereich');
 const difficulty=section('new').querySelector('select');difficulty.value='hard';ok(!section('new').querySelector('input')&&section('new').textContent.includes('Alle drei Siegwege sind aktiv'),'Keine Auswahl oder Abschaltung von Siegwegen im Startdialog');
 await context.EpochalonNations.load();$('nationChoice').value='steinmark';$('nationChoice').onchange();await $('new').click();ok(context.state&&context.gameId===42&&overlay.open&&!section('research').hidden,'Neue Partie öffnet direkt die nötige Forschungswahl');
 const request=requests.find(r=>r[1]?.action==='new')[1];ok(request.difficulty==='hard'&&!Object.hasOwn(request,'victories'),'Startdialog überträgt Schwierigkeit ohne Siegwegauswahl');
 ok($('empireStatus').textContent.includes('54 Geld')&&$('empireStatus').textContent.includes('Jahr seit Spielbeginn12'),'Vermögen und gespeicherte Chronik sichtbar');
 const empire=$('empireStatus'),rows=empire.querySelectorAll('dt'),population=rows.find(r=>r.textContent==='Bevölkerung');ok(population&&population.parentElement.children[population.parentElement.children.indexOf(population)+1].textContent==='3','Bevölkerung zählt ausschliesslich eigene Orte');
 context.state.units[0].definition.name='Siedler';context.selected={unit:17};context.render();ok($('selection').textContent.includes('Siedler')&&$('selection').textContent.includes('Gesundheit100'),'Ausgewählte Einheit mit Statusdaten');
 ok($('unitStatusActions')?.querySelectorAll('button').some(b=>b.textContent==='Siedlung gründen'),'Aktive Einheit bietet ihre Aktionen direkt links');
 ok(!aside.querySelector('input')&&!aside.querySelector('select'),'Allgemeine Einstellungen bleiben ausserhalb der Statusleiste');
 {const staleAction=$('unitStatusActions').querySelectorAll('button').find(b=>b.textContent==='Warten · X / Num 5');
 const originalVersion=context.state.version;context.state.version=71;const staleCount=sends.length;await staleAction.click();ok(sends.length===staleCount,'Veralteter Statusknopf sendet keinen Befehl');context.state.version=originalVersion;
 context.busy=true;await staleAction.click();ok(sends.length===staleCount,'Statusaktionen respektieren laufenden Befehl');context.busy=false;
 context.state.units[0].actions=[{id:'B3-I1',name:'Strasse bauen',x:2,y:3}];context.render();
 await $('unitStatusActions').querySelectorAll('button').find(b=>b.textContent==='Strasse bauen').click();ok(sends.at(-1)[0]==='work'&&sends.at(-1)[1].unit===17&&sends.at(-1)[1].job==='B3-I1','Statusaktion verwendet Einheit und serverseitige Arbeitsaktion');
 context.state.units[0].actions=[];context.render();ok(!$('unitStatusActions').textContent.includes('Strasse bauen'),'Nicht mehr verfügbare Aktion verschwindet');
 context.state.phase='ai';context.render();ok($('unitStatusActions').textContent.includes('vormerken'),'Einheitenaktionen während Computerzug dienen ausdrücklich der Vorplanung');context.state.phase='orders';
 context.state.victory={paused:true};context.selection();ok(!$('unitStatusActions'),'Siegpause sperrt linke Einheitenaktionen');delete context.state.victory;
 context.selected={city:4};context.render();ok(!$('unitStatusActions'),'Stadtauswahl entfernt Einheitenaktionen');
 context.selected={unit:17};context.render();ok($('unitStatusActions'),'Rückkehr zur Einheit stellt Aktionen wieder her');}
 await $('actionsButton').click();ok(overlay.open&&!section('actions').hidden,'Einheitenaktionen im Overlay');
 const found=$('selectionActions').querySelectorAll('button').find(b=>b.textContent==='Siedlung gründen');ok(found,'Siedlung gründen weiterhin erreichbar');
 const namingApi=context.api;let nameNumber=0;context.api=async(url,data)=>url?.startsWith('?cityName=1&game=')?{name:['Velanor','Taliria'][nameNumber++%2]}:namingApi(url,data);
 const foundingCount=sends.length;await found.click();ok(dialog.open&&$('cityName').value==='Velanor'&&sends.length===foundingCount,'Gründung öffnet Namensdialog ohne Spielbefehl');
 await $('cityNaming').querySelectorAll('button').find(b=>b.textContent==='Neuer Namensvorschlag').click();ok($('cityName').value==='Taliria','Neuer Kunstname ersetzt Vorschlag');
 $('cityName').value='  Neu-Ägeri  ';await $('cityNaming').onsubmit({preventDefault(){}});ok(sends.some(([a,p])=>a==='found'&&p.unit===17&&p.name==='Neu-Ägeri'),'Eigener Name wird mit Gründungsbefehl übertragen');
 await context.openFoundingDialog(context.state.units[0]);const cancelCount=sends.length;await $('cityNaming').querySelectorAll('button').find(b=>b.textContent==='Abbrechen').click();ok(!dialog.open&&sends.length===cancelCount,'Abbrechen gründet keine Siedlung');
 await context.openFoundingDialog(context.state.units[0]);$('cityName').value=' ';await $('cityNaming').onsubmit({preventDefault(){}});ok(sends.length===cancelCount,'Leerer Ortsname wird vor dem Senden angehalten');dialog.close();context.api=namingApi;
 {
  let deliver;context.api=()=>new Promise(resolve=>deliver=resolve);
  const opening=context.openFoundingDialog(context.state.units[0]);$('cityName').value='Eigener Name';deliver({name:'Spätoria'});await opening;
  ok($('cityName').value==='Eigener Name','Später Vorschlag überschreibt keine eigene Eingabe');
  const versionBefore=context.state.version;context.state.version=99;const beforeStale=sends.length;
  await $('cityNaming').onsubmit({preventDefault(){}});ok(sends.length===beforeStale&&dialog.open,'Veralteter Gründungsdialog sendet keinen Befehl');context.state.version=versionBefore;dialog.close();
  context.api=async()=>{throw Error('Testfehler');};await context.openFoundingDialog(context.state.units[0]);ok(dialog.open&&$('cityName').value===''&&$('cityNaming').textContent.includes('eigenen Namen eingeben'),'Bei fehlendem Vorschlag bleibt freie Benennung möglich');
  $('cityName').value='Fehloria';sendReply=async()=>false;await $('cityNaming').onsubmit({preventDefault(){}});ok(dialog.open&&!$('cityNaming').querySelectorAll('button').some(b=>b.disabled),'Fehlgeschlagene Gründung bleibt bearbeitbar');sendReply=null;dialog.close();context.api=namingApi;
 }
 await tab('Haushalt').click();const economy=$('economy'),inputs=economy.querySelectorAll('input');inputs[0].value='60';inputs[1].value='20';inputs[2].value='20';inputs[0].focus();context.render();
 ok($('economy').querySelector('input').value==='60'&&document.activeElement===$('economy').querySelector('input'),'Karten-Neuzeichnen bewahrt Haushaltseingabe und Fokus');
 await $('economy').querySelectorAll('button').find(b=>b.textContent==='Verteilung speichern').click();ok(sends.some(([a,p])=>a==='budget'&&p.values.join(',')==='60,20,20'),'Haushalt aus Dialog korrekt übertragen');
 await tab('Darstellung').click();ok(section('display').contains($('grid'))&&section('display').contains($('snapshotControls')),'Raster und Bildexport im Darstellungsdialog');
 await tab('Konto').click();ok(section('account').querySelectorAll('a').length===2&&section('account').querySelector('form'),'Profil, Administration und Abmeldung im Kontomenü');
 overlay.close();await $('researchButton').click();ok(overlay.open&&!section('research').hidden&&$('research').textContent.includes('Feuer'),'Forschungsziele separat erreichbar');
 await $('research').querySelector('button').click();ok(sends.some(([a,p])=>a==='research'&&p.id==='F'),'Forschung sendet bestehenden Befehl');
 await tab('Diplomatie').click();ok(section('diplomacy').contains($('diplomacy'))&&section('diplomacy').contains($('conferences')),'Diplomatie und Konferenzen bleiben zusammen');
 context.selected={city:4};context.render();ok($('selection').textContent.includes('Auen')&&$('actionsButton').textContent==='Ortsverwaltung','Ortsauswahl wechselt Status und Zugang');
 await $('actionsButton').click();ok($('selectionActions').textContent.includes('Ortsansicht öffnen'),'Ortsansicht und Verwaltung erreichbar');
 context.state.cities[0].worked=[];await $('selectionActions').querySelectorAll('button').find(b=>b.textContent==='Ortsansicht öffnen').click();
 ok(dialog.open&&overlay.open&&$('dialogContent').textContent.includes('Auen'),'Ortsansicht öffnet sich als weiterer modaler Dialog');dialog.close();ok(overlay.open,'Schliessen der Ortsansicht erhält Verwaltungsmenü');
 context.state.phase='ai';context.selected=null;context.render();ok(!$('actionsButton').disabled&&$('turn').textContent==='Runde fortsetzen','Unterbrochene Runde auch ohne Einheitenwahl fortsetzbar');
 await $('turn').click();ok(sends.at(-1)[0]==='continueTurn','Fortsetzen verwendet den gespeicherten Rundenprüfpunkt');context.state.phase='orders';
 await tab('Neue Partie').click();const originalApi=context.api;context.api=async()=>{throw Error('Test: neue Partie fehlgeschlagen');};
 await $('new').click();ok(overlay.open&&$('panelMessage').textContent.includes('fehlgeschlagen')&&context.gameId===42,'Fehler bleibt im Dialog sichtbar und erhält bestehende Partie');context.api=originalApi;
 await tab('Partien').click();await section('games').querySelectorAll('button').find(b=>b.textContent==='Aktuelle Partie archivieren').click();
 ok(context.state===null&&$('turn').disabled&&$('empireStatus').textContent.includes('Spielmenü'),'Archivieren leert Status und sperrt Rundenbefehl');
 ok(requests.some(r=>r[1]?.action==='archive'&&r[1].game===42),'Archivieren behält Partiezuordnung und Serverbefehl');
 await $('games').querySelector('button').click();ok(context.state&&context.gameId===42&&overlay.open&&!section('research').hidden,'Laden einer Partie öffnet die noch nötige Forschungswahl');
 context.selected=null;context.render();ok($('actionsButton').disabled,'Leere Auswahl bietet keine Einheitenaktionen');
 // Pflichtentscheidungen werden automatisch, aber ohne wiederholte Kamerastörung gezeigt.
 overlay.close();context.render();ok(!overlay.open,'Schliessen der Forschungswahl führt beim Neuzeichnen nicht zur Popup-Schleife');
 const beforeTurn=sends.length;await context.send('turn');ok(overlay.open&&!section('research').hidden&&sends.length===beforeTurn,'Rundenversuch öffnet Pflichtforschung ohne unnötigen Serverbefehl');
 {let finishResearch;sendReply=(action,params)=>new Promise(resolve=>{finishResearch=()=>{context.state.civs[0].active=params.id;context.state.choices=[];context.render();resolve(true);};});
 const pending=$('research').querySelector('button').click();ok(!overlay.open,'Forschungsmodal schliesst vor der noch ausstehenden Serverantwort');
 ok(context.state.civs[0].active===null&&$('backgroundTurnStatus').textContent.includes('Feuer')&&$('backgroundTurnStatus').textContent.includes('gespeichert'),'Auswahl bleibt bis Bestätigung als ausstehend gekennzeichnet');
 context.render();ok(!overlay.open,'Neuzeichnen öffnet ausstehende Pflichtwahl nicht erneut');
 const beforePending=sends.length;await context.send('turn');await context.send('research',{id:'F'});ok(sends.length===beforePending&&$('turn').disabled&&$('researchButton').disabled,'Ausstehende Speicherung verhindert Doppelwahl und Rundenstart');
 finishResearch();await pending;ok(context.state.civs[0].active==='F'&&!overlay.open,'Erfolgreiche Bestätigung hält Forschungsmodal geschlossen');ok(!$('backgroundTurnStatus').textContent&&!$('researchButton').disabled,'Speicherhinweis und Sperre verschwinden nach Bestätigung');}
 context.render();ok(!overlay.open,'Laufende Forschung erzeugt keine erneute Pflichtwahl');
 context.state.phase='ai';context.state.civs[0].active=null;context.state.civs[0].done=['F'];context.state.choices=[{id:'T',name:'Werkzeuge'}];context.render();ok(!overlay.open,'Gespeicherter KI-Teilschritt unterbricht sich nicht für Forschung');
 context.state.phase='orders';context.render();ok(overlay.open&&!section('research').hidden,'Neue Forschungswahl öffnet nach vollständigem Rundenabschluss');
 {let rejectResearch;sendReply=()=>new Promise(resolve=>{rejectResearch=()=>{context.message('Test: Wahl abgewiesen');context.render();resolve(false);};});const rejected=$('research').querySelector('button').click();ok(!overlay.open,'Auch langsam abgewiesene Auswahl reagiert zunächst sofort');rejectResearch();await rejected;ok(overlay.open&&!context.state.civs[0].active&&$('panelMessage').textContent.includes('abgewiesen'),'Abgewiesene Forschungswahl öffnet mit Servermeldung erneut');}
 {let fail;sendReply=()=>new Promise((resolve,reject)=>{fail=()=>reject(Error('Verbindung abgebrochen'));});const rejected=$('research').querySelector('button').click();dialog.showModal();fail();await assert.rejects(rejected);ok(dialog.open&&!overlay.open&&!$('researchButton').disabled,'Netzfehler räumt Sperre auf und erhält zwischenzeitlich geöffneten Detaildialog');dialog.close();ok(overlay.open&&!section('research').hidden,'Nach Fehler folgt Forschungswahl erst beim Schliessen des Detaildialogs');}
 overlay.close();context.render();ok(!overlay.open,'Unveränderte Pflichtentscheidung öffnet nicht nach jeder Darstellung erneut');
 await $('turn').click();ok(overlay.open&&!section('research').hidden,'Erneuter Rundenversuch zeigt geschlossene Pflichtwahl wieder');
 sendReply=async(action,params)=>{if(action==='research'){context.state.civs[0].active=params.id;context.state.choices=[];context.render();}};
 await $('research').querySelector('button').click();
 dialog.showModal();context.state.civs[0].active=null;context.state.civs[0].done=['F','T'];context.state.choices=[{id:'L1',name:'Ackerbau'}];context.render();
 ok(dialog.open&&!overlay.open,'Offener Detaildialog behält Vorrang und Eingaben');dialog.close();ok(overlay.open&&!section('research').hidden,'Zurückgestellte Pflichtwahl folgt beim Schliessen des Detaildialogs');
 overlay.close();context.state.victory={enabled:['domination','science','diplomacy'],paused:true,result:{winner:0,type:'domination',turn:11},stages:[],researchDone:2,researchTotal:130,project:null,cities:[],trust:{},proposal:null,community:null};context.render();
 ok(dialog.open&&!overlay.open&&$('dialogContent').textContent.includes('Du hast gewonnen!'),'Siegentscheidung hat Vorrang vor Forschungswahl');
 dialog.close();context.render();ok(!dialog.open&&!overlay.open,'Geschlossene Siegentscheidung erzeugt keine Popup-Schleife');
 const beforeVictoryTurn=sends.length;await context.send('beginTurn');ok(dialog.open&&sends.length===beforeVictoryTurn,'Rundenversuch öffnet nötige Siegentscheidung ohne Serverbefehl');
 sendReply=async(action)=>{if(action==='continueGame'){context.state.victory.paused=false;context.render();}};
 await $('dialogContent').querySelectorAll('button').find(b=>b.textContent==='Freiwillig weiterspielen').click();ok(overlay.open&&!section('research').hidden,'Nach freiwilliger Fortsetzung öffnet noch ausstehende Forschungswahl');
 overlay.close();context.state.civs[0].done.push('L1');context.state.choices=[];context.render();ok(!overlay.open&&!dialog.open,'Ohne weitere Entdeckungen entfällt die Pflichtwahl');
 const afterResearch=sends.length;sendReply=null;await context.send('turn');ok(sends.length===afterResearch+1,'Ohne Pflichtwahl bleibt regulärer Rundenbefehl unverändert');
 // Serverbestätigte Aktivierungsfolge steuert Auswahl und Rundenabschluss.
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
 await $('unitStatusActions').querySelectorAll('button').find(b=>b.textContent==='Warten · X / Num 5').click();ok(context.selected.unit===18&&context.state.units[0].mp===12,'Warten links aktiviert nächste Einheit und erhält Restbewegung');
 await $('unitStatusActions').querySelectorAll('button').find(b=>b.textContent==='Diese Runde pausieren · Esc').click();ok(context.selected.unit===17&&second.mp===12&&sends.at(-1)[1].unit===18,'Pause links gehört nach Wechsel zur neuen Einheit und ruft wartende Einheit wieder auf');
 await $('actionsButton').click();await $('selectionActions').querySelectorAll('button').find(b=>b.textContent==='Warten · X / Num 5').click();
 ok(context.selected.unit===17&&!overlay.open,'Letzte wartende Einheit wird erneut aktiv und Aktionsdialog schliesst');
 const beforeLast=sends.length;await context.send('turn');ok(sends.length===beforeLast&&context.selected.unit===17,'Letzte wartende Einheit wird nicht mit Rundenende übergangen');
 await context.send('pauseUnit',{unit:17});ok(context.selected===null&&context.state.activation.queue.length===0,'Keine weitere automatische Auswahl nach Pause aller Einheiten');
 await context.send('turn');ok(context.state.turn===31&&context.selected.unit===17,'Neue Runde beginnt wieder mit der ersten freien Einheit');
 context.selected={unit:18};context.render();ok(context.selected.unit===18,'Manuelle Einheitenwahl bleibt bei Kameradarstellung bestehen');
 sendReply=async()=>{context.message('Test: Warten fehlgeschlagen');context.render();};await context.send('wait',{unit:18});ok(context.selected.unit===18,'Fehlgeschlagenes Warten überspringt keine Einheit');
 context.state.phase='ai';context.state.activation.queue=[];const beforeResume=sends.length;await context.send('turn');ok(sends.length===beforeResume+1&&sends.at(-1)[0]==='continueTurn','Enter setzt unterbrochene KI-Runde fort');
 {const backgroundSendCount=sends.length;await context.send('budget',{values:[50,30,20]});ok(sends.length===backgroundSendCount,'Änderungen während Hintergrundphase werden vor Anfrage angehalten');
 context.completePendingTurn=()=>{};context.completePendingTurn.task={game:context.gameId};context.EpochalonBackgroundStatus('Runde läuft');ok($('turn').disabled&&$('backgroundTurnStatus').textContent.includes('Hintergrund'),'Hintergrundauftrag zeigt kleinen Status und sperrt doppelten Rundenstart');
 context.completePendingTurn.task=null;context.EpochalonBackgroundStatus('');ok(!$('turn').disabled&&$('turn').textContent==='Runde fortsetzen','Unterbrochene Verarbeitung bietet manuelle Wiederaufnahme');delete context.completePendingTurn;}
 context.state.phase='orders';context.state.civs[0].active=null;context.state.choices=[{id:'F',name:'Feuer'}];context.state.version++;context.state.activation.queue=[17,18];context.render();
 const beforeRequired=sends.length;await context.send('turn');ok(overlay.open&&!section('research').hidden&&sends.length===beforeRequired,'Pflichtforschung hat Vorrang vor offenen Einheiten');
 overlay.close();sendReply=null;
 // Automatische Runde nur nach bestätigtem Abschluss einer aktiven Einheitenfolge.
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
 resetAuto();await context.send('move',{unit:17,dx:1,dy:0});await context.send('turn');await tick();ok(context.state.turn===41&&timers.size===0,'Manueller Klick während Countdown bucht keine zusätzliche automatische Runde');
 resetAuto();context.state.civs[0].active=null;context.state.choices=[{id:'T',name:'Werkzeuge'}];context.render();overlay.close();await context.send('move',{unit:17,dx:1,dy:0});ok(overlay.open&&!section('research').hidden&&timers.size===0,'Vor automatischem Wechsel wird auch eine geschlossene Pflichtwahl erneut geöffnet');
 emit('pointerdown');sendReply=null;
 // Fertigstellungen stammen aus der gespeicherten Ortschronik, nicht aus Berichtstexten.
 let noticeGame=200;
 const setupCompletion=()=>{
  emit('pointerdown');context.state=null;if(dialog.open)dialog.close();if(overlay.open)overlay.close();
  context.state=fixture();context.gameId=noticeGame++;context.state.turn=60;context.state.version=400;context.state.civs[0].active='F';context.state.choices=[];context.state.report=[];context.state.activation={queue:[17],waiting:[],paused:[]};
  context.state.rules={'B1-B1':{id:'B1-B1',name:'Speicher',type:'B',cost:12},'T-Z1':{id:'T-Z1',name:'Arbeitstrupp',type:'Z',cost:12}};
  const c=context.state.cities[0];c.worked=[];c.growthIn=null;c.chronicle=[];c.queue=null;context.selected=null;document.hidden=false;sendReply=null;return c;
 };
 const banner=()=>$('dialogContent').querySelectorAll('section').find(e=>e.className==='city-completion');
 let built=setupCompletion();built.chronicle=[{turn:58,id:'B1-B1'}];context.render();ok(!dialog.open&&context.EpochalonCityCompletionLabel(built)==='','Alte Chronikeinträge lösen keine neue Baumeldung aus');
 built=setupCompletion();built.chronicle=[{turn:59,id:'B1-B1'}];context.render();ok(dialog.open&&context.selected.city===4&&banner().textContent.includes('Speicher wurde fertiggestellt.'),'Fertiger Bau öffnet Stadtansicht mit konkreter Meldung');
 ok(context.EpochalonCityCompletionLabel(built)==='Speicher fertig.','Kartenmeldung wird aus aktuellem Bauabschluss gebildet');
 context.render();dialog.close();context.render();ok(!dialog.open&&context.selected.unit===17,'Schliessen stellt Einheitensteuerung wieder her, Neuzeichnen öffnet nicht erneut');ok(context.EpochalonCityCompletionLabel(built).includes('Speicher'),'Kartenmeldung bleibt nach Bestätigung für die aktuelle Runde sichtbar');
 context.state.turn++;context.render();ok(context.EpochalonCityCompletionLabel(built)==='','Kartenmeldung verschwindet in nachfolgender Runde');
 built=setupCompletion();built.chronicle=[{turn:59,id:'T-Z1'}];context.render();ok(dialog.open&&banner().textContent.includes('Arbeitstrupp wurde fertiggestellt.'),'Auch fertig produzierte Einheiten öffnen Stadtmeldung');dialog.close();context.state.turn=61;built.chronicle.push({turn:60,id:'T-Z1'});context.render();ok(dialog.open&&banner().textContent.includes('Arbeitstrupp'),'Gleiche Einheit in nächster Runde erzeugt neuen Hinweis');dialog.close();
 built=setupCompletion();built.chronicle=[{turn:59,id:'B1-B1'}];const town={...built,id:6,name:'Höhenstadt',x:6,chronicle:[{turn:59,id:'T-Z1'}]};context.state.cities.push(town);context.state.cities[1].chronicle=[{turn:59,id:'B1-B1'}];context.render();ok(context.selected.city===4&&dialog.open,'Mehrere Fertigstellungen starten mit erster eigener Stadt');
 dialog.close();ok(dialog.open&&context.selected.city===6&&$('dialogContent').textContent.includes('Höhenstadt'),'Nächste fertige eigene Stadt öffnet nach Schliessen');dialog.close();ok(!dialog.open&&context.selected.unit===17,'Nach letzter fertiger Stadt folgt wieder Einheitensteuerung');ok(context.EpochalonCityCompletionLabel(context.state.cities[1])==='','Fremde Stadt zeigt weder Bauhinweis noch vertrauliche Chronik');
 built=setupCompletion();built.chronicle=[{turn:59,id:'B1-B1'}];context.state.cities.push({...built,id:6,name:'Höhenstadt',chronicle:[{turn:59,id:'T-Z1'}]});context.render();await banner().querySelectorAll('button').find(b=>b.textContent==='Nächsten Bau wählen').click();ok(dialog.open&&!overlay.open&&document.activeElement===($('cityProductionCategory')||$('cityProduction')),'Nächste Bauwahl liegt direkt in der Stadtansicht');await $('cityProduction').querySelectorAll('button').find(b=>b.textContent==='Weitere Stadteinstellungen').click();ok(overlay.open&&!section('actions').hidden&&!dialog.open&&context.selected.city===4,'Weitere Stadteinstellungen bleiben erreichbar');context.render();ok(!dialog.open,'Stadtverwaltung behält während neuer Darstellung ihre Eingaben');overlay.close();ok(dialog.open&&context.selected.city===6,'Weitere Baumeldung folgt erst nach Schliessen der Stadtverwaltung');dialog.close();
 built=setupCompletion();built.chronicle=[{turn:59,id:'B1-B1'}];context.state.civs[0].active=null;context.state.choices=[{id:'F',name:'Feuer'}];context.render();ok(overlay.open&&!section('research').hidden&&!dialog.open,'Pflichtforschung hat Vorrang vor Stadtfertigstellung');sendReply=async(a,p)=>{context.state.version++;context.state.civs[0].active=p.id;context.state.choices=[];context.render();return true;};await $('research').querySelector('button').click();ok(dialog.open&&banner().textContent.includes('Speicher'),'Nach Forschungswahl folgt zurückgestellte Stadtansicht');dialog.close();
 built=setupCompletion();built.chronicle=[{turn:59,id:'B1-B1'}];dialog.showModal();$('dialogContent').textContent='Noch offene Planung';context.render();ok($('dialogContent').textContent==='Noch offene Planung','Offener Detaildialog wird nicht durch Baumeldung ersetzt');dialog.close();ok(dialog.open&&banner().textContent.includes('Speicher'),'Baumeldung folgt nach geschlossenem Detaildialog');dialog.close();
 built=setupCompletion();built.chronicle=[{turn:59,id:'B1-B1'}];context.state.phase='ai';context.render();ok(!dialog.open,'Laufender KI-Teilschritt öffnet keine Stadtansicht');context.state.phase='orders';context.render();ok(dialog.open,'Vollständig abgeschlossene Runde zeigt Fertigstellung');dialog.close();
 built=setupCompletion();built.chronicle=[{turn:59,id:'B1-B1'}];document.hidden=true;context.render();ok(!dialog.open,'Verdeckter Tab öffnet kein Stadtmodal');document.hidden=false;emit('visibilitychange');ok(dialog.open,'Rückkehr zum Tab zeigt noch offene Fertigstellung');dialog.close();
 built=setupCompletion();built.chronicle=[{turn:59,id:'B1-B1'}];context.state.victory={enabled:['domination','science','diplomacy'],paused:true,result:{winner:0,type:'science',turn:59},stages:[],researchDone:130,researchTotal:130,project:null,cities:[],trust:{},proposal:null,community:null};context.render();ok(dialog.open&&!banner()&&$('dialogContent').textContent.includes('Du hast gewonnen!'),'Siegentscheidung hat Vorrang vor Baumeldung');sendReply=async()=>{context.state.version++;context.state.victory.paused=false;context.render();return true;};await $('dialogContent').querySelectorAll('button').find(b=>b.textContent==='Freiwillig weiterspielen').click();ok(dialog.open&&banner(),'Nach freiwilliger Fortsetzung folgt Baumeldung');dialog.close();
 built=setupCompletion();built.chronicle=[{turn:59,id:'B1-B1'}];context.state.rules['B1-B1'].name='<img src=x onerror=alert(1)>';context.render();ok(banner().textContent.includes('<img src=x')&&!banner().querySelector('img'),'Objektnamen erscheinen als Text, nicht als ausführbares HTML');dialog.close();
 built=setupCompletion();built.chronicle=[null,{turn:59,id:null}];context.render();ok(!dialog.open,'Unvollständige alte Chronikeinträge erzeugen keine Meldung');
 emit('pointerdown');sendReply=null;
 // Kategorisierte Stadtproduktion bleibt im Stadtmodal und verwendet Serveroptionen.
 let productionGame=500;
 const productionFixture=()=>{
  emit('pointerdown');context.state=null;if(dialog.open)dialog.close();if(overlay.open)overlay.close();context.state=fixture();context.gameId=productionGame++;context.state.turn=70;context.state.version=600;context.state.civs[0].active='F';context.state.choices=[];context.state.report=[];context.selected={city:4};
  const c=context.state.cities[0];Object.assign(c,{worked:[],chronicle:[],growthIn:null,queue:null,progress:0,pendingBuilds:[],queueCapacity:3});
  const options=[{id:'F-B1',researchId:'F',name:'Feuerstelle',type:'B',op:'food',cost:12},{id:'H1-B1',researchId:'H1',name:'Werkplatz',type:'B',op:'production',cost:14},{id:'T-Z1',researchId:'T',name:'Arbeitstrupp',type:'Z',op:'worker',cost:16,speed:12,attack:0,defense:0},{id:'M7-M1',researchId:'M7',name:'Kriegsschiff',type:'M',op:'ship',cost:24,speed:18,attack:4,defense:4},{id:'L2-Z2',researchId:'L2',name:'Siedler',type:'Z',op:'settler',cost:24,speed:12}];c.options=options;context.state.rules=Object.fromEntries(options.map(r=>[r.id,r]));context.state.rules['W1-B1']={id:'W1-B1',name:'Gesperrte Schule',type:'B',cost:20};context.render();context.city(c);
  sendReply=async(action,params)=>{const c=context.state.cities.find(c=>c.id===params.city);context.state.version++;if(action==='build'){if(c.queue||c.pendingBuilds.length)c.pendingBuilds.push(params.type);else c.queue=params.type;}if(action==='cancelBuild')c.queue=null;if(action==='cancelQueued')c.pendingBuilds.splice(params.index,1);context.render();return true;};return c;
 };
 const filterProduction=key=>{const select=$('cityProductionCategory');select.value=key;select.onchange();};
 const productionCards=()=>$('cityProduction').querySelectorAll('article');
 const buildButton=name=>productionCards().find(card=>card.textContent.includes(name))?.querySelector('button');
 let pc=productionFixture();ok(dialog.open&&$('cityProduction')&&$('dialogContent').contains($('cityProduction')),'Bauen und Ausbilden ist direkt Teil der Stadtansicht');
 ok($('cityBuildOptions').querySelectorAll('h3').map(n=>n.textContent).join(',')==='Einheiten,Bauwerke','Liste zeigt nur zwei Hauptgruppen ohne Kategoriezwischenüberschriften');
 ok(productionCards().map(n=>n.querySelector('h4').textContent).join(',')==='Siedler,Arbeitstrupp,Kriegsschiff,Feuerstelle,Werkplatz','Innerhalb der Hauptgruppen bleibt die Kategorienreihenfolge erhalten');
 ok($('cityProductionCategory').querySelectorAll('optgroup').map(g=>g.label).join(',')==='Einheiten,Gebäude','Einheiten und Gebäude sind als eigene Kategoriegruppen sichtbar');ok(!$('cityProduction').textContent.includes('Gesperrte Schule'),'Nur örtlich freigegebene Serveroptionen werden angeboten');
 filterProduction('workers');ok(productionCards().length===1&&productionCards()[0].textContent.includes('Arbeitstrupp'),'Kategorie filtert nach Arbeitseinheiten');filterProduction('ships');ok(productionCards().length===1&&productionCards()[0].textContent.includes('Kriegsschiff'),'Militärische Schiffe stehen in Schiffskategorie');filterProduction('industry');ok(productionCards().length===1&&productionCards()[0].textContent.includes('Werkplatz'),'Gebäude sind nach Bauzweig gruppiert');
 ok($('cityBuildOptions').querySelectorAll('h3').map(n=>n.textContent).join(',')==='Bauwerke','Kategoriefilter ändert Einträge, nicht die Hauptgruppenbezeichnung');
 const beforeBuild=sends.length;await buildButton('Werkplatz').click();ok(sends.length===beforeBuild+1&&sends.at(-1)[0]==='build'&&sends.at(-1)[1].city===4&&sends.at(-1)[1].type==='H1-B1','Bauwahl sendet unveränderten Stadt-/Inhaltsbefehl');ok(!dialog.open&&pc.queue==='H1-B1','Bestätigter Bauauftrag schliesst Stadtansicht');context.city(pc);ok($('cityProductionCategory').value==='all'||!buildButton('Werkplatz'),'Laufendes Gebäude wird nicht nochmals angeboten');
 filterProduction('workers');await buildButton('Arbeitstrupp').click();ok(!dialog.open&&pc.pendingBuilds[0]==='T-Z1','Auch Einreihen in Warteschlange schliesst Stadtansicht');context.city(pc);ok($('cityProductionCategory').value==='workers','Gewählte Kategorie bleibt nach erneutem Öffnen erhalten');await buildButton('Arbeitstrupp').click();context.city(pc);ok(pc.pendingBuilds.length===2&&buildButton('Arbeitstrupp').disabled,'Volle Warteschlange sperrt weitere Aufträge');
 await $('cityProduction').querySelectorAll('button').find(b=>b.textContent==='Auftrag 1 entfernen').click();ok(pc.pendingBuilds.length===1&&!buildButton('Arbeitstrupp').disabled,'Entfernen eines wartenden Auftrags gibt Platz frei');await $('cityProduction').querySelectorAll('button').find(b=>b.textContent==='Aktuellen Bauauftrag abbrechen').click();ok(pc.queue===null&&pc.pendingBuilds.length===1,'Abbruch und verbleibende Warteschlange werden im Stadtmodal aktualisiert');
 filterProduction('settlers');ok(productionCards()[0].textContent.includes('zusätzlich 1 Bevölkerung'),'Zusätzliche Bevölkerungskosten für Siedler sind sichtbar');
 pc=productionFixture();filterProduction('industry');const stale=buildButton('Werkplatz');context.state.version++;context.render();const staleCount=sends.length;await stale.click();ok(sends.length===staleCount,'Veraltete Bau-Schaltfläche bucht keinen Auftrag');
 filterProduction('workers');sendReply=async()=>{context.message('Test: Standortvoraussetzung fehlt');context.state.version++;context.render();return false;};await buildButton('Arbeitstrupp').click();ok(dialog.open&&$('cityProductionFeedback').textContent.includes('Standortvoraussetzung fehlt'),'Fehler bleibt nach aktualisiertem Konfliktstand direkt in Stadtansicht sichtbar');ok($('cityProductionCategory').value==='workers'&&pc.queue===null,'Fehlgeschlagene Wahl erhält Kategorie und bucht nichts');
 pc=productionFixture();const wrongParty=buildButton('Werkplatz');context.gameId++;const wrongCount=sends.length;await wrongParty.click();ok(sends.length===wrongCount,'Bauantwort einer alten Stadtansicht kann keine andere Partie ändern');
 pc=productionFixture();context.state.phase='ai';context.state.version++;context.render();ok(productionCards().every(card=>card.querySelector('button').disabled),'Während KI-Fortsetzung sind Bauänderungen gesperrt');
 pc=productionFixture();context.state.victory={project:{city:4,active:true}};context.city(pc);ok($('cityProduction').textContent.includes('Raumstationsprojekt')&&productionCards().every(card=>card.querySelector('button').disabled),'Aktive Raumstationsproduktion sperrt normale Bauaufträge');
 context.state.victory=null;pc.options=[];context.state.version++;context.render();ok(!$('cityProductionCategory')&&$('cityProduction').textContent.includes('keine weiteren Bauaufträge'),'Fehlende Optionen haben verständlichen Leerzustand');
 pc=productionFixture();pc.queue='H1-B1';pc.progress=7;pc.remainingTurns=4;context.state.version++;context.render();ok($('cityProduction').querySelector('progress').value===7&&$('cityProduction').textContent.includes('4 Runden')&&$('cityProduction').textContent.includes('50 %'),'Fortschrittsbalken, Prozent und serverseitige Restdauer sichtbar');
 ok($('cityProduction').querySelector('progress').getAttribute('aria-valuetext').includes('50 %'),'Grafischer Fortschritt enthält verständlichen Alternativtext');
 pc.queueReason='Rohstoffzugang fehlt';context.state.version++;context.render();ok($('cityProduction').textContent.includes('Rohstoffzugang fehlt')&&!$('cityProduction').textContent.includes('4 Runden'),'Pausierter Auftrag zeigt Grund ohne überholte Restdauer');
 pc.progressFraction=5000;context.state.version++;context.render();ok($('cityProduction').querySelector('progress').value===7.5&&$('cityProduction').textContent.includes('7.5 / 14'),'Fortschritt berücksichtigt gespeicherte Produktionsbruchteile');
 pc.progress=99;context.state.version++;context.render();ok($('cityProduction').querySelector('progress').value===14&&$('cityProduction').textContent.includes('100 %'),'Fortschritt bleibt innerhalb der Gesamtkosten');
 pc.queue='unbekannt';context.state.version++;context.render();ok(!$('cityProduction').querySelector('progress').getAttribute('aria-valuetext').includes('%')&&$('cityProduction').textContent.includes('Gesamtkosten unbekannt'),'Alter unbekannter Auftrag erhält keinen erfundenen Prozentstand');
 pc.queue='H1-B1';pc.progress=0;pc.progressFraction=0;pc.pendingBuilds=['T-Z1'];context.state.version++;context.render();ok($('cityProduction').textContent.includes('Wartet auf Beginn')&&$('cityProduction').querySelectorAll('progress').length===1,'Wartende Aufträge sind von laufender Produktion getrennt');
 context.state.victory={project:{city:4,active:true,stage:0,progress:30,fraction:0,reason:null},stages:[{name:'Orbitalmodule',cost:120}]};context.city(pc);ok($('cityProduction').querySelectorAll('progress')[1].value===30&&$('cityProduction').textContent.includes('25 %')&&$('cityProduction').textContent.includes('Orbitalmodule'),'Raumstationsauftrag zeigt eigene aktuelle Stufe und Fortschritt');
 context.state.victory.project.city=5;context.city(pc);ok($('cityProduction').querySelectorAll('progress').length===1,'Raumprojekt einer anderen Stadt wird nicht zugeordnet');context.state.victory=null;
 await $('cityProduction').querySelectorAll('button').find(b=>b.textContent==='Weitere Stadteinstellungen').click();ok(overlay.open&&!dialog.open&&!$('selectionActions').textContent.includes('Bauauftrag abbrechen'),'Weitere Verwaltung enthält keine zweite flache Bauauswahl');
 pc=productionFixture();pc.owner=1;context.state.version++;context.render();ok(!dialog.open,'Verlorener Ort bleibt nicht als bearbeitbare Stadtansicht offen');
 pc=productionFixture();for(const listener of dialog.listeners.close||[])listener({target:dialog});filterProduction('industry');await buildButton('Werkplatz').click();ok(!dialog.open&&pc.queue==='H1-B1','Verspätetes Schliessereignis einer alten Ansicht verhindert Bau und direktes Schliessen nicht');
 emit('pointerdown');sendReply=null;
 context.state=null;context.render();ok($('turn').disabled&&$('empireStatus').textContent.includes('Spielmenü'),'Archivierter oder entladener Stand leert Status');
 ok(!aside.querySelector('button')&&!aside.querySelector('input'),'Auch wiederholte Darstellung bringt keine Einstellungen in die Statusleiste');
 const source=fs.readFileSync('spiel/assets/interface.js','utf8');ok(source.endsWith(fs.readFileSync('tools/status-ui-source.js','utf8')),'Editierbare Oberfläche und Produktionscode stimmen überein');
 console.log(checks+' Status-/Overlayprüfungen bestanden.');
})().catch(error=>{console.error(error);process.exitCode=1;});
