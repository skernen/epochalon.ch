'use strict';
// Administratives Testwerkzeug. Alle Eingriffe werden serverseitig erneut autorisiert.
(()=>{
 if(document.body.dataset.admin!=='1')return;
 let catalog=null,root=null,feedback=null,running=false,working=false;let targetFields=[];
 const button=btn('Testwerkzeuge',open,document.querySelector('header'));button.id='testToolsButton';button.setAttribute('aria-haspopup','dialog');
 async function request(payload){
  const options=payload?{method:'POST',headers:{'Content-Type':'application/json','X-CSRF-Token':csrf},body:JSON.stringify(payload)}:{};
  for(let attempt=0;attempt<2;attempt++){
   let response;try{response=await fetch('test-api.php',options);}catch(e){if(attempt===0)continue;throw Error('Verbindung unterbrochen. Bitte denselben Testschritt erneut versuchen.');}
   const result=await response.json();if(!response.ok){const error=Error(result.error||'Testanfrage fehlgeschlagen.');error.status=response.status;throw error;}return result;
  }
 }
 function field(parent,label,value,type='text',min,max){const wrap=text('label',label,parent),input=document.createElement('input');input.type=type;input.value=String(value);if(min!==undefined)input.min=String(min);if(max!==undefined)input.max=String(max);wrap.append(input);return input;}
 function select(parent,label,items,value){const wrap=text('label',label,parent),input=document.createElement('select');for(const item of items){const option=text('option',item.label,input);option.value=String(item.value);}input.value=String(value??items[0]?.value??'');wrap.append(input);return input;}
 function check(parent,label,value=false){const input=field(parent,label,'','checkbox');input.checked=value;return input;}
 function section(title){const el=document.createElement('fieldset');text('legend',title,el);root.append(el);return el;}
 const number=input=>Number(input.value);
 function coordinates(parent){const unit=state?.units.find(u=>u.id===selected?.unit&&u.owner===0),city=state?.cities.find(c=>c.id===selected?.city&&c.owner===0),point={...(unit||city||state?.cities.find(c=>c.owner===0)||state?.units.find(u=>u.owner===0)||{x:0,y:0})};const pair=[{get value(){return point.x;}},{get value(){return point.y;}}];const card=EpochalonPlaces.card(parent,point,{choose:true,known:false,title:'Testfeld auf der Karte wählen',onChange:()=>pair[0].onchange?.()});targetFields.push({point,card});return pair;}
 function civ(parent){return select(parent,'Zivilisation',(state?.civs||[]).map((c,i)=>({value:i,label:i===0?'Dein Reich':'Zivilisation '+(i+1)})),0);}
 function civilizations(){return Array.from({length:state?.test?.civilizations?.length||3},(_,i)=>({value:i,label:i===0?'Dein Reich':'Zivilisation '+(i+1)}));}
 function action(parent,label,op,params){const b=btn(label,()=>perform(op,params()),parent);b.type='button';return b;}
 async function open(){
  if(busy||working){message('Laufenden Befehl zuerst abschliessen.');return;}
  if($('dialog').open)$('dialog').close();$('dialogContent').replaceChildren();root=document.createElement('section');root.id='testTools';root.className='test-tools';$('dialogContent').append(root);$('dialog').showModal();if($('panelDialog')?.open)$('panelDialog').close();
  feedback=text('p','Testwerkzeuge laden …',root);feedback.setAttribute('role','status');
  try{catalog=await request();if($('testTools')===root&&$('dialog').open)build();}catch(e){feedback.textContent=e.message;}
 }
 function build(note=''){
  if(!root||$('testTools')!==root)return;targetFields=[];root.replaceChildren();text('h1','Cheat-Engine · Testwerkzeuge',root);
  text('p','Nur eigene, dauerhaft gekennzeichnete Testpartien. Reguläre Partien zuerst kopieren. Prüfpunkte erhalten auch Zufallszustand, Aufträge und Kartenwissen.',root);
  feedback=text('p',note,root);feedback.setAttribute('role','status');
  const create=section('Reproduzierbare Testpartie');
  const label=field(create,'Testname','Epochenvergleich'),seed=field(create,'Seed',2027,'number',1,2147483647),size=select(create,'Welt',[{value:'small',label:'Schnelltest · 32 × 20'},{value:'medium',label:'Kompakt · 64 × 40'},{value:'standard',label:'Standard · 160 × 100'}],'small'),difficulty=select(create,'Schwierigkeit',[{value:'easy',label:'Einsteiger'},{value:'normal',label:'Normal'},{value:'hard',label:'Herausforderung'}],'normal'),era=select(create,'Startepoche',catalog.eras.map((label,value)=>({label,value})),0);
  const nation=select(create,'Nation',(catalog.nations||[]).map(n=>({value:n.id,label:n.name+' · '+n.style})),catalog.nations?.[0]?.id);
  btn('Testpartie erstellen',()=>createGame({source:0,label:label.value,seed:number(seed),size:size.value,difficulty:difficulty.value,era:number(era),nation:nation.value}),create);
  const clone=section('Eigene Partie kopieren');const games=catalog.games.filter(g=>!Number(g.archived));
  const source=select(clone,'Quellpartie',games.map(g=>({value:g.id,label:(g.label?'TEST · '+g.label:'Partie')+' #'+g.id})),gameId||games[0]?.id),copyName=field(clone,'Name der Testkopie','Testkopie');
  const cloneButton=btn('Unveränderte Testkopie erstellen',()=>{const game=games.find(g=>Number(g.id)===number(source));if(game)createGame({source:Number(game.id),version:Number(game.version),label:copyName.value});},clone);cloneButton.disabled=!games.length;
  const tests=section('Testpartien öffnen');for(const game of games.filter(g=>g.label)){btn(game.label+' · #'+game.id,async()=>{if(working)return;await load(Number(game.id));build();},tests);}
  if(!state?.test?.enabled){text('p','Für Eingriffe eine Testpartie erstellen, öffnen oder die aktuelle Partie kopieren.',root);return;}
  text('h2','Aktiv: '+state.test.label+' · Runde '+state.turn,root);
  const progress=section('Epoche und Forschung');const targetEra=select(progress,'Forschung bis Epoche',catalog.eras.map((label,value)=>({label,value})),state.civs[0].era),all=check(progress,'Auch die Computergegner weiterentwickeln');
  action(progress,'Epoche vorbereiten','era',()=>({era:number(targetEra),all:all.checked}));text('small','Ergänzt die nötige Forschung samt Voraussetzungen. Bestehende Entdeckungen bleiben erhalten.',progress);
  const research=select(progress,'Einzelne Entdeckung',catalog.research.map(n=>({value:n.id,label:n.id+' · '+n.name})));const researchSlot=select(progress,'Für Zivilisation',civilizations(),0);action(progress,'Entdeckung samt Voraussetzungen gewähren','research',()=>({id:research.value,slot:number(researchSlot)}));
  const economy=section('Vermögen und Wissen');const slot=select(economy,'Zivilisation',civilizations(),0),money=field(economy,'Geld',state.civs[0].money,'number',0,1000000),knowledge=field(economy,'Wissen',state.civs[0].knowledge,'number',0,1000000),culture=field(economy,'Kultur',state.civs[0].culture,'number',0,1000000);
  slot.onchange=()=>{const c=state.test.civilizations?.find(c=>c.slot===number(slot));if(c){money.value=String(c.money);knowledge.value=String(c.knowledge);culture.value=String(c.culture);}};
  action(economy,'Werte setzen','resources',()=>({slot:number(slot),money:number(money),knowledge:number(knowledge),culture:number(culture)}));
  const cities=state.cities.filter(c=>c.owner===0),citySection=section('Stadt und Bauverlauf');
  if(cities.length){const city=select(citySection,'Eigener Ort',cities.map(c=>({value:c.id,label:c.name})),selected?.city||cities[0].id),population=field(citySection,'Bevölkerung',cities[0].population,'number',1,100),food=field(citySection,'Nahrungsvorrat',cities[0].food,'number',0,100000);
   const updateCity=()=>{const c=cities.find(c=>c.id===number(city));if(c){population.value=String(c.population);food.value=String(c.food);}};city.onchange=updateCity;updateCity();
   action(citySection,'Ortswerte setzen','city',()=>({city:number(city),population:number(population),food:number(food)}));const building=select(citySection,'Gebäude',catalog.rules.filter(r=>r.type==='B').map(r=>({value:r.id,label:r.name+' · '+r.id})));
   action(citySection,'Gebäude samt Forschung hinzufügen','building',()=>({city:number(city),id:building.value}));action(citySection,'Gebäude entfernen','removeBuilding',()=>({city:number(city),id:building.value}));action(citySection,'Neuen Bau bis kurz vor Abschluss vorbereiten','production',()=>({city:number(city)}));
  }else text('p','Zuerst im Spiel einen eigenen Ort gründen.',citySection);
  const units=section('Einheiten erzeugen');const owner=select(units,'Besitzer',civilizations(),0),type=select(units,'Einheit',catalog.rules.filter(r=>['Z','M'].includes(r.type)).map(r=>({value:r.id,label:r.name+' · '+r.id}))),[spawnX,spawnY]=coordinates(units);
  action(units,'Einheit samt Forschung erzeugen','spawn',()=>({slot:number(owner),id:type.value,x:number(spawnX),y:number(spawnY)}));text('small','Land-/Wasserregeln und fremde Besetzung bleiben geprüft. Züge erhalten am Feld Gleise; Flugzeuge benötigen einen eigenen Ort.',units);
  const ownUnits=state.units.filter(u=>u.owner===0&&!u.aboard&&!u.transit);if(ownUnits.length){const edit=section('Eigene Einheit versetzen und auffrischen'),unit=select(edit,'Einheit',ownUnits.map(u=>({value:u.id,label:(u.definition?.name||u.type)+' #'+u.id})),selected?.unit||ownUnits[0].id),[x,y]=coordinates(edit);action(edit,'Versetzen, heilen und Bewegung auffüllen','unit',()=>({unit:number(unit),x:number(x),y:number(y)}));}
  const tiles=section('Kartenfeld und Netztest');const [x,y]=coordinates(tiles),ground=select(tiles,'Gelände',[['grass','Grasland'],['steppe','Steppe'],['sand','Wüste'],['tundra','Tundra'],['snow','Schnee'],['ice','Eis'],['marsh','Sumpf'],['water','Tiefwasser'],['shallow','Flachwasser']].map(([value,label])=>({value,label}))),resource=select(tiles,'Vorkommen',[{value:'',label:'Kein Vorkommen'},...['wood','stone','horses','copper','iron','coal','lithium','rare-earths','oil','gas'].map(value=>({value,label:resourceLabels[value]||value}))]),improvement=select(tiles,'Infrastruktur hinzufügen',[{value:'',label:'Keine hinzufügen'},{value:'bridge',label:'Brücke'},...catalog.rules.filter(r=>r.type==='I').map(r=>({value:r.id,label:r.name+' · '+r.id}))]),damaged=check(tiles,'Infrastruktur beschädigt'),clear=check(tiles,'Vorhandene Infrastruktur entfernen');
  const updateTile=()=>{const currentTile=state.tiles[number(y)*state.w+number(x)];if(currentTile&&currentTile.ground!=='unknown'){ground.value=currentTile.ground;resource.value=currentTile.resource||'';damaged.checked=!!currentTile.damaged;}};x.onchange=updateTile;updateTile();
  action(tiles,'Feld setzen und Netze neu berechnen','tile',()=>({x:number(x),y:number(y),ground:ground.value,resource:resource.value||null,improvement:improvement.value,damaged:damaged.checked,clear:clear.checked}));
  const visibility=section('Karte und Gegner');action(visibility,state.test.reveal?'Zusätzliche Dauersicht ausschalten':'Ganze Karte dauerhaft aufdecken','reveal',()=>({enabled:!state.test.reveal}));action(visibility,'Gegner-KI pausieren','opponents',()=>({paused:true}));action(visibility,'Gegner-KI fortsetzen','opponents',()=>({paused:false}));
  const snapshots=section('Prüfpunkte · höchstens zwei');const snapshotName=field(snapshots,'Prüfpunktname','Vor dem Versuch');action(snapshots,'Aktuellen Stand merken','snapshot',()=>({label:snapshotName.value}));
  for(const snapshot of state.test.snapshots||[]){const row=document.createElement('p');snapshots.append(row);text('span',snapshot.label+' · Runde '+snapshot.turn+' ',row);action(row,'Wiederherstellen','restore',()=>({snapshot:snapshot.id}));action(row,'Entfernen','dropSnapshot',()=>({snapshot:snapshot.id}));}
  const simulation=section('Spielverlauf mit normalen Regeln fortsetzen'),rounds=field(simulation,'Runden',5,'number',1,50),autoResearch=check(simulation,'Bei Bedarf die erste verfügbare Entdeckung wählen'),stopEvents=check(simulation,'Bei Rundenmeldungen anhalten',true);
  btn('Rundenlauf starten',()=>simulate(number(rounds),autoResearch.checked,stopEvents.checked),simulation);const stop=btn('Rundenlauf anhalten',()=>{running=false;},simulation);stop.id='stopTestRun';
  text('small','Jeder Teilschritt wird serverseitig gespeichert. Siegentscheidungen stoppen immer; Schliessen oder Anhalten stoppt nach dem laufenden Schritt.',simulation);
  const log=section('Letzte Testeingriffe');for(const entry of (state.test.log||[]).slice(-8).reverse())text('p','Runde '+entry.turn+' · '+entry.operation,log);
 }
 async function createGame(options){
  if(working)return;working=true;busy=true;const notice=feedback;notice.textContent='Testpartie vorbereiten …';
  try{const result=await request({action:'create',commandId:crypto.randomUUID(),...options});await load(result.id);catalog=await request();build('Testpartie erstellt. Originalpartien bleiben erhalten.');}
  catch(e){notice.textContent=e.message;}finally{working=false;busy=false;if(state)render();}
 }
 async function operate(op,params,game=gameId){
  if(!state?.test?.enabled||gameId!==game)throw Error('Zuerst eine Testpartie öffnen.');
  const result=await request({action:'operate',commandId:crypto.randomUUID(),game,version:state.version,operation:op,params});
  if(gameId!==game)throw Error('Partie gewechselt; der Testschritt wurde in der vorherigen Testpartie gespeichert.');state=result;if(selected?.unit&&!state.units.some(u=>u.id===selected.unit)||selected?.city&&!state.cities.some(c=>c.id===selected.city))selected=null;return result;
 }
 async function recoverConflict(error,game){if(error.status===409&&gameId===game){try{const fresh=await api('?game='+game);if(gameId===game)state=fresh;}catch(e){}}}
 async function perform(op,params){
  if(working||busy)return;working=true;busy=true;const game=gameId;let note='Testschritt gespeichert.',failed=false;
  const previousTargets=targetFields.map(t=>({x:t.point.x,y:t.point.y}));
  const fields=[...root.querySelectorAll('input,select,textarea')].map(el=>({tag:el.tagName,type:el.type,value:el.value,checked:el.checked}));
  const controls=[...root.querySelectorAll('button,input,select,textarea')].map(el=>[el,el.disabled]);for(const [el] of controls)el.disabled=true;
  feedback.textContent='Wird gespeichert …';
  try{await operate(op,params,game);}catch(e){failed=true;note=e.message;await recoverConflict(e,game);}finally{
   working=false;busy=false;for(const [el,disabled] of controls)el.disabled=disabled;if(state)render();
   if(gameId===game){build(note);if(failed)targetFields.forEach((t,i)=>{if(previousTargets[i]){Object.assign(t.point,previousTargets[i]);t.card.refresh();}});if(failed)[...root.querySelectorAll('input,select,textarea')].forEach((el,i)=>{const old=fields[i];if(old&&old.tag===el.tagName&&old.type===el.type){el.value=old.value;el.checked=old.checked;}});}
  }
 }
 async function simulate(rounds,autoResearch,stopEvents){
  if(working||busy)return;if(!Number.isInteger(rounds)||rounds<1||rounds>50){feedback.textContent='1–50 Runden wählen.';return;}
  working=true;busy=true;running=true;feedback.textContent='Rundenlauf wird verarbeitet …';const game=gameId,target=state.turn+rounds;let note='Rundenlauf angehalten.';
  try{for(let steps=0;running&&gameId===game&&state.turn<target&&steps<rounds*16+16;steps++){
    if(state.victory?.paused){note='Sieg erreicht. Entscheidung im Spiel bestätigen.';break;}
    if(state.phase==='orders'&&!autoResearch&&!state.civs[0].active&&state.choices.length){note='Forschungswahl nötig. Rundenlauf angehalten.';break;}
    const previous=state.turn;await operate('step',{autoResearch},game);feedback.textContent='Runde '+state.turn+' von '+target+(state.phase==='ai'?' · KI-Teilschritt':'');render();
    if(stopEvents&&state.phase==='orders'&&state.turn>previous&&state.report?.length){note='Neue Rundenmeldung. Rundenlauf angehalten.';break;}
    if(state.turn>=target)note='Rundenlauf abgeschlossen.';
   }}catch(e){note=e.message;await recoverConflict(e,game);}finally{running=false;working=false;busy=false;if(state)render();if(gameId===game)build(note);}
 }
 $('dialog').addEventListener('close',()=>{if(!$('dialog').open)running=false;});
 globalThis.EpochalonTesting={open,perform,simulate};
})();
