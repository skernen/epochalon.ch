'use strict';
// Einheitliche Ingame-Hinweise und asynchrone Bestätigungen.
globalThis.EpochalonDialogs=(()=>{
 let pending=null,dialog=null,body=null,note=null,accept=null,cancel=null;
 function same(request){return request.game===gameId&&(request.notice||request.version===state?.version&&request.turn===state?.turn&&request.phase===state?.phase&&(!request.unit||selected?.unit===request.unit&&state?.units.some(u=>u.owner===0&&u.id===request.unit)));}
 function finish(value){
  const request=pending;if(!request)return;if(value&&!same(request)){refresh();return;}pending=null;if(dialog.open)dialog.close();
  if(request.opener&&document.body.contains(request.opener))request.opener.focus();else if(!document.querySelector('dialog[open]'))app?.canvas?.focus();
  request.resolve(value);Promise.resolve().then(()=>globalThis.EpochalonAfterModalCommand?.());
 }
 function ensure(){
  if(dialog)return;dialog=document.createElement('dialog');dialog.id='gamePrompt';dialog.className='epochalon-prompt';dialog.setAttribute('aria-labelledby','gamePromptTitle');dialog.setAttribute('aria-describedby','gamePromptText');dialog.setAttribute('aria-modal','true');
  const top=document.createElement('div');top.className='epochalon-prompt-heading';dialog.append(top);const icon=text('span','?',top);icon.id='gamePromptIcon';icon.className='epochalon-prompt-icon';icon.setAttribute('aria-hidden','true');text('h2','',top).id='gamePromptTitle';
  body=text('p','',dialog);body.id='gamePromptText';note=text('p','',dialog);note.id='gamePromptStatus';note.setAttribute('role','alert');
  const actions=document.createElement('div');actions.className='epochalon-prompt-actions';dialog.append(actions);cancel=btn('Abbrechen',()=>finish(false),actions);cancel.id='gamePromptCancel';accept=btn('Bestätigen',()=>finish(true),actions);accept.id='gamePromptAccept';
  dialog.addEventListener('cancel',event=>{event.preventDefault();finish(false);});dialog.addEventListener('close',()=>{if(!dialog.open)finish(false);});document.body.append(dialog);
 }
 function refresh(){if(!pending)return;if(pending.game!==gameId){finish(false);return;}if(!same(pending)){accept.disabled=true;note.textContent='Der Spielstand oder die Auswahl hat sich geändert. Bitte abbrechen und die Aktion erneut wählen.';}}
 function show(message,options={},notice=false){
  if(pending||busy||modalSaving())return Promise.resolve(false);ensure();
  const snapshot={game:gameId,version:state?.version,turn:state?.turn,phase:state?.phase,unit:options.unit,opener:document.activeElement,notice};
  $('gamePromptTitle').textContent=options.title||(notice?'Hinweis':'Bitte bestätigen');$('gamePromptIcon').textContent=options.danger?'!':notice?'i':'?';body.textContent=String(message);note.textContent='';accept.textContent=options.accept||(notice?'Verstanden':'Bestätigen');accept.disabled=false;accept.className=options.danger?'epochalon-prompt-danger':'epochalon-prompt-primary';cancel.hidden=notice;cancel.textContent=options.cancel||'Abbrechen';dialog.classList.toggle('is-danger',!!options.danger);
  return new Promise(resolve=>{pending={...snapshot,resolve};dialog.showModal();(notice?accept:cancel).focus();});
 }
 return {ask:show,notice:(message,options)=>show(message,options,true),refresh,cancel:()=>finish(false),get open(){return !!pending;}};
})();
async function confirmGameAction(body,execute,options={}){
 if(!state||busy||modalSaving())return false;
 const snapshot={game:gameId,version:state.version,phase:state.phase,turn:state.turn,unit:options.unit};
 if(!await EpochalonDialogs.ask(body,options))return false;
 if(snapshot.game!==gameId||snapshot.version!==state?.version||snapshot.phase!==state?.phase||snapshot.turn!==state?.turn||snapshot.unit&&(selected?.unit!==snapshot.unit||!state.units.some(u=>u.owner===0&&u.id===snapshot.unit))||busy||modalSaving()){message('Die Auswahl hat sich geändert. Bitte die Aktion erneut wählen.');return false;}
 try{return await execute();}catch(error){message(error);return false;}
}

// Kartenorte ohne sichtbare Koordinaten; Zahlen bleiben ausschliesslich Befehlsdaten.
globalThis.EpochalonPlaces=(()=>{
 let pending=null;
 const colors={grass:'#6e8b50',steppe:'#a6a469',sand:'#c4ac78',tundra:'#9bafab',snow:'#d5dfdd',ice:'#c1d9df',marsh:'#526f60',water:'#254e73',shallow:'#478e9b',unknown:'#172731'};
 function tile(p){return state?.tiles?.[p.y*state.w+p.x];}
 function label(p){
  if(!p)return 'Ziel wählen';const city=state?.cities.find(c=>c.x===p.x&&c.y===p.y);if(city)return city.name;
  const t=tile(p),ground=t?.ground||'unknown',name=ground==='unknown'?'Unerforschtes Gebiet':(terrainLabels[ground]||'Landschaft');
  const nearby=(state?.cities||[]).filter(c=>Number.isInteger(c.x)&&Number.isInteger(c.y)).sort((a,b)=>mapDistance(p,a)-mapDistance(p,b)||a.id-b.id)[0];
  if(!nearby)return name;const dx=Math.sign(EpochalonCamera.deltaX(nearby.x,p.x,state.w,state.wrapX)),dy=Math.sign(p.y-nearby.y),direction=({'-1,-1':'nordwestlich','0,-1':'nördlich','1,-1':'nordöstlich','-1,0':'westlich','1,0':'östlich','-1,1':'südwestlich','0,1':'südlich','1,1':'südöstlich'})[dx+','+dy]||'';
  return name+(direction?' '+direction+' von '+nearby.name:' bei '+nearby.name);
 }
 function describe(value){return String(value).replace(/(bei )?(\d+),\s*(\d+)/g,(_,prefix,x,y)=>(prefix||'')+label({x:Number(x),y:Number(y)}));}
 function card(parent,p,{choose=false,onChange,title='Ort auf der Karte',known=true}={}){
  const b=btn('',async()=>{const next=await pick(p,{title,known,inspect:!choose});if(next&&choose){p.x=next.x;p.y=next.y;draw();onChange?.(p);}},parent);b.className='place-card';
  function draw(){b.replaceChildren();const t=tile(p),img=document.createElement('img');img.src='assets/terrain-'+(t?.ground&&t.ground!=='unknown'?t.ground:'water')+'.png';img.alt='';img.width=48;img.height=48;if(!t||t.ground==='unknown')img.className='place-unknown';b.append(img);text('span',label(p),b);b.title=choose?'Ziel auf der Karte wählen':'Auf der Karte ansehen';}
  draw();b.refresh=draw;return b;
 }
 function refresh(){if(pending&&pending.game!==gameId)pending.finish(null);else if(pending&&(pending.version!==state?.version||pending.turn!==state?.turn)){pending.accept.disabled=!pending.inspect;pending.note.textContent='Der Spielstand hat sich geändert. Bitte die Kartenauswahl erneut öffnen.';}}
 function pick(initial,{title='Ziel auf der Karte wählen',known=true,inspect=false,acceptLabel='Ziel übernehmen',targets=null,details=null}={}){
  if(!state||busy||modalSaving()||pending)return Promise.resolve(null);
  const parentDialog=document.querySelector('dialog[open]');
  const snapshot={game:gameId,version:state.version,turn:state.turn},point={x:initial?.x??0,y:initial?.y??0},opener=document.activeElement;
  const dialog=document.createElement('dialog');dialog.className='place-dialog';dialog.id='placeDialog';dialog.setAttribute('aria-labelledby','placeDialogTitle');text('h2',title,dialog).id='placeDialogTitle';
  text('p',inspect?'Karte verschieben und vergrössern. Die Markierung zeigt den gewählten Ort.':'Ein Kartenfeld anklicken. Pfeiltasten verschieben die Auswahl; Plus und Minus vergrössern oder verkleinern die Karte.',dialog);
  const toolbar=text('div','',dialog);toolbar.className='place-toolbar';const viewport=text('div','',dialog);viewport.className='place-viewport';const canvas=document.createElement('canvas');canvas.tabIndex=0;canvas.setAttribute('aria-label','Weltkarte zur Ortsauswahl');viewport.append(canvas);
  const caption=text('p','',dialog),note=text('p','',dialog);note.setAttribute('role','status');const actions=text('div','',dialog);actions.className='place-toolbar';let size=24,done=false;canvas.style ||= {};const images=new Map();
  let resolve;const promise=new Promise(r=>resolve=r);
  const parentClosed=()=>{if(!parentDialog?.open)finish(null);};parentDialog?.addEventListener('close',parentClosed);
  function finish(result){if(done)return;done=true;parentDialog?.removeEventListener?.('close',parentClosed);if(pending?.finish===finish)pending=null;dialog.close();dialog.remove();canvas.width=0;canvas.height=0;if(opener&&document.body.contains(opener))opener.focus();resolve(result);}
  const cancel=btn(inspect?'Zurück':'Abbrechen · Esc',()=>finish(null),actions),accept=btn(acceptLabel,()=>{refresh();if(accept.disabled)return;finish({...point});},actions);if(inspect)accept.hidden=true;
  pending={...snapshot,inspect,finish,accept,note};
  function draw(){
   if(done)return;const base=Math.min(24,Math.max(1,Math.floor(4096/Math.max(state.w,state.h))));canvas.width=state.w*base;canvas.height=state.h*base;canvas.style.width=state.w*size+'px';canvas.style.height=state.h*size+'px';const ctx=canvas.getContext?.('2d');
   if(ctx){ctx.fillStyle=colors.unknown;ctx.fillRect(0,0,canvas.width,canvas.height);ctx.setTransform(base/size,0,0,base/size,0,0);for(const t of state.tiles){if(!t||t.ground==='unknown')continue;const x=t.x*size,y=t.y*size,img=images.get(t.ground);if(img)ctx.drawImage(img,x,y,size,size);else{ctx.fillStyle=colors[t.ground]||colors.grass;ctx.fillRect(x,y,size,size);}if(t.river){ctx.strokeStyle='#71c8d5';ctx.lineWidth=Math.max(1,size/8);ctx.beginPath();ctx.moveTo(x+size*.5,y);ctx.lineTo(x+size*.6,y+size);ctx.stroke();}if(t.road){ctx.strokeStyle='#c9ad72';ctx.lineWidth=Math.max(1,size/12);ctx.beginPath();ctx.moveTo(x,y+size*.5);ctx.lineTo(x+size,y+size*.5);ctx.stroke();}if(t.farm){ctx.fillStyle='#c5aa52';ctx.fillRect(x+size*.15,y+size*.2,size*.7,size*.6);}if(t.mine){ctx.fillStyle='#514b42';ctx.fillRect(x+size*.3,y+size*.4,size*.4,size*.4);}if(t.relief){ctx.fillStyle='#6b685b';ctx.beginPath();ctx.moveTo(x+size*.2,y+size*.8);ctx.lineTo(x+size*.5,y+size*.2);ctx.lineTo(x+size*.8,y+size*.8);ctx.fill();}if(t.vegetation){ctx.fillStyle='#244f37';ctx.beginPath();ctx.arc(x+size*.5,y+size*.5,size*.25,0,Math.PI*2);ctx.fill();}}
    for(const c of state.cities){if(!Number.isInteger(c.x)||!Number.isInteger(c.y))continue;const x=(c.x+.5)*size,y=(c.y+.5)*size;ctx.fillStyle=['#71c8ee','#e18f78','#e8ce71'][c.owner]||'#ddd';ctx.strokeStyle='#142522';ctx.lineWidth=2;ctx.fillRect(x-size*.25,y-size*.25,size*.5,size*.5);ctx.strokeRect(x-size*.25,y-size*.25,size*.5,size*.5);if(size>=18){ctx.font='bold 12px sans-serif';ctx.strokeText(c.name,x+size*.3,y);ctx.fillText(c.name,x+size*.3,y);}}
    for(const u of state.units)if(!u.aboard&&!u.transit){ctx.fillStyle=['#71c8ee','#e18f78','#e8ce71'][u.owner]||'#ddd';ctx.beginPath();ctx.arc((u.x+.5)*size,(u.y+.5)*size,Math.max(2,size*.12),0,Math.PI*2);ctx.fill();}
    if(targets){ctx.strokeStyle='#65e1cc';ctx.lineWidth=2;for(const t of targets)ctx.strokeRect(t.x*size+2,t.y*size+2,size-4,size-4);}
    ctx.strokeStyle='#fff0b6';ctx.lineWidth=3;ctx.strokeRect(point.x*size+1,point.y*size+1,size-2,size-2);
   }
   caption.textContent=label(point)+(details?' · '+details(point):'');canvas.setAttribute('aria-label','Weltkarte · '+label(point));accept.disabled=!!targets&&!targets.some(t=>t.x===point.x&&t.y===point.y)||known&&(!tile(point)||tile(point).ground==='unknown');refresh();
  }
  function center(){viewport.scrollLeft=Math.max(0,(point.x+.5)*size-(viewport.clientWidth||640)/2);viewport.scrollTop=Math.max(0,(point.y+.5)*size-(viewport.clientHeight||400)/2);}
  function zoom(factor){size=Math.max(8,Math.min(64,Math.round(size*factor)));draw();center();}
  btn('−',()=>zoom(.75),toolbar).setAttribute('aria-label','Karte verkleinern');btn('+',()=>zoom(1.33),toolbar).setAttribute('aria-label','Karte vergrössern');btn('Zum gewählten Ort',center,toolbar);
  let drag=null,moved=false;canvas.onpointerdown=e=>{if(e.button>0)return;drag={x:e.clientX,y:e.clientY,left:viewport.scrollLeft,top:viewport.scrollTop};moved=false;canvas.setPointerCapture?.(e.pointerId);};
  canvas.onpointermove=e=>{if(!drag)return;if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5)moved=true;if(moved){viewport.scrollLeft=drag.left+drag.x-e.clientX;viewport.scrollTop=drag.top+drag.y-e.clientY;}};
  canvas.onpointercancel=()=>{drag=null;};canvas.onpointerup=e=>{if(!drag)return;drag=null;if(moved||inspect)return;const r=canvas.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/size),y=Math.floor((e.clientY-r.top)/size);if(x<0||y<0||x>=state.w||y>=state.h)return;if(known&&state.tiles[y*state.w+x]?.ground==='unknown'){note.textContent='Dieses Gebiet zuerst erkunden.';return;}Object.assign(point,{x,y});note.textContent='';draw();};
  canvas.onkeydown=e=>{const d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(d&&!inspect){e.preventDefault();point.x=EpochalonCamera.x(Math.max(state.wrapX?-Infinity:0,Math.min(state.wrapX?Infinity:state.w-1,point.x+d[0])),state.w,state.wrapX);point.y=Math.max(0,Math.min(state.h-1,point.y+d[1]));draw();center();}else if(e.key==='+'||e.key==='-'){e.preventDefault();zoom(e.key==='+'?1.33:.75);}};
  dialog.addEventListener('cancel',e=>{e.preventDefault();finish(null);});dialog.addEventListener('close',()=>finish(null));document.body.append(dialog);dialog.showModal();draw();center();cancel.focus();
  if(typeof Image==='function')for(const ground of Object.keys(colors))if(ground!=='unknown'){const img=new Image();img.onload=()=>{if(done)return;images.set(ground,img);draw();};img.src='assets/terrain-'+ground+'.png';}
  return promise;
 }
 return {label,describe,card,pick,refresh,cancel:()=>pending?.finish(null)};
})();
function reconDialog(action,params){
 const el=$('dialogContent');el.replaceChildren();const u=state.units.find(u=>u.id===params.unit),c=state.cities.find(c=>c.id===params.city),point={x:u?.observation?.x??u?.x??c?.x??0,y:u?.observation?.y??u?.y??c?.y??0},version=state.version,game=gameId;
 text('h2',action==='setObservation'?'Wiederholte Beobachtung':action==='airRecon'?'Flugaufklärung':'Satellitenaufklärung',el);text('p','Wähle das Ziel direkt auf der Karte.',el);const b=EpochalonPlaces.card(el,point,{choose:true,known:false,title:'Aufklärungsgebiet wählen'});btn('Aufklären',()=>game===gameId&&submitModalCommand(action,{...params,...point},{expectedVersion:version}),el);$('dialog').showModal();void b.onclick();
}
function workListDialog(u){
 const el=$('dialogContent');el.replaceChildren();text('h2','Arbeitsliste des Agrarroboters',el);text('p','Bis zu sechzehn erkundete Ziele auf der Karte wählen. Ungültige Bedingungen am Ziel pausieren die Liste mit einer Erklärung.',el);const rows=[],holder=text('div','',el),version=state.version,game=gameId;
 function add(task={x:u.x,y:u.y,job:'L4-I1'}){if(rows.length>=16)return;const row=text('fieldset','',holder);text('legend','Auftrag '+(rows.length+1),row);const point={x:task.x,y:task.y};EpochalonPlaces.card(row,point,{choose:true,title:'Arbeitsplatz wählen'});const label=text('label','Arbeit',row),select=document.createElement('select');
  for(const [id,name] of [['clear','Wald roden'],['survey','Standort vermessen'],...Object.values(state.rules).filter(r=>r.type==='I'&&state.civs[0].done.includes(r.researchId)&&['farm','road','mine','quarry','irrigation','soil','powerLine','dataLine','rail','electricRail','drip','railDepot'].includes(r.op)&&(['B10-I1','L3-I1'].includes(r.id)||!Object.values(state.rules).some(n=>n.replaces===r.id&&state.civs[0].done.includes(n.researchId)))).map(r=>[r.id,r.name])]){const o=text('option',name,select);o.value=id;}select.value=task.job;label.append(select);const entry={point,select};rows.push(entry);btn('Auftrag entfernen',()=>{rows.splice(rows.indexOf(entry),1);row.remove();},row);
 }
 for(const task of u.workList||[])add(task);if(!rows.length)add();btn('Weiteren Auftrag hinzufügen',()=>add(),el);btn('Liste übernehmen',()=>game===gameId&&submitModalCommand('setWorkList',{unit:u.id,tasks:rows.map(r=>({...r.point,job:r.select.value}))},{expectedVersion:version}),el);btn('Liste und aktuellen Auftrag abbrechen',()=>game===gameId&&submitModalCommand('cancel',{unit:u.id}),el);$('dialog').showModal();
}

async function chooseUnitPlace(u,action,targets,params={},options={}){
 if(!targets.length)return false;const snapshot={game:gameId,version:state.version,unit:u.id};const point=targets.length===1?targets[0]:await EpochalonPlaces.pick(targets[0],{targets,...options});
 if(!point||snapshot.game!==gameId||snapshot.version!==state?.version||selected?.unit!==u.id||busy||modalSaving())return false;return send(action,{unit:u.id,...params,x:point.x,y:point.y});
}
function chooseLanding(u){const targets=state.tiles.filter(t=>!['water','shallow','ice','unknown'].includes(t.ground)&&mapDistance(t,u)<=1);return chooseUnitPlace(u,'disembark',targets,{}, {title:'Ausschiffungsziel wählen',details:t=>visiblePierAt(t.x,t.y)?'1 B':'Restbewegung'});}

// Nation wird pro neuer Partie gewählt; Namensregeln und Zuweisung bleiben serverseitig.
globalThis.EpochalonNations=(()=>{
 let choices=null,loading=null,select=null,note=null,preview=null;
 function ready(){return !!choices?.some(n=>n.id===select?.value);}
 function render(){
  if(!select)return;const n=choices?.find(n=>n.id===select.value);preview.replaceChildren();
  if(n){text('strong',n.style,preview);text('p',n.description,preview);text('p','Mögliche Siedlungsnamen: '+n.examples.join(' · '),preview);}else text('p','Wähle die Nation für deine neue Partie. Jede Nation verwendet eigene Namensregeln.',preview);
  $('new').disabled=busy||!ready();
 }
 async function load(){
  if(choices){render();return;}if(loading)return loading;note.textContent='Nationen laden …';
  loading=(async()=>{try{const result=await api('?nations=1');if(!Array.isArray(result)||!result.length||result.some(n=>typeof n.id!=='string'||typeof n.name!=='string'||!Array.isArray(n.examples)))throw Error('Nationen konnten nicht geladen werden.');choices=result;for(const n of choices){const option=text('option',n.name,select);option.value=n.id;}note.textContent='Die Wahl bestimmt Namen und Identität deiner Nation. Alle Nationen spielen mit denselben Grundwerten.';render();}catch(error){note.textContent=error.message||'Nationen konnten nicht geladen werden. Bitte erneut versuchen.';render();}finally{loading=null;}})();return loading;
 }
 function install(parent){
  const section=text('section','',parent);section.id='nationSetup';text('h3','Deine Nation',section);const label=text('label','Nation',section);select=document.createElement('select');select.id='nationChoice';select.required=true;select.setAttribute('aria-describedby','nationNote');label.append(select);const placeholder=text('option','Bitte Nation wählen',select);placeholder.value='';select.value='';
  note=text('p','',section);note.id='nationNote';note.setAttribute('role','status');preview=text('div','',section);preview.id='nationPreview';preview.setAttribute('aria-live','polite');btn('Nationen erneut laden',()=>load(),section);select.onchange=render;render();
 }
 function identity(slot){const own=state?.civs?.[0];if(!own)return 'Zivilisation '+(slot+1);const id=slot===(own.slot??0)?own.nation:own.nationContacts?.[slot];if(!id||id==='legacy')return 'Zivilisation '+(slot+1);return own.nationNames?.[id]||(slot===(own.slot??0)&&own.nationName)||'Zivilisation '+(slot+1);}
 return {install,load,ready,refresh:render,value:()=>ready()?select.value:null,identity};
})();

const baseRender=render,baseSend=send,baseSprite=sprite,loadingAssets=new Set(),lastPositions=new Map();
function mapDistance(a,b){return Math.max(Math.abs(EpochalonCamera.deltaX(a.x,b.x,state.w,state.wrapX)),Math.abs(a.y-b.y));}
function mapFocusX(x,width){return state.wrapX?x+Math.round(((width/2-origin.x)/(128*zoom)-.5-x)/state.w)*state.w:x;}
const resourceLabels={wood:'Holz',stone:'Stein',horses:'Pferde',copper:'Kupfer',iron:'Eisen',coal:'Kohle',lithium:'Lithium','rare-earths':'Seltene Erden',oil:'Öl',gas:'Gas'},terrainLabels={grass:'Grasland',steppe:'Steppe',sand:'Wüste',tundra:'Tundra',snow:'Schnee',ice:'Eis',marsh:'Sumpf',water:'Tiefwasser',shallow:'Flachwasser',unknown:'Unerforscht'};
let reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;try{reducedMotion ||= localStorage.getItem('epochalon-reduced-motion')==='1';}catch(e){}
sprite=function(key,x,y,size=128,drawnUnit=null){
 const unit=drawnUnit||(['settler','worker','warrior'].includes(key)?state?.units.find(u=>u.x===EpochalonCamera.x(x/128,state.w,state.wrapX)&&u.y*128===y):null),marker=world?.children.at(-1);if(key==='village'){const city=state?.cities.find(c=>c.x===EpochalonCamera.x(x/128,state.w,state.wrapX)&&c.y*128===y);if(city?.era===0)key='content-B1-B1';else if(city?.era>=7)key='city-future';else if(city?.era>=6)key='city-information';else if(city?.era>=5)key='city-industrial';else if(city?.era>=4)key='city-modern';else if(city?.era>=3)key='city-medieval';else if(city?.era>=2)key='content-B4-B1';}baseSprite(key,x,y,size,unit);
 if(unit){const current=world.children.at(-1),previous=lastPositions.get(unit.id),old=previous?{x:x-EpochalonCamera.deltaX(previous.x/128,x/128,state.w,state.wrapX)*128,y:previous.y}:null;lastPositions.set(unit.id,{x,y});if(old&&!reducedMotion&&(old.x!==x||old.y!==y)&&current!==marker){const began=performance.now();current.position.set(old.x,old.y);if(marker)marker.position.set(old.x-x,old.y-y);const tick=()=>{if(current.destroyed||!current.parent){app.ticker.remove(tick);return;}const p=Math.min(1,(performance.now()-began)/200);current.position.set(old.x+(x-old.x)*p,old.y+(y-old.y)*p);if(marker&&!marker.destroyed)marker.position.set((old.x-x)*(1-p),(old.y-y)*(1-p));if(p===1)app.ticker.remove(tick);};app.ticker.add(tick);}}
};
send=async function(action,params={}){
 if(action==='move'&&(Math.abs(params.dx)>1||Math.abs(params.dy)>1)){const u=state.units.find(u=>u.id===params.unit);if(u){action='route';params={unit:u.id,x:EpochalonCamera.x(u.x+params.dx,state.w,state.wrapX),y:u.y+params.dy};}}
 // Die Zielwahl bestätigt den Wegauftrag; Berechnung und Ausführung erfolgen direkt auf dem Server.
 return baseSend(action,params);
};
function mapDisplayUnits(units,activeId){
 const passenger=units.find(u=>u.owner===0&&u.id===activeId&&u.aboard&&!u.transit),carrier=passenger&&units.find(u=>u.id===passenger.aboard&&u.owner===passenger.owner&&!u.aboard&&!u.transit),visible=[];
 for(const u of units){if(u.transit||u.aboard&&(!carrier||u!==passenger))continue;visible.push(u===passenger?{...u,x:carrier.x,y:carrier.y}:u);}return visible;
}
let shownTransportPassenger=null;
render=function(){if(!state){shownTransportPassenger=null;baseRender();return;}const units=state.units;state.units=mapDisplayUnits(units,selected?.unit);const passenger=state.units.find(u=>u.aboard),passengerKey=passenger?[gameId,passenger.id,passenger.aboard].join(':'):null;if(passenger&&passengerKey!==shownTransportPassenger)lastPositions.set(passenger.id,{x:passenger.x*128,y:passenger.y*128});shownTransportPassenger=passengerKey;try{baseRender();}finally{state.units=units;}selection();
 if(state.phase==='ai'&&!document.body.classList.contains('compact-ui'))btn('Unterbrochene Runde fortsetzen',()=>baseSend('continueTurn'),$('selection'));
 const c=state.civs[0];$('stats').textContent=`Runde ${state.turn} · ${state.eras?.[c.era]||'Frühzeit'} · Geld ${c.money} · Wissen ${c.knowledge} · Kultur ${c.culture}`;
 const selectedUnit=state.units.find(u=>u.id===selected?.unit&&u.owner===0);if(selectedUnit){const group=state.groups?.find(g=>g.id===selectedUnit.group),rawPath=group?.route||selectedUnit.route||[],lead=group?.formation&&state.units.find(u=>u.id===group.units[0]),path=lead?rawPath.map(k=>{const t=state.tiles[k],x=EpochalonCamera.x(t.x+EpochalonCamera.deltaX(lead.x,selectedUnit.x,state.w,state.wrapX),state.w,state.wrapX),y=t.y+selectedUnit.y-lead.y;return y*state.w+x;}):rawPath,line=new PIXI.Graphics();drawFormation(group,line);let from=selectedUnit;for(const key of path){const to=state.tiles[key],dx=EpochalonCamera.deltaX(from.x,to.x,state.w,state.wrapX);for(const copy of EpochalonCamera.copies([from],{...drawnBounds,left:drawnBounds.left-1,right:drawnBounds.right+1},state.w,state.wrapX)){const endX=copy.x+dx;if(EpochalonCamera.contains(drawnBounds,copy.x,from.y)||EpochalonCamera.contains(drawnBounds,endX,to.y))line.moveTo(copy.x*128+64,from.y*128+64).lineTo(endX*128+64,to.y*128+64).stroke({color:0xffe090,alpha:.85,width:4});}from=to;}world.addChild(line);}
 for(let y=drawnBounds.top;y<drawnBounds.bottom;y++)for(let x=drawnBounds.left;x<drawnBounds.right;x++){const source=state.tiles[y*state.w+EpochalonCamera.x(x,state.w,state.wrapX)],t={...source,x};if(t.owner===undefined||t.owner===null||t.ground==='unknown')continue;const color=[0x4cb5e6,0xdd7659,0xd2bf62][t.owner]||0xbfa9dc;const border=new PIXI.Graphics();for(const [dx,dy,ax,ay,bx,by] of [[0,-1,0,0,128,0],[1,0,128,0,128,128],[0,1,0,128,128,128],[-1,0,0,0,0,128]]){const nx=EpochalonCamera.x(t.x+dx,state.w,state.wrapX),ny=t.y+dy,n=nx>=0&&nx<state.w&&ny>=0&&ny<state.h?state.tiles[ny*state.w+nx]:null;if(!n||n.owner!==t.owner)border.moveTo(t.x*128+ax,t.y*128+ay).lineTo(t.x*128+bx,t.y*128+by).stroke({color,alpha:.5,width:2});}world.addChild(border);}
 if(!$('economy')){const panel=document.createElement('section');panel.id='economy';$('research').before(panel);}
 const el=$('economy');el.replaceChildren();text('h3','Haushalt · 100 %',el);const inputs=[];
 ['Geld','Wissen','Kultur'].forEach((name,i)=>{const label=text('label',name,el),input=document.createElement('input');input.type='number';input.min='0';input.max='100';input.value=c.budget[i];input.setAttribute('aria-label',name+' in Prozent');label.append(input);inputs.push(input);});
 btn('Verteilung speichern',()=>send('budget',{values:inputs.map(i=>Number(i.value))}),el);text('small','Erträge: '+c.income.join(' / ')+' · zusätzlich Grundwissen 4',el);
 if(!c.active&&!state.choices.length)text('p','Alle Entdeckungen erforscht. Du kannst deine Gesellschaft weiterentwickeln und weiter spielen.',$('research'));
 $('report').replaceChildren();for(const line of state.report){const city=state.cities.find(c=>line.includes(c.name));const match=line.match(/bei (\d+), (\d+)/);if(city||match)btn(EpochalonPlaces.describe(line),()=>{const x=city?.x??Number(match[1]),y=city?.y??Number(match[2]);origin={x:$('map').clientWidth/2-(mapFocusX(x,$('map').clientWidth)+.5)*128*zoom,y:$('map').clientHeight/2-(y+.5)*128*zoom};if(city)selected={city:city.id};render();},$('report'));else text('p',EpochalonPlaces.describe(line),$('report'));}
 renderDiplomacy();renderConferences();renderVictory();
};
function renderDiplomacy(){
 if(!$('diplomacy')){const panel=document.createElement('section');panel.id='diplomacy';$('research').before(panel);}const el=$('diplomacy');el.replaceChildren();text('h3','Diplomatie',el);
 const d=state.diplomacy||{offers:[],embassies:[],treaties:[]},labels={pending:'Offen',accepted:'Angenommen',rejected:'Abgelehnt',expired:'Abgelaufen',cancelled:'Abgebrochen',withdrawn:'Zurückgezogen'};
 for(const o of d.offers.slice(-8)){text('p',`${o.kind==='embassy'?'Botschaft':'Handelsabkommen'} · ${EpochalonNations.identity(o.from)} → ${EpochalonNations.identity(o.to)} · ${labels[o.status]||o.status}`,el);if(o.status==='pending'){
  if(o.to===0){btn('Annehmen',()=>send('answerDiplomacy',{offer:o.id,accept:true}),el);btn('Ablehnen',()=>send('answerDiplomacy',{offer:o.id,accept:false}),el);}else btn('Angebot zurückziehen',()=>send('withdrawDiplomacy',{offer:o.id}),el);
 }}
 for(const e of d.embassies){const other=e.a===0?e.b:e.a;text('p',`Botschaft · ${EpochalonNations.identity(other)} · ${e.usable?'aktiv, Angriffe ausgesetzt':'wegen Ortswechsel inaktiv'}`,el);btn('Botschaft auflösen',()=>confirmGameAction('Botschaft auflösen? Handelsabkommen enden und Angriffe sind wieder möglich.',()=>send('endEmbassy',{other}),{title:'Botschaft auflösen',accept:'Botschaft auflösen',danger:true}),el);}
 for(const t of d.treaties)text('p',`Handelsabkommen · ${t.usable?'+2 Geld je Partner und Runde':'pausiert: Markt, Botschaft oder Landweg fehlt'}`,el);
 if(!d.offers.length&&!d.embassies.length)text('small','Ab Diplomatie einen Gesandten neben einen fremden Ort führen und eine Botschaft anbieten.',el);
}
function unitName(u){return u.definition?.name||state.rules[({settler:'L2-Z2',worker:'T-Z1',warrior:'M1-M1'})[u.type]||u.type]?.name||u.type;}
function visiblePierAt(x,y){const tile=state.tiles[y*state.w+x];return !!tile?.improvements?.includes('V3-I1')||state.cities.some(c=>c.owner===0&&c.x===x&&c.y===y&&(c.buildings||[]).some(id=>state.rules[id]?.op==='harbour'));}
function selectionActions(el){el.replaceChildren();if(!selected){text('p','Wähle eine Einheit oder einen Ort.',el);return;}
 const u=state.units.find(u=>u.id===selected.unit&&u.owner===0),c=state.cities.find(c=>c.id===selected.city&&c.owner===0);
 if(u){text('h3',unitName(u),el);if(u.transit){text('p',`Auf der Fähre · Ankunft Runde ${u.transit.arrivalTurn}`,el);return;}text('p',`${u.hp} Gesundheit · ${u.mp/6} Bewegung · Erfahrung ${u.experience}`,el);const home=state.cities.find(c=>c.owner===0&&c.x===u.x&&c.y===u.y);if(home)btn(home.name+' verwalten',()=>{selected={city:home.id};render();},el);
  globalThis.EpochalonUnload?.controls(u,el);
  if(u.diplomacyOffer){text('p','Gesandter wartet auf die Antwort der Gegenseite.',el);unitActionButton('backspace','Angebot zurückziehen',()=>send('withdrawDiplomacy',{offer:u.diplomacyOffer}),el);return;}
  if(u.definition?.workLists){unitActionButton('l','Arbeitsliste planen',()=>workListDialog(u),el);text('p',`Arbeitsliste: ${(u.workList||[]).length} wartende Aufträge. ${u.workListReason||''}`,el);}
  if(u.definition?.repeatRecon){unitActionButton('o','Gebiet fortlaufend beobachten',()=>reconDialog('setObservation',{unit:u.id}),el);if(u.observation){EpochalonPlaces.card(el,u.observation,{title:'Beobachtetes Gebiet'});text('p',u.observationReason||'',el);unitActionButton('shift+o','Beobachtung beenden',()=>send('stopObservation',{unit:u.id}),el);}}
  if(u.definition?.containerShip)text('p',`Schiffsunterhalt ${u.definition.upkeep??2} Geld/Runde; bei einer Handelsroute separat abgerechnet.`,el);
  if(u.definition?.op==='airScout')unitActionButton('k','Zielgebiet aufklären',()=>reconDialog('airRecon',{unit:u.id}),el);
  if(u.definition?.containerShip)for(const from of state.cities.filter(c=>c.owner===0&&c.buildings.includes('V13-B2')&&mapDistance(c,u)<=1))for(const to of state.cities.filter(c=>c.owner===0&&c.id!==from.id&&c.buildings.includes('V13-B2')))unitActionButton('j','Seeroute nach '+to.name+' · 4 Geld/Runde',()=>send('seaTrade',{unit:u.id,from:from.id,to:to.id}),el);
  if(u.canSupplyPulse)unitActionButton('k','Bahnversorgung auslösen · zwei Runden',()=>send('supplyPulse',{unit:u.id}),el);
  if(u.group){const g=state.groups.find(g=>g.id===u.group);if(g.formation)for(const target of u.attackTargets||[]){const snapshot={game:gameId,version:state.version};const attack=unitActionButton(null,target.label+' · '+target.name,()=>{if($('panelDialog')?.open)$('panelDialog').close();return EpochalonCombat.attack(u.id,target.x,target.y,snapshot);},el);attack.disabled=!target.canAttack;attack.title=target.reason||'Angriffsschritt mit dem ganzen Kampfverband.';}unitActionButton('g','Kampfverband verwalten',()=>groupDialog(u),el);btn('Warten · X / Num 5',()=>send('wait',{unit:u.id}),el);btn('Diese Runde pausieren · Esc',()=>send('pauseUnit',{unit:u.id}),el);text('p',`Kampfverband ${u.group} · ${g.units.length} Mitglieder · ${g.route.length} Schritte · Ankunft Runde ${g.arrivalTurn}. ${g.reason||''}`,el);unitActionButton('backspace','Kampfverband auflösen',()=>send('cancelGroup',{group:u.group}),el);return;}
  {const attackGame=gameId,attackVersion=state.version;for(const target of u.attackTargets||[]){const button=unitActionButton(null,target.label+' · '+target.name,()=>{if($('panelDialog')?.open)$('panelDialog').close();return EpochalonCombat.attack(u.id,target.x,target.y,{game:attackGame,version:attackVersion});},el);button.disabled=!target.canAttack;button.title=target.reason||'Angriff auf dieses Nachbarfeld ausführen. Die eigene Einheit kann verloren gehen.';if(target.reason)text('small',target.reason,el);}}
  for(const train of u.trainTargets||[])unitActionButton('t','In Zug '+train+' einsteigen',()=>send('boardTrain',{unit:u.id,train:train}),el);
  for(const target of u.railTargets||[])unitActionButton('t','Bahnfahrt nach '+target.name,()=>send('route',{unit:u.id,x:target.x,y:target.y}),el);
  if(u.aboard){const carrier=state.units.find(c=>c.id===u.aboard);if(carrier?.definition?.op==='train'){text('p','Im Zug · Aussteigen am eigenen angeschlossenen Bahnhof.',el);if(u.canAlightTrain)unitActionButton('t','Am Bahnhof aussteigen',()=>send('alightTrain',{unit:u.id}),el);return;}}
  if(!u.aboard&&!['ship','train','airScout'].includes(u.definition?.op)&&state.units.filter(p=>p.owner===0&&!p.group&&!p.aboard&&!p.transit&&!p.diplomacyOffer&&!['ship','train','airScout'].includes(p.definition?.op)&&mapDistance(p,u)<=1).length>=2){const form=unitActionButton('g','Kampfverband bilden',()=>groupDialog(u),el);form.disabled=state.phase!=='orders';}
  if(u.definition?.op==='scholar'&&home&&!home.residentScholars)unitActionButton('n','Als Gelehrter niederlassen · +2 Wissen',()=>send('settleScholar',{unit:u.id}),el);
  for(const target of u.embassyTargets||[])unitActionButton('j','Botschaft in '+target.name+' anbieten',()=>send('offerEmbassy',{unit:u.id,city:target.id}),el);
  if(u.definition?.op==='doctor'&&home&&!home.residentDoctors)unitActionButton('n','Als Arzt niederlassen · +2 Gesundheit',()=>send('settleDoctor',{unit:u.id}),el);
  for(const target of u.ferryTargets||[])unitActionButton('t','Fährlinie nach '+target.name+' einrichten',()=>send('ferry',{unit:u.id,target:target.id}),el);
  if(!['ship','train','airScout'].includes(u.definition?.op))for(const target of u.crossTargets||[])unitActionButton('t','Fähre nach '+target.name+' · 1 Runde',()=>send('cross',{unit:u.id,target:target.id}),el);
  if(u.definition?.op==='settler'&&!u.aboard)unitActionButton('b','Siedlung gründen',()=>openFoundingDialog(u),el);
  if(u.job)text('p',`Auftrag: ${state.rules[u.job.type]?.name||({clear:'Rodung',survey:'Vermessung'})[u.job.type]||u.job.type} · ${u.job.remaining} Arbeitspunkte übrig`,el);
  if(u.route?.length)text('p',`Weg: ${u.route.length} Schritte · Ankunft frühestens Runde ${u.arrivalTurn}`,el);
  const shownWork=new Set();let pierShown=false;for(const a of u.actions||[]){if(a.id==='V3-I1'){if(!pierShown)unitActionButton('p','Bootssteg errichten',()=>EpochalonPierTarget.start(u.id),el);pierShown=true;}else{if(shownWork.has(a.id))continue;shownWork.add(a.id);const targets=(u.actions||[]).filter(t=>t.id===a.id&&Number.isInteger(t.x)&&Number.isInteger(t.y));if(targets.length>1)unitActionButton(EpochalonUnitKeys.workKey(a),(a.name.split(' · ')[0])+' · Bauplatz wählen',()=>chooseUnitPlace(u,'work',targets,{job:a.id},{title:'Bauplatz wählen'}),el);else unitActionButton(EpochalonUnitKeys.workKey(a),EpochalonPlaces.describe(a.name),()=>send('work',{unit:u.id,job:a.id,x:a.x,y:a.y}),el);}}
  if(u.job||u.route?.length)unitActionButton('backspace','Auftrag abbrechen',()=>send('cancel',{unit:u.id}),el);
  btn('Warten · X / Num 5',()=>send('wait',{unit:u.id}),el);btn('Diese Runde pausieren · Esc',()=>send('pauseUnit',{unit:u.id}),el);
  for(const r of Object.values(state.rules))if(r.replaces===(({'worker':'T-Z1','warrior':'M1-M1','settler':'L2-Z2'})[u.type]||u.type)&&state.civs[0].done.includes(r.researchId)){const cost=Math.max(0,r.cost-(u.definition?.cost||0));unitActionButton('u',`Aufwerten: ${r.name} · ${cost} Geld`,()=>confirmGameAction(`Für ${cost} Geld aufwerten? Erfahrung bleibt erhalten.`,()=>send('upgrade',{unit:u.id,type:r.id}),{title:'Einheit aufwerten',accept:'Für '+cost+' Geld aufwerten',unit:u.id}),el);}
  if(!u.aboard&&!['ship','train','airScout'].includes(u.definition?.op))for(const ship of state.units.filter(s=>s.owner===0&&s.definition?.op==='ship'&&mapDistance(s,u)<=1)){const b=unitActionButton('t','Auf '+unitName(ship)+' einschiffen · '+(visiblePierAt(u.x,u.y)?'1 B':'Restbewegung'),()=>send('embark',{unit:u.id,ship:ship.id}),el);b.title='Am Bootssteg kostet Einschiffen 1 Bewegungspunkt; ohne Steg die gesamte Restbewegung.';}
  if(u.aboard){text('p','An Bord. Ein benachbartes Landfeld auf der Karte zum Ausschiffen wählen.',el);unitActionButton('t','Ausschiffen',()=>chooseLanding(u),el);}
  if(u.definition?.op==='ship')for(const passenger of state.units.filter(p=>p.aboard===u.id))btn(unitName(passenger)+' an Bord auswählen',()=>{selected={unit:passenger.id};render();},el);
  if(u.definition?.op==='train')for(const passenger of state.units.filter(p=>p.aboard===u.id))btn(unitName(passenger)+' im Zug auswählen',()=>{selected={unit:passenger.id};render();},el);
  if(u.definition?.op==='trader'){if(u.arrivalTrade)unitActionButton('j','Handelsroute von Heimatstadt prüfen',()=>globalThis.EpochalonTradeArrival?.show(u.id),el);const markets=state.cities.filter(c=>c.owner===0&&c.buildings.includes('G2-B2'));for(const from of markets.filter(c=>c.x===u.x&&c.y===u.y))for(const to of markets.filter(c=>c.id!==from.id))unitActionButton('j','Handelsroute nach '+to.name,()=>send('trade',{unit:u.id,from:from.id,to:to.id}),el);}
 }
 if(c){text('h3',c.name,el);text('p',`${c.population} Bevölkerung · Nahrung ${c.food} (${c.foodNet>=0?'+':''}${c.foodNet}/Runde) · Produktion ${c.production} · Gesundheit ${c.health}`,el);text('p','Rohstoffzugang: '+(c.access.map(id=>resourceLabels[id]||id).join(', ')||'kein angeschlossenes Vorkommen'),el);if(c.queue)text('p',`${state.rules[c.queue]?.name}: ${c.progress}/${state.rules[c.queue]?.cost} Produktion. ${c.queueReason||''}`,el);btn('Ortsansicht öffnen',()=>city(c),el);
  text('p',`Stromnetz ${c.power?.network}: Erzeugung ${c.power?.generation}, Kapazität ${c.power?.capacity}, Bedarf ${c.power?.demand}. Ausfälle: ${(c.power?.outages||[]).map(id=>state.rules[id]?.name||id).join(', ')||'keine'}`,el);
  if(c.canSatellite)btn('Satellitenziel aufklären',()=>reconDialog('satelliteRecon',{city:c.id}),el);
  if(c.buildings.includes('B15-B1'))text('p',`Netzspeicher: ${c.batteryCharge}/24 Energie · ${c.batteryOutage}/3 Unterbruchsrunden`,el);
  if(c.buildings.includes('B16-B1'))text('p','Bewohnerversorgung autark; Betriebe benötigen weiterhin ihre Stromversorgung.',el);
  if(c.vote?.remaining&&c.vote.owner===0)text('p',`Abstimmung: +10 % ${c.vote.focus==='food'?'Nahrung':'Produktion'} · noch ${c.vote.remaining} Runden`,el);
  else if(c.buildings.includes('G15-B1')){btn('Schwerpunkt Nahrung wählen',()=>send('vote',{city:c.id,focus:'food'}),el);btn('Schwerpunkt Produktion wählen',()=>send('vote',{city:c.id,focus:'production'}),el);}
  if(c.buildings.includes('G16-B1')&&c.buildings.includes('G15-B1'))btn('Beide Schwerpunkte vergleichen',()=>voteForecast(c),el);
  text('p',`Datennetz: +${c.dataKnowledge||0} Wissen aus verbundenen Universitäten`,el);
  for(const r of Object.values(state.rules).filter(r=>r.type==='B'&&(r.powerDemand||r.id==='W10-B1')&&state.civs[0].done.includes(r.researchId)))btn('Strom priorisieren: '+r.name,()=>send('powerPriority',{city:c.id,ids:[r.id,...(c.power?.priority||[]).filter(id=>id!==r.id)]}),el);
  text('p',`Handelsplätze ${c.tradeUsed}/${c.tradeCapacity} · Versicherungsguthaben ${c.productionCredit} Produktion · Krankheitsfolgen: ${c.diseaseRounds} weitere Runden`,el);
  for(const target of c.treatyTargets||[])if(!(state.diplomacy?.treaties||[]).some(t=>[t.from,t.to].includes(c.id)&&[t.from,t.to].includes(target.id)))btn('Handelsabkommen mit '+target.name+' anbieten',()=>send('offerTreaty',{from:c.id,to:target.id}),el);
  if(c.specialistSlots)for(let n=0;n<=Math.min(c.population,c.specialistSlots);n++)if(n!==c.specialists)btn(`${n} Handwerker zuweisen`,()=>send('specialist',{city:c.id,count:n}),el);
  for(const unit of state.units.filter(u=>u.owner===0&&u.x===c.x&&u.y===c.y))btn(unitName(unit)+' auswählen',()=>{selected={unit:unit.id};render();},el);
 }
}
function city(c){renderCityDashboard(c);}
function groupCandidates(u){return state.units.filter(p=>p.owner===0&&!p.group&&!p.aboard&&!p.transit&&!p.diplomacyOffer&&!['ship','train','airScout'].includes(p.definition?.op||state.rules?.[p.type]?.op)&&mapDistance(p,u)<=1).sort((a,b)=>Number(b.id===u.id)-Number(a.id===u.id)||a.id-b.id);}
function formationGrid(g,el){
 const grid=text('div','',el);grid.className='formation-grid';grid.setAttribute('role','group');grid.setAttribute('aria-label','3 mal 3 Aufstellung · Norden oben');
 for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const id=g.units.find(id=>g.formation[id]?.dx===dx&&g.formation[id]?.dy===dy),u=state.units.find(p=>p.id===id);const cell=text('div','',grid);cell.className='formation-cell'+(id===selected?.unit?' is-selected':'');if(u){const b=btn(unitName(u)+' #'+id,()=>{$('dialog').close();globalThis.EpochalonSelectStack?.({unit:id});},cell);b.title='Dieses Verbandsmitglied auswählen';text('small',u.mp/6+' B · A '+(u.definition?.attack??0)+' / V '+(u.definition?.defense??0),cell);}else text('small','Frei',cell);}
}
function drawFormation(g,line){
 if(!g?.formation)return;for(const copy of EpochalonCamera.copies([{x:g.anchorX,y:g.anchorY}],{...drawnBounds,left:drawnBounds.left-2,right:drawnBounds.right+2},state.w,state.wrapX)){
  const left=(copy.x-1)*128,top=(copy.y-1)*128;for(let i=0;i<=3;i++){const style={color:0xffdf90,alpha:(i===0||i===3)?.8:.35,width:(i===0||i===3)?3:1};line.moveTo(left+i*128,top).lineTo(left+i*128,top+384).stroke(style);line.moveTo(left,top+i*128).lineTo(left+384,top+i*128).stroke(style);}
 }line.eventMode='none';
}
function groupDialog(u){
 if(!state||busy||modalSaving()||state.victory?.paused)return false;
 if($('panelDialog')?.open)$('panelDialog').close();if(document.querySelector('dialog[open]'))return false;
 const el=$('dialogContent');el.replaceChildren();const version=state.version;
 if(u.group){
  const g=state.groups?.find(g=>g.id===u.group);if(!g)return false;text('h2','Kampfverband '+g.id,el);
  text('p',g.formation?'Jede Einheit hält ihren Platz im 3×3-Bereich. Richtungstasten verschieben den Verband gemeinsam. «Hierhin ziehen» richtet das Ziel am ausgewählten Mitglied aus. Das schwierigste besetzte Feld und die kleinste Restbewegung bestimmen das Tempo. Angriffe erfolgen je betroffener Position mit den normalen Kampfwerten; nach Verlusten oder verbleibenden Verteidigern halten die Überlebenden ihre Position. Für Transport vorher auflösen.':'Dieser ältere Verband steht noch gemeinsam auf einem Feld. «In 3×3 auffächern» verteilt ihn auf erreichbare Nachbarfelder und benötigt Bewegung.',el);
  if(g.formation)formationGrid(g,el);else{for(const id of g.units){const member=state.units.find(p=>p.id===id);if(member)text('p',unitName(member)+' #'+id+' · '+member.mp/6+' B',el);}const deploy=btn('In 3×3 auffächern',()=>submitModalCommand('deployGroup',{group:g.id},{expectedVersion:version}),el);deploy.disabled=state.phase!=='orders';}
  text('p',g.reason||(g.route.length?g.route.length+' Schritte · Ankunft Runde '+g.arrivalTurn:'Bereit für gemeinsame Befehle.'),el);
  const end=btn('Kampfverband auflösen',()=>submitModalCommand('cancelGroup',{group:g.id},{expectedVersion:version}),el);end.disabled=state.phase!=='orders';
 }else{
  if(state.phase!=='orders'){message('Kampfverband nach Rundenabschluss bilden.');return false;}
  const candidates=groupCandidates(u),capacity=state.civs[0].formationCapacity||(state.cities.some(c=>c.owner===0&&c.buildings?.includes('M10-B1'))?9:4);if(candidates.length<2){message('Mindestens zwei freie eigene Landeinheiten im 3×3-Bereich auswählen.');return false;}
  text('h2','Kampfverband bilden',el);text('p','2 bis '+capacity+' eigene Landeinheiten im 3×3-Bereich um die ausgewählte Einheit wählen. Mit Stabsgebäude sind bis zu neun möglich. Die erste Einheit steht im Zentrum, weitere werden auf erreichbare freie Positionen verteilt. Das Auffächern kostet Bewegung, bereits passende Positionen bleiben erhalten. Bisherige Einzelaufträge enden, Restbewegung wird gemeinsam abgerechnet.',el);
  const boxes=[];for(const [index,p] of candidates.entries()){const label=text('label',unitName(p)+' #'+p.id+' · '+p.mp/6+' B · '+EpochalonPlaces.label(p),el),box=document.createElement('input');box.type='checkbox';box.checked=index<capacity;box.value=p.id;if(p.id===u.id){box.checked=true;box.disabled=true;}label.prepend(box);boxes.push(box);}
  const feedback=text('p','',el);feedback.id='groupFeedback';feedback.setAttribute('role','alert');
  btn('Kampfverband bilden',()=>{const ids=boxes.filter(b=>b.checked).map(b=>Number(b.value));if(ids.length<2||ids.length>capacity){feedback.textContent='2 bis '+capacity+' Einheiten auswählen.';return false;}return submitModalCommand('createGroup',{units:ids,formation:true},{expectedVersion:version,revalidate:()=>{$('dialog').close();groupDialog(state.units.find(p=>p.id===u.id)||u);}});},el);
 }
 btn('Schliessen',()=>$('dialog').close(),el);$('dialog').showModal();return true;
}

// Datenbasierte Spielhilfe; tools/sync-help-ui.cjs bindet diese Quelle ein.
function helpRuleBenefits(r){
 const v=r.value,descriptions={
  food:`+${v} Nahrung im Ort pro Runde.`,production:`+${v} örtliche Produktion pro Runde.`,knowledge:`+${v} Wissen pro Runde.`,housing:`+${v} Wohnraum im Ort.`,health:`+${v} Gesundheit im Ort.`,satisfaction:`+${v} Zufriedenheit im Ort.`,storage:`Erweitert den örtlichen Nahrungsvorrat um ${v}.`,
  worker:'Erschliesst Felder: roden, Äcker, Bewässerung, Wege, Brücken, Minen und weitere erforschte Infrastruktur bauen. Kann ab der entsprechenden Forschung Fährlinien zwischen geeigneten eigenen Anlegern einrichten. Gelände, Forschung und Eigentum bestimmen die verfügbaren Arbeiten.',
  settler:'Gründet eine neue Siedlung. Die Einheit geht bei der Gründung im neuen Ort auf.',military:'Kämpft gegen feindliche Einheiten und kann gegnerische Orte erobern.',
  ship:r.containerShip?'Richtet Seerouten zwischen eigenen Containerhäfen für 4 Geld pro Runde ein. Die Einheit wird dabei verbraucht.':`Fährt auf befahrbaren Gewässern.${r.capacity?' Transportiert Landeinheiten.':' Dient der Erkundung oder dem Seekampf.'}`,
  train:'Fährt zwischen eigenen angeschlossenen Bahnhöfen über eigene durchgehende Schienen. Ohne passende Schienenverbindung ist keine Fahrt möglich.',
  scout:'Erkundet die Karte und deckt Gelände in seiner Umgebung auf.',surveyor:'Vermisst den aktuellen Standort und bereitet ihn für Arbeiten vor.',scholar:'Kann sich in einem eigenen Ort als Gelehrter niederlassen: +2 Wissen. Je Ort ein niedergelassener Gelehrter.',doctor:'Kann sich in einem eigenen Ort als Arzt niederlassen: +2 Gesundheit. Je Ort ein niedergelassener Arzt.',
  healer:`Unterstützt die Heilung eigener Einheiten${r.adjacentRecovery?' auch auf benachbarten Feldern':''}.`,envoy:'Bietet neben einem fremden Ort eine Botschaft an. Erst die Zustimmung des anderen Teilnehmers richtet sie ein.',trader:`Richtet eine Landhandelsroute zwischen zwei eigenen verbundenen Märkten ein: ${v} Geld pro Route und Runde. Bei Ankunft in einer anderen eigenen Stadt fragt ein Dialog nach einer Route von der Heimatstadt. Erst die Bestätigung verbraucht den Händler. «Später» erhält ihn; die Rückfrage ist über seine Aktionen wieder erreichbar. Märkte, Verkehrsverbindung und freier ausgehender Handelsplatz der Heimatstadt sind nötig.`,
  supply:'Errichtet Versorgungsposten und unterstützt die militärische Versorgung.',airScout:`Klärt einmal pro Runde ein Ziel innerhalb von ${v} Feldern um den eigenen Heimatflugplatz auf.`,protection:'Repariert beschädigte eigene Infrastruktur auf dem aktuellen oder einem benachbarten Feld und kann kämpfen.',
  farm:`Verbessert die Nahrungsernte des bewirtschafteten Felds um ${v}.`,irrigation:'Bewässert geeignete Felder mit Wasserzugang und verbessert ihre Erträge.',quarry:'Erschliesst Stein auf einem passenden Vorkommen oder felsigen Standort.',mine:'Erschliesst ein passendes Rohstoffvorkommen. Der Verbraucher braucht einen Anschluss an dasselbe Verkehrsnetz.',soil:'Macht geeignete flache Wüstenfelder mit Wasserzugang landwirtschaftlich nutzbar.',
  ploughFood:`+${v} Nahrung im Ort, sobald mindestens zwei Ackerfelder bewirtschaftet werden.`,soilFood:`+${v} Nahrung auf höchstens ${r.fieldLimit} bewirtschafteten Feldern mit Bodenverbesserung.`,fertilizer:'Je bewirtschaftetem Acker +1 Nahrung, bis höchstens drei Äcker.',farmProduction:`Je ${r.fieldsPerProduction??2} bewirtschaftete Ackerfelder +${v} örtliche Produktion.`,drip:'Verbessert bewässerte Felder; benötigt eine passende Wasser- und Stromversorgung.',growthRetention:`Erhält beim Bevölkerungswachstum ${v} % der Nahrung.`,growthPercent:`Verändert die Nahrungsschwelle für Wachstum um ${v} %.`,
  workerProductionPercent:`+${v} % Produktion bei Arbeitskräften.`,productionPercent:`+${v} % örtliche Produktion.`,shipProductionPercent:`+${v} % Produktion beim Schiffsbau.`,knowledgePercent:`+${v} % Wissen im Ort.`,moneyPercent:`+${v} % Geldbeitrag im Ort.`,defensePercent:`+${v} % Ortsverteidigung.`,
  levee:'Schützt geeignete Felder am Wasser vor Überschwemmungen.',road:'Beschleunigt Landbewegung und verbindet Orte und Rohstoffquellen über ein durchgehendes Verkehrsnetz.',bridge:'Erlaubt Landverkehr über Flüsse und Schiffskanäle.',waterPipe:'Leitet Wasser über durchgehend verbundene Leitungen.',waterHousing:`Bei angeschlossener Wasserversorgung +${v} Wohnraum.`,millCanal:'Leitet Wasser zu angeschlossenen Mühlen.',waterMill:`Liefert bei funktionsfähigem Mühlkanalanschluss ${v} Produktion und 1 Nahrung.`,lock:'Ermöglicht passende Schiffsverbindungen an einem geeigneten Wasserstandort.',shipCanal:'Erlaubt Schiffspassagen über geeignete flache Landfelder. Landverkehr braucht dort eine Brücke.',rail:'Verbindet Bahnhöfe und ermöglicht Zugfahrten.',electricRail:'Ermöglicht elektrische Zugfahrten bei durchgehend elektrifizierter und versorgter Strecke.',station:'Ermöglicht das Ein- und Aussteigen sowie Zugverbindungen zwischen angeschlossenen eigenen Orten.',
  powerGeneration:`Erzeugt ${v} Energie bei gesicherter Rohstoffversorgung.`,powerLine:`Verbindet das Stromnetz; Leitungskapazität ${v}.`,powerReceiver:'Schliesst den Ort an ein durchgehendes eigenes Stromnetz an.',electronics:'Unterstützt die Elektronikproduktion; zusätzliche Beiträge sind unten aufgeführt.',
  harbour:'Ermöglicht das Einschiffen am Ort. Ein- und Ausschiffen am Steg kosten je einen Bewegungspunkt der transportierten Einheit.',pier:'Auf einem Küstenfeld durch jede freie Einheit in einer Arbeitsrunde errichtbar. Ermöglicht das Einschiffen; Ein- und Ausschiffen kosten je einen Bewegungspunkt.',ferry:'Richtet eine Fährverbindung zwischen geeigneten Anlegern ein.',lighthouse:`Unterstützt die Orientierung und Sicht der Schifffahrt mit Reichweite ${v}.`,containerTerminal:'Ermöglicht Seerouten mit Containerschiffen zu anderen Containerhäfen.',charger:'Versorgt elektrische Frachter. Beide Enden der Handelsroute brauchen versorgte Ladehäfen.',
  physicalKnowledge:`Liefert ${v} Wissen, mit Strom ${r.poweredValue} Wissen.`,printing:'Liefert 2 Wissen, mit Universität 4 Wissen pro Runde.',dataLine:'Verbindet Datenanschlüsse über ein eigenes durchgehendes Datennetz.',dataNode:'Bindet den Ort an das Datennetz an. Je anderer angeschlossener eigener Universitätsort +1 Wissen, höchstens +5 Wissen.',explainAI:'Erhöht den Wissensbeitrag eines versorgten Rechenzentrums um 25 %.',autonomousLab:`Liefert versorgt ${v} Wissen. Nach Abschluss aller Forschung stattdessen 6 Produktion; Voraussetzung für das Raumstationsprojekt.`,
  specialist:`Ermöglicht ${r.specialistSlots??1} Spezialistenstelle(n). Jede Stelle liefert 2 Produktion. Eine Bevölkerungseinheit kann entweder ein Feld oder eine Stelle bewirtschaften.`,market:'Ermöglicht Handel und bilaterale Handelsabkommen mit geeigneten Partnerorten.',foodTransfer:`Unterstützt automatische Nahrungstransporte mit Kapazität ${v}.`,embassy:'Entsteht durch ein angenommenes Gesandtenangebot. Aktive Botschaften setzen gegenseitige Angriffe aus und ermöglichen Abkommen.',tradeExtra:`+${v} ausgehende Handelsplätze im Ort.`,insurance:`Ersetzt ${v} % der Produktionskosten tatsächlich verlorener Händler am eigenen Heimatort.`,conference:'Ermöglicht Konferenzabkommen zwischen mindestens drei Zivilisationen und ist Voraussetzung für den Diplomatiesieg.',vote:'Ermöglicht einen zeitlich begrenzten Schwerpunkt: +10 % Nahrung oder Produktion für zehn Runden.',planning:'Verlängert Schwerpunkte auf fünfzehn Runden und ermöglicht einen lesenden Vergleich der nächsten Abrechnung.',
  barracks:`Neue militärische Landeinheiten beginnen mit ${v} Erfahrung. Verstärkt die Ortsverteidigung um 10 %.`,supplyPost:'Versorgt angeschlossene eigene Truppen.',navalRecovery:'Eigene ruhende Schiffe am Ort oder einem Nachbarfeld erholen sich um mindestens 20 Gesundheit pro Runde.',groupOrders:'Erhöht die Kapazität eines Kampfverbands in 3×3-Formation von vier auf neun eigene Landeinheiten.',railDepot:'Ermöglicht Bahnversorgung durch einen angeschlossenen Versorgungszug.',airfield:'Ermöglicht Flugaufklärung durch stationierte Aufklärungsflugzeuge.',satellite:'Ermöglicht Satellitenaufklärung eines Zielgebiets.',repairCoordination:`Beschleunigt die Reparatur von Katastrophenschäden um Faktor ${v}.`,sewer:'Verbessert die Gesundheit bei angeschlossenem Kanalisationsnetz.',diseaseChancePercent:`Verringert das Krankheitsrisiko um ${v} %.`,diseaseShortening:`Verkürzt Krankheiten um ${v} Runden.`,diseaseLossPercent:`Verringert krankheitsbedingte Verluste um ${v} %.`,fullRecovery:'Eigene ruhende Einheiten im Ort erreichen bei der Erholung wieder volle Gesundheit.'
 };
 const lines=[descriptions[r.op]||'Die Wirkung dieser Erweiterung ist in der zugehörigen Entdeckung beschrieben.'];
 const bonusLabels={knowledge:'Wissen',production:'Produktion',health:'Gesundheit',allOrderPercent:'% auf Bauaufträge',repeatProductionPercent:'% auf wiederholte Produktion',seaIncomePercent:'% Seehandelseinkommen',trainRange:'Zugreichweite',recoveryMultiplier:'Faktor Heilung',residentEnergy:'Energiebedarf je Bevölkerung'};
 for(const [key,value] of Object.entries(r.bonuses||{})){if(key==='residentEnergy')continue;if(key==='recoveryMultiplier'){lines.push('Eigene ruhende Einheiten im Ort erholen sich um mindestens 20 Gesundheit pro Runde.');continue;}lines.push(`${bonusLabels[key]||key}: ${value>0?'+':''}${value}.`);}
 if(r.queueCapacity)lines.push(`Platz für ${r.queueCapacity} Bauaufträge in der Warteschlange.`);
 if(r.op==='settler')lines.push('Ausbildung kostet zusätzlich eine Bevölkerungseinheit; der Ort braucht mindestens zwei Bevölkerungseinheiten.');
 if(r.startingExperience)lines.push(`Beginnt mit ${r.startingExperience} zusätzlicher Erfahrung.`);
 if(r.batteryCapacity)lines.push(`Netzspeicher: ${r.batteryCapacity} Energie; stützt einen Unterbruch höchstens drei Runden.`);
 if(r.capacity)lines.push(`Transportplätze: ${r.capacity} Landeinheiten.`);
 if(r.ocean)lines.push('Für Fahrten über den offenen Ozean geeignet.');
 if(r.electric)lines.push('Benötigt durchgehend elektrifizierte, versorgte Gleise.');
 if(r.electricShip)lines.push('Benötigt versorgte Ladehäfen an beiden Routenenden.');
 if(r.workLists)lines.push('Plant Arbeitslisten mit bis zu sechzehn Zielen.');
 if(r.farmWorkMultiplier)lines.push(`Arbeitsgeschwindigkeit bei Äckern: Faktor ${r.farmWorkMultiplier}.`);
 if(r.roadWorkMultiplier)lines.push(`Arbeitsgeschwindigkeit im Wegebau: Faktor ${r.roadWorkMultiplier}.`);
 if(r.repeatRecon)lines.push('Kann ein Zielgebiet jede Runde automatisch erneut beobachten.');
 if(r.supplyTrain)lines.push('Kann an angeschlossenen Bahndepots einen Versorgungsschub für zwei Runden auslösen.');
 if(r.roadBonus)lines.push('Zusätzliche Bewegung auf Strassen.');
 if(r.sight)lines.push(`Sichtweite: ${r.sight}.`);
 if(r.op==='military')lines.push('Kann ohne Heimatradius Feldzüge ausserhalb der Heimatstadt durchführen. Das gilt auch für Ortswache, Miliz und Garnison.');
 if(r.cityDefensePercent)lines.push(`+${r.cityDefensePercent} % Verteidigung in Orten.`);
 if(['Z','M'].includes(r.type))lines.push('Kann ab Ruderbooten einen Bootssteg auf einem erreichbaren Küstenfeld bauen. Standort und freie Verfügbarkeit werden geprüft.');
 return lines;
}
function renderHelpGuide(data,el){
 const {catalog,effects,rules,implementedResearch=[]}=data,nodes=new Map(catalog.nodes.map(n=>[n.id,n])),objects=Object.values(rules),effectMap=new Map(effects.effects.map(e=>[e.id,e])),done=state?.civs?.[0]?.done||[],active=state?.civs?.[0]?.active,choices=state?.choices?.map(n=>n.id)||[];
 el.replaceChildren();const root=text('section','',el);root.id='helpGuide';text('h1','Epochalon · Spielhilfe',root);
 const tabs=text('nav','',root);tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Bereiche der Spielhilfe');
 const panes=new Map(),tabButtons=new Map();let current='research';
 const labels={research:'Forschung',buildings:'Bauten',units:'Einheiten',resources:'Rohstoffe',infrastructure:'Infrastruktur',basics:'Spielablauf',victory:'Siegwege'};
 function openTab(id,focus=false){current=id;for(const [key,pane] of panes){pane.hidden=key!==id;const b=tabButtons.get(key);b.setAttribute('aria-selected',String(key===id));b.tabIndex=key===id?0:-1;}if(focus)tabButtons.get(id).focus();}
 for(const [id,label] of Object.entries(labels)){const b=btn(label,()=>openTab(id),tabs);b.id='help-tab-'+id;b.setAttribute('role','tab');b.setAttribute('aria-controls','help-pane-'+id);b.onkeydown=event=>{const keys=Object.keys(labels),at=keys.indexOf(id);let next;if(event.key==='ArrowRight')next=(at+1)%keys.length;if(event.key==='ArrowLeft')next=(at+keys.length-1)%keys.length;if(event.key==='Home')next=0;if(event.key==='End')next=keys.length-1;if(next!==undefined){event.preventDefault();openTab(keys[next],true);}};tabButtons.set(id,b);const pane=text('section','',root);pane.id='help-pane-'+id;pane.setAttribute('role','tabpanel');pane.setAttribute('aria-labelledby',b.id);panes.set(id,pane);}
 const status=n=>done.includes(n.id)?['done','✓ Erforscht']:active===n.id?['active','◷ In Arbeit']:!implementedResearch.includes(n.id)?['locked','🔒 Noch im Ausbau']:!state?['neutral','○ Ohne Partie']:choices.includes(n.id)||n.needs.every(id=>done.includes(id))?['available','◇ Verfügbar']:['locked','🔒 Gesperrt'];
 const name=id=>nodes.get(id)?.name||rules[id]?.name||id;
 function link(parent,id){return btn(name(id)+' · '+id,()=>nodes.has(id)?selectResearch(id,true):selectObject(id),parent);}
 const research=panes.get('research');text('p','Von links nach rechts: Voraussetzungen → Entdeckung → Folgeentwicklungen. Alle eingehenden Voraussetzungen müssen erfüllt sein. Anklicken zeigt Details.',research);
 text('p','✓ Erforscht · ◇ Verfügbar · ◷ In Arbeit · 🔒 Gesperrt. Farben ergänzen die Symbole.',research).className='help-legend';
 const searchLabel=text('label','Entdeckung suchen ',research),search=document.createElement('input');search.type='search';search.placeholder='Name oder Kürzel';searchLabel.append(search);const searchResult=text('small','',research);searchResult.setAttribute('role','status');
 const layout=text('div','',research);layout.className='help-research-layout';const viewport=text('div','',layout);viewport.className='help-tree-viewport';viewport.tabIndex=0;viewport.setAttribute('aria-label','Forschungsbaum, horizontal und vertikal verschiebbar');
 const tree=text('div','',viewport);tree.className='help-tree';const detail=text('section','',layout);detail.id='helpResearchDetail';detail.className='help-detail';detail.setAttribute('aria-label','Details zur Entdeckung');
 const branches=[null,...Object.keys(catalog.branches)],depth=new Map(),positions=new Map(),buttons=new Map(),edges=[];
 function level(id){if(depth.has(id))return depth.get(id);const n=nodes.get(id),value=n.needs.length?1+Math.max(...n.needs.map(level)):0;depth.set(id,value);return value;}
 const width=170+(1+Math.max(...catalog.nodes.map(n=>level(n.id))))*194,height=(Object.keys(catalog.branches).length+2)*88+26;
 tree.style.width=width+'px';tree.style.height=height+'px';
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('width',width);svg.setAttribute('height',height);svg.setAttribute('aria-hidden','true');svg.classList.add('help-tree-lines');tree.append(svg);
 for(const [i,branch] of branches.entries()){const label=text('span',branch?catalog.branches[branch]:'Grundwissen',tree);label.className='help-branch';label.style.top=((i?i+1:0)*88+24)+'px';}
 let rootRow=0;
 for(const n of catalog.nodes){const row=n.branch?branches.indexOf(n.branch)+1:rootRow++,x=170+level(n.id)*194,y=18+row*88;positions.set(n.id,{x,y});const b=btn('',()=>selectResearch(n.id),tree);b.id='help-node-'+n.id;b.className='help-node '+status(n)[0];b.style.left=x+'px';b.style.top=y+'px';b.title=n.name+' · '+status(n)[1]+' · Voraussetzungen: '+(n.needs.map(name).join(', ')||'keine');text('small',n.id+' · '+status(n)[1],b);text('span',n.name,b);b.setAttribute('aria-controls',detail.id);buttons.set(n.id,b);}
 for(const n of catalog.nodes)for(const id of n.needs){const from=positions.get(id),to=positions.get(n.id),line=document.createElementNS('http://www.w3.org/2000/svg','path'),x=from.x+178,y=from.y+32;line.setAttribute('d',`M ${x} ${y} C ${x+24} ${y}, ${to.x-24} ${to.y+32}, ${to.x} ${to.y+32} l -5 -4 m 5 4 l -5 4`);line.setAttribute('class','help-edge');svg.append(line);edges.push({from:id,to:n.id,line});}
 search.oninput=()=>{const query=search.value.trim().toLocaleLowerCase('de-CH'),matches=catalog.nodes.filter(n=>`${n.id} ${n.name}`.toLocaleLowerCase('de-CH').includes(query));for(const n of catalog.nodes)buttons.get(n.id).classList.toggle('search-muted',!!query&&!matches.includes(n));searchResult.textContent=query?matches.length+' passende Entdeckungen':'';if(query&&matches.length)buttons.get(matches[0].id).scrollIntoView?.({block:'nearest',inline:'center'});};
 function selectResearch(id,navigate=false){const n=nodes.get(id);if(!n)return;openTab('research');detail.replaceChildren();text('h2',n.name,detail);text('p',`${n.id} · ${n.era||'Grundwissen'} · ${status(n)[1]}`,detail);const cost=8+4*(Number(id.slice(1))||0);text('p',`Kosten: ${cost} Wissen`,detail);
  if(active===id){const value=state.civs[0].knowledge||0,p=document.createElement('progress');p.max=cost;p.value=value;p.setAttribute('aria-label','Forschungsfortschritt');detail.append(p);text('p',`${value} / ${cost} Wissen`,detail);}
  const e=effectMap.get(id);if(e?.description)text('p',e.description,detail);
  text('h3','Voraussetzungen',detail);if(!n.needs.length)text('p','Keine – zu Spielbeginn wählbar.',detail);for(const p of n.needs)link(detail,p);
  text('h3','Neue Entdeckungen',detail);const next=catalog.nodes.filter(x=>x.needs.includes(id));if(!next.length)text('p','Keine direkten Folgeentwicklungen.',detail);for(const x of next)link(detail,x.id);
  text('h3','Freischaltungen',detail);const unlocks=objects.filter(r=>r.researchId===id);if(!unlocks.length)text('p','Keine neuen Objekte; die Wirkung ist oben beschrieben.',detail);for(const r of unlocks)link(detail,r.id);
  for(const [key,b] of buttons){b.classList.toggle('is-selected',key===id);b.classList.toggle('is-related',n.needs.includes(key)||next.some(x=>x.id===key));b.setAttribute('aria-pressed',String(key===id));}
  for(const edge of edges)edge.line.setAttribute('class','help-edge'+(edge.to===id?' incoming':edge.from===id?' outgoing':''));
  if(navigate)buttons.get(id).scrollIntoView?.({block:'nearest',inline:'center'});
 }
 function objectDetail(r,target){target.replaceChildren();const image=document.createElement('img');image.src='assets/'+r.asset+'.png';image.alt='';image.width=72;image.height=72;target.append(image);text('h2',r.name,target);text('p',r.id,target);text('h3','Nutzen und Fähigkeiten',target);const ul=text('ul','',target);for(const line of helpRuleBenefits(r))text('li',line,ul);
  text('h3','Kosten und Voraussetzungen',target);text('p',r.diplomaticOnly?'Entsteht durch angenommenes Gesandtenangebot.':`${r.cost} ${r.type==='I'?'Arbeitspunkte':'Produktion'}`,target);
  if(['Z','M'].includes(r.type))text('p',`A ${r.attack} · V ${r.defense} · B ${r.speed/6} · Transportplätze ${r.capacity||0}`,target);
  if(r.populationCost)text('p',`Bevölkerungskosten: ${r.populationCost}`,target);
  if(['ship','containerTerminal','charger','harbour','shipProductionPercent','navalRecovery','lighthouse'].includes(r.op)&&r.type==='B')text('p','Benötigt einen Ort mit Wasserzugang; auch diagonale Nachbarfelder zählen.',target);
  if(r.upkeep)text('p',`Unterhalt: ${r.upkeep} Geld pro Runde`,target);
  if(r.powerDemand)text('p',`Energiebedarf: ${r.powerDemand}. Bei Stromausfall pausiert die stromabhängige Wirkung.`,target);
  link(target,r.researchId);if(r.condition)text('p',r.condition,target);
  for(const resource of r.requires||[])btn('Rohstoff: '+(resourceLabels[resource]||resource),()=>{openTab('resources');$('help-resource-'+resource)?.scrollIntoView?.({block:'nearest'});},target);
  if(r.resources?.length)text('p','Passende Vorkommen: '+r.resources.map(id=>resourceLabels[id]||id).join(', '),target);
  if(r.replaces){text('h3','Ersetzt',target);link(target,r.replaces);}const successors=objects.filter(x=>x.replaces===r.id);if(successors.length){text('h3','Wird abgelöst durch',target);for(const x of successors)link(target,x.id);}
  if(r.replaces||successors.length)text('p','Neue Aufträge des Vorgängers entfallen erst, wenn der Nachfolger vor Ort für denselben Zweck nutzbar ist. Bestand bleibt erhalten; keine doppelten Boni.',target);
  const e=effectMap.get(r.researchId);if(e?.description){const context=text('details','',target);text('summary','Zusammenhang der Entdeckung',context);text('p',e.description,context);}
 }
 const objectDetails=new Map(),objectButtons=new Map();let inspectedObject=null;
 function selectObject(id){const r=rules[id];if(!r)return;inspectedObject=id;const pane=r.type==='B'?'buildings':r.type==='I'?'infrastructure':'units';openTab(pane);objectDetail(r,objectDetails.get(pane));for(const [key,b] of objectButtons){b.setAttribute('aria-pressed',String(key===id));b.classList.toggle('is-selected',key===id);}}
 for(const [pane,types] of [['buildings',['B']],['units',['Z','M']],['infrastructure',['I']]]){const target=panes.get(pane);text('h2',labels[pane],target);text('p',pane==='units'?'A = Angriff · V = Verteidigung · B = Bewegung. Eine Einheit auswählen, um ihre Fähigkeiten zu sehen.':'Eintrag auswählen: Nutzen, Voraussetzungen und Ablösungen erscheinen daneben.',target);const label=text('label','Suchen ',target),input=document.createElement('input');input.type='search';label.append(input);const grid=text('div','',target);grid.className='help-catalog-layout';const list=text('div','',grid);list.className='help-object-list';const details=text('section','',grid);details.className='help-detail';details.id='help-detail-'+pane;objectDetails.set(pane,details);const entries=objects.filter(r=>types.includes(r.type)).sort((a,b)=>a.name.localeCompare(b.name,'de-CH'));
  const draw=()=>{for(const r of entries)objectButtons.delete(r.id);list.replaceChildren();const query=input.value.trim().toLocaleLowerCase('de-CH'),filtered=entries.filter(r=>`${r.id} ${r.name}`.toLocaleLowerCase('de-CH').includes(query));for(const r of filtered){const b=btn('',()=>selectObject(r.id),list);b.setAttribute('aria-controls',details.id);b.setAttribute('aria-pressed',String(inspectedObject===r.id));b.classList.toggle('is-selected',inspectedObject===r.id);objectButtons.set(r.id,b);const img=document.createElement('img');img.src='assets/'+r.asset+'.png';img.alt='';img.width=38;img.height=38;img.loading='lazy';b.append(img);text('span',r.name,b);text('small',`${r.cost} ${r.type==='I'?'AP':'P'}${['Z','M'].includes(r.type)?` · A ${r.attack} V ${r.defense} B ${r.speed/6}`:''}`,b);}if(!filtered.length)text('p','Keine passenden Einträge.',list);};input.oninput=draw;draw();text('p','Wähle einen Eintrag aus der Liste.',details);
 }
 const resources=panes.get('resources');text('h2','Rohstoffe und Versorgung',resources);text('p','Zugang benötigt erforschtes Wissen, ein entdecktes passendes Vorkommen, die Förderanlage und eine durchgehende Verbindung zum Verkehrsnetz des Verbrauchers. Eine zweite angeschlossene Quelle hält die Versorgung beim Ausfall der ersten aufrecht.',resources);
 for(const [id,label] of Object.entries(resourceLabels)){const card=text('article','',resources);card.id='help-resource-'+id;card.className='help-resource';text('h3',label,card);text('h4','Förderung',card);for(const r of objects.filter(r=>r.resources?.includes(id)||id==='stone'&&r.op==='quarry'))link(card,r.id);text('h4','Benötigt für',card);const consumers=objects.filter(r=>r.requires?.includes(id));if(!consumers.length)text('p','Allgemeine Versorgung; keine direkten Bauvoraussetzungen in den aktiven Regeln.',card);for(const r of consumers)link(card,r.id);}
 renderHelpBasics(panes.get('basics'));victoryHelpRules=data.victoryRules;victoryHelp(panes.get('victory'));selectResearch(active&&nodes.has(active)?active:catalog.nodes.find(n=>!done.includes(n.id)&&n.needs.every(id=>done.includes(id)))?.id||catalog.nodes[0].id);
 return {selectResearch,selectObject,openTab};
}
async function help(){const el=$('dialogContent');el.replaceChildren();const pending=text('p','Spielhilfe wird geladen …',el);pending.setAttribute('role','status');if(!$('dialog').open)$('dialog').showModal();try{const data=await api('?catalog=1');if($('dialog').open&&el.children[0]===pending)renderHelpGuide(data,el);}catch(e){if($('dialog').open&&el.children[0]===pending){pending.textContent='Die Spielhilfe konnte nicht geladen werden.';btn('Erneut laden',help,el);message(e);}}}
$('help').onclick=help;

function renderHelpBasics(el){
text('h2','Nationen und Siedlungsnamen',el);text('p','Wähle bei einer neuen Partie eine Nation: Steinmark, Nordbund, Aurelien, Dravien, Kaledon oder Helion. Jede verwendet eigene sprachlich angelehnte Namensregeln; die Vorschau zeigt Beispiele. Die Nation bestimmt zunächst Identität und Siedlungsnamen, alle Grundwerte bleiben gleich. Computergegner erhalten eigene Nationen. Im Gründungsdialog kannst du weitere Vorschläge erzeugen oder einen eigenen Namen eingeben. Die Wahl bleibt für diese Partie gespeichert. Bestehende Partien behalten ihren bisherigen Namensstil und vorhandene Ortsnamen.',el);
text('h2','Orte und Ziele auf der Karte',el);text('p','Standorte, Bauplätze, Aufklärung und Arbeitslisten werden grafisch gewählt. Kleine Landschaftskarten öffnen eine grössere Kartenansicht mit markiertem Ziel. Ziehen verschiebt die Karte, Plus und Minus verändern den Massstab. Ein Feld anklicken oder mit den Pfeiltasten wählen, danach «Ziel übernehmen». Abbrechen oder Esc verwirft die Auswahl. Verdecktes Gebiet bleibt verdeckt; für normale Arbeitsplätze muss es bereits erkundet sein. Meldungen führen direkt zum betroffenen Ort. Das gilt auch für die Admin-Testwerkzeuge.',el);
text('h2','Bereitschaft bis Feindkontakt',el);text('p','Wähle eine eigene Einheit und «In Bereitschaft versetzen» oder Umschalt+B. Sie bleibt über Runden und Laden hinweg aus der automatischen Aktivierungsfolge. Laufende Wege, Arbeiten und Beobachtungen enden dabei. Bei Kampfverbänden gilt das für alle Mitglieder. «Bereitschaft beenden» oder ein neuer Bewegungsbefehl aktiviert sie wieder; die Auswahl allein beendet die Bereitschaft nicht. Sichtbare kampffähige fremde Einheiten im eigenen Sichtradius wecken die Einheit automatisch, ebenso ein direkter Angriff. Botschaften, Konferenzfrieden und Weltgemeinschaft werden berücksichtigt. Eine Meldung zeigt den Feindkontakt an. Bereitschaft kostet keine Bewegung und gibt keine zusätzlichen Kampfboni. Ohne Restbewegung kann die geweckte Einheit erst in der nächsten Runde wieder ziehen. Passagiere bleiben bis zum normalen Aussteigen an Bord. X stellt nur innerhalb dieser Runde zurück; Esc pausiert nur bis zur nächsten Runde.',el);
text('h2','Bestätigungsfenster',el);text('p','Wichtige Aktionen werden in einem Fenster im Spiel bestätigt. Titel, Folgen und gegebenenfalls Kosten stehen direkt bei der Auswahl. Abbrechen oder Esc verwirft die Aktion. Bei einer Änderung des Spielstands oder der ausgewählten Einheit wird die alte Bestätigung gesperrt; öffne die Aktion erneut.',el);
globalThis.EpochalonUnitKeys?.help(el);
text('h2','Kampfverbände in 3×3-Formation',el);text('p','Versammle eigene Landeinheiten im 3×3-Bereich um die gewünschte Zentrumeinheit. Wähle diese und «Kampfverband bilden» oder G. Ab Spielbeginn sind zwei bis vier Mitglieder möglich, mit Stabsgebäude bis zu neun. Die erste Einheit bleibt im Zentrum, weitere erhalten eigene erreichbare Felder innerhalb der 3×3-Formation. Auffächern benötigt Bewegung; laufende Einzelaufträge enden. Richtungstasten verschieben alle besetzten Positionen gemeinsam, «Hierhin ziehen» setzt das Ziel für das ausgewählte Mitglied. Das schwierigste besetzte Feld und die kleinste Restbewegung bestimmen das Tempo. Kein Teil des Verbands bewegt sich bei gesperrtem Gelände. Jeder Angriff nutzt die Werte der betreffenden Position; bei Verlusten oder verbleibenden Verteidigern halten die Überlebenden ihre Position. Wegaufträge stoppen vor fremden Einheiten und greifen nicht selbständig an. G zeigt die Aufstellung als 3×3-Übersicht; dort lassen sich Mitglieder auswählen. Warten, Esc und Bereitschaft gelten gemeinsam. Rücktaste löst den Verband auf; vor Transport ist das nötig. Ältere gestapelte Kommandos lassen sich über G und «In 3×3 auffächern» umwandeln. Schiffe, Züge und Flugzeuge können nicht beitreten.',el);
text('h2','Esc: Einheit für diese Runde pausieren',el);text('p','Esc pausiert die aktive Einheit bis zur nächsten Runde und aktiviert die nächste offene Einheit. Das funktioniert auch mit Fokus auf einer Aktionsschaltfläche und bei Passagieren ohne Restbewegung in der Entladefolge. Ein geöffnetes Kontextmenü oder eine Bauplatzwahl wird zuerst geschlossen. In Dialogen und Textfeldern wird keine Einheit pausiert. Enter beziehungsweise «Nächste Runde» bleibt der Befehl zum Rundenwechsel.',el);
text('h2','Transporter entladen',el);text('p','Wähle einen beladenen Transporter und «Entladen» oder Umschalt+T. Jede geladene Einheit wird nacheinander aktiviert und auf dem Transporter angezeigt. Lass sie normal an Land ziehen beziehungsweise am Bahnhof aussteigen; danach folgt der nächste Passagier. X stellt sie ans Ende der Entladefolge, Esc pausiert sie für diese Runde. «Nächste geladene Einheit» überspringt sie ohne Änderung, auch bei fehlender Bewegung. «Entladen beenden» kehrt zum Träger zurück. Aussteigen braucht weiterhin zulässiges Ziel und Bewegungspunkte. Die Auswahl selbst entlädt nichts und kostet nichts. Rundenwechsel wartet bis zum Ende der Folge; nach Neuladen oder anderer manueller Einheitenwahl startest du bei Bedarf erneut.',el);
text('h2','Überlagerte Einheiten',el);text('p','Liegen mehrere sichtbare Einheiten auf demselben Feld, wird die aktive Einheit zuoberst dargestellt. Über die Miniaturen links kannst du eine andere eigene Einheit auswählen; sie wird dann auch auf der Karte nach oben geholt. Ein ausgewählter Passagier erscheint dabei über seinem Schiff oder Zug. Andere Passagiere bleiben verborgen; die Auswahl schifft keine Einheit aus. Das gilt ebenso in der Übersicht und in Städten.',el);
text('h2','Reichsfarben der Städte',el);text('p','Städte tragen dieselbe Reichsfarbe wie die Einheiten: Reich I blau, Reich II rot und Reich III goldfarben. Fahne, Sockel und Namensschild zeigen die Zugehörigkeit; die Reichsnummer bleibt als zusätzliches Kennzeichen sichtbar. In der Übersicht erscheinen farbige Stadtsymbole mit Reichsnummer. Ein Fragezeichen hinter der Reichsnummer kennzeichnet eine Stadt, deren Zugehörigkeit nur aus dem letzten bekannten Stand stammt. Nach Eroberung wechseln die Markierungen zur Farbe des neuen Besitzers.',el);
text('h2','Angreifen und Städte erobern',el);text('p','Wähle eine kampffähige Einheit und ziehe auf ein Nachbarfeld der fremden Stadt. Links bei der Einheit oder per Rechtsklick auf das Ziel findest du «Stadt angreifen» beziehungsweise bei unverteidigtem Ziel «Stadt erobern». Ein Klick führt den Angriff direkt aus; die eigene Einheit kann dabei verloren gehen. Bei mehreren Verteidigern sind mehrere Angriffe nötig. Nach dem letzten besiegten Verteidiger zieht die Einheit ein und übernimmt die Stadt. Gebäude bleiben erhalten, fremde Produktionsaufträge enden. «Einheit angreifen» gilt für Gegner ausserhalb von Städten. Fehlende Bewegung, ungeeignetes Gelände und Friedensschutz sperren die Aktion mit Hinweis. Zivile Einheiten können nicht erobern; Einheiten an Bord müssen zuerst aussteigen. Kampfverbände in 3×3-Formation können gemeinsam angreifen, ältere gestapelte Gruppen müssen zuvor aufgefächert oder aufgelöst werden. «Hierhin ziehen» dient der Annäherung und stoppt vor fremden Einheiten. Aufklärungsflugzeuge verwenden ihre Aufklärungsaktionen.',el);
text('h2','Einheiten ausserhalb der Heimatstadt',el);text('p','Bewegliche Einheiten haben keinen Heimatradius. Auch Ortswache, Miliz und Garnison können die Heimatstadt verlassen und längeren Wegaufträgen oder Gruppen folgen. Die Garnison behält ihren Verteidigungsbonus in Orten. Gelände, Bewegungspunkte sowie Schiff- und Gleisbedingungen gelten weiter. Aufklärungsflugzeuge verwenden ihre eigenen Aufklärungsaufträge ab einem Flugplatz.',el);
text('h2','Bauauftrag in einer Stadt wählen',el);text('p','Wähle unter «Bauen und Ausbilden» ein Gebäude oder eine Einheit. Beim Starten oder Einreihen des Auftrags schliesst sich die Stadtansicht direkt und das Spiel speichert die Auswahl. Bei einem Fehler öffnet sich die Stadt mit aktuellem Stand und einer Fehlermeldung erneut; Suchtext und Kategorie bleiben erhalten. Aufträge abbrechen oder aus der Warteschlange entfernen lässt die Ansicht offen.',el);
text('h2','Mit normaler Bewegung einschiffen',el);text('p','Wähle eine eigene Landeinheit und bewege sie auf ein erreichbares eigenes Transportschiff: mit Richtungstaste, Klick, Ziehen oder «Hierhin ziehen». Bei genau einem passenden Schiff steigt sie direkt ein. Bei mehreren Schiffen am Ziel wählst du das gewünschte Schiff. Es muss Platz haben; Ruderboote und Küstensegler brauchen weiterhin einen Bootssteg am Ausgangsfeld. Am Steg kostet das Einschiffen einen Bewegungspunkt, sonst die Restbewegung, mindestens ein Bewegungspunkt ist nötig. Auch ein Schiff auf demselben Feld ist per Klick erreichbar. Zug- und Luftfahrzeuge behalten ihre eigenen Regeln. Während der KI werden belegte Transportplätze und die geplante Schiffsposition für folgende Absichten berücksichtigt.',el);
text('h2','Direkt vom Schiff an Land',el);text('p','Wähle den Passagier über die Einheitenminiaturen aus. Ein normaler Zug auf ein benachbartes Landfeld schifft ihn automatisch aus: per Richtungstaste, Klick auf das Landfeld oder Ziehen vom Schiffsfeld dorthin. Auch «Hierhin ziehen» auf direkt benachbartes Land verwendet diesen Schritt. Eine zusätzliche Aktion «Ausschiffen» ist nicht nötig. Am Steg kostet die Landung einen Bewegungspunkt, ohne Steg die Restbewegung; mindestens ein Bewegungspunkt bleibt Voraussetzung. Fremde Einheiten, unsichere fremde Orte, Wasser und unzulässige Landeplätze werden weiterhin durch den Server geprüft. Zugpassagiere verwenden die Bahnhofsausgänge. Während KI werden Landung und anschliessende Landzüge für die nächste Runde vorgemerkt.',el);
text('h2','Hierhin ziehen über das Kontextmenü',el);text('p','Wähle eine eigene Einheit aus und klicke mit der rechten Maustaste auf das Zielfeld oder die Zielstadt. Mit «Hierhin ziehen» bestätigst du das Ziel und erteilst den Wegauftrag direkt, ohne zusätzliches Vorschaufenster. Der Server berechnet und prüft den Weg. Die Auswahl bleibt auch bei Städten mit stationierten Einheiten erhalten. Während Computerzügen wird der Weg vorgemerkt und nach Rundenabschluss direkt ausgeführt. Läuft ein Weg über mehrere Runden, werden weitere Vormerkungen angehalten. Esc oder ein Klick ausserhalb schliesst das Menü ohne Auftrag. Unbekannte Ziele und derzeit nicht bewegliche Einheiten erhalten einen Hinweis.',el);
text('h2','Bootssteg auf der Karte platzieren',el);text('p','«Bootssteg errichten» erscheint nur einmal bei den Einheitenaktionen. Anklicken oder P startet die Bauplatzwahl auf der Weltkarte: Alle vom Server angebotenen Küstenfelder werden farbig und nummeriert markiert. Ein markiertes Feld anklicken oder seine Ziffer 1–9 drücken, um genau dort den Auftrag zu vergeben. Auch der Zahlenblock funktioniert. Esc oder «Abbrechen» beendet die Auswahl ohne Auftrag und ohne die Einheit zu pausieren. Der Hinweis steht links und verdeckt kein Kartenfeld. Während der Computerzüge wird der gewählte Auftrag für die nächste Runde vorgemerkt und vor Ausführung geprüft.',el);
text('h2','Diagonale an Küstenecken',el);text('p','Landeinheiten dürfen diagonal zwischen begehbaren Landfeldern über eine oder zwei angrenzende Wasserecken ziehen. Das kostet die normalen Bewegungspunkte des Zielfelds, auf ebenem Land einen Bewegungspunkt. Über eine Wasserlücke gibt es keinen Strassenbonus. Das gilt auch für Wegaufträge und Gruppen; Züge bleiben an zulässige Gleisverbindungen gebunden. Schiffe dürfen umgekehrt diagonal zwischen befahrbaren Wasserfeldern über Landecken fahren. Ein solcher Schiffszug kostet einen Bewegungspunkt, Passagiere fahren mit. Das Zielfeld muss zum Schiffstyp passen; Flösse bleiben auf Flüsse und Seen beschränkt, reine Küstenschiffe dürfen nicht in den offenen Ozean. Eis, beschädigte Kanäle und unzulässige Wasserhöhenwechsel bleiben für Schiffe gesperrt. Vorhandene Prüfungen für Schleusen und angrenzende Wasserübergänge gelten weiter. Wegvorschau und Seerouten verwenden dieselbe Bewegungsregel.',el);
text('h2','Grosse Stadtansicht',el);text('p','Öffne in einer eigenen Stadt unter «Gebaute Gebäude» die grosse Stadtansicht. Sie zeigt Strassen und Wohnviertel sowie alle tatsächlich errichteten Gebäude, auch ältere Bauten und gehostete Botschaften. Klicke ein Gebäude an, um Nutzen und Stromstatus zu sehen. + und − ändern den Zoom, «Ganze Stadt» zeigt die Gesamtansicht; Ziehen und Scrollen verschieben den Ausschnitt. Gebäudenamen lassen sich ausblenden. «Zur Ortsübersicht» oder Escape führt zurück. Die Illustration ändert keine Aufträge oder Erträge; Strassen und Wohnhäuser sind eine Ansichtsdarstellung.',el);
text('h2','Weltkarte',el);text('p','Neue Partien spielen auf 160 × 100 Feldern. Der linke und rechte Rand sind verbunden: Bewege Einheiten nach Westen oder Osten, um die Welt zu umrunden. Auch beim Verschieben der Karte setzt sich die Landschaft über diesen Übergang fort. Nord- und Südpol bleiben begrenzt. Ältere Partien behalten ihre bisherige Karte.',el);text('h2','Steuerung ohne Zahlenblock',el);text('p','Einheit auf der Karte auswählen. W/A/S/D oder Pfeiltasten bewegen nach Norden/Westen/Süden/Osten. Diagonal: Q nach Nordwesten, E nach Nordosten, Y oder Z nach Südwesten, C nach Südosten. X stellt die Einheit mit erhaltener Restbewegung zurück; sie kommt vor Rundenende erneut an die Reihe. Escape pausiert die aktive Einheit auf der Karte bis zur nächsten Runde. Freie Einheiten werden nacheinander aktiviert. Alternativ Ziffernblock 7/8/9, 4/6, 1/2/3 und 5 zum Warten. Nach der letzten freien Einheit beginnt automatisch die nächste Runde; ohne aktive Einheiten Enter oder die Schaltfläche verwenden. Bei geöffneten Dialogen und in Eingabefeldern sind die Spieltasten ausgesetzt. Mit der Maus Einheit und Ziel anklicken; entfernte Ziele erteilen direkt einen Wegauftrag. Mausrad zoomt, Ziehen verschiebt die Karte.',el);text('p','Gründe einen Ort, wähle Forschung und beende Runden. Neue Inhalte erscheinen nach Forschung. Arbeitstrupps erschliessen Felder. Erzgruben benötigen Erz und einen eigenen durchgehenden Verkehrsweg zum Verbraucher. Eine Bevölkerungseinheit arbeitet auf höchstens einem Feld oder einer Handwerkerstelle. Wege nur durch erkundete Gebiete planen.',el);text('p','F, T und Stufen 1–16 aller acht Zweige. Schienen und Strassen dürfen zusammen liegen. Züge fahren auf eigenen Schienen zwischen angeschlossenen Bahnhöfen und tragen vier Landeinheiten. Ein- und Aussteigen verbrauchen deren restliche Bewegung. Eigene Landeinheiten können Kampfverbände mit zwei bis vier Mitgliedern in 3×3-Formation bilden; ein Stabsgebäude erlaubt bis zu neun. Jede Bewegung muss für alle Mitglieder zulässig sein. Schiffskanäle brauchen flaches Land mit Wasseranschluss; Landverkehr benötigt dort Brücken. Karawanen liefern vier Geld je Route, frühe Händler zwei. Jeder Ort hat einen ausgehenden Handelsplatz, mit Kontor zwei; bilaterale Abkommen belegen beide Enden. Versicherungen ersetzen die Hälfte der Produktionskosten tatsächlich verlorener Händler am eigenen Heimatort. Krankheiten kosten während vier Abrechnungen je eine Produktion. Impfungen halbieren das Ausbruchsrisiko, Diagnostik verkürzt um zwei Runden. Kraftwerke brauchen angeschlossene Kohle. Umspannwerke beziehen Strom über eigene durchgehende Leitungen; Leitungskapazität acht, Physikalisches Institut Bedarf eins, Rechenzentrum zwei. Bei Ausfall bleibt ein älteres Recheninstitut nutzbar. Versorgungszüge können angeschlossene Posten an eigenen Bahndepots für zwei Runden verstärken. Konferenzzentren erlauben ein Abkommen ab drei Zivilisationen; erst alle Zustimmungen setzen gegenseitige Angriffe aus. Elektrische Züge brauchen durchgehend elektrifizierte und versorgte Gleise bis zum Ziel; Dampfzüge bleiben bei unvollständigen Verbindungen verfügbar. Zuerst normale Gleise und Stromanschluss bauen, dann elektrifizieren. Unter Stromprioritäten kannst du Verbraucher vorziehen. Elektrische Traktion reserviert zwei Energie pro Netz. Datenleitungen verbinden Netzknoten unabhängig vom Stromnetz und zählen andere Universitäten bis fünf. Containerschiffe richten zwischen zwei Terminals eine Seeroute ein und werden dabei verbraucht. Seehandel pausiert bei Verlust eines Terminals oder Wasserwegs. Flugzeuge klären ein Zielgebiet im Radius sechs um ihren Flugplatz auf, Satelliten ein beliebiges Feld mit seinen acht Nachbarn. Jede Anlage beziehungsweise jedes Flugzeug kann einmal pro Runde aufklären; nach der Runde bleibt das Kartenwissen erhalten. Agrarroboter führen Arbeitslisten mit bis zu sechzehn Zielen aus; die Bedingungen werden am Ziel geprüft. Manuelle Einzelaufträge ersetzen die Liste. Bürgerforen ermöglichen zehn Runden lang +10 Prozent Nahrung oder Produktion, mit Planungsinstitut fünfzehn und einer lesenden Vergleichsvorschau. Netzspeicher laden aus freier Netzleistung und stützen einen Unterbruch höchstens drei Runden. Schutzverbände reparieren Katastrophenschäden, mit Koordinationszentrum doppelt so schnell. Autonome Aufklärer beobachten ein Ziel im Radius zehn jede Runde erneut, bis du den Auftrag beendest. Elektrische Frachter brauchen versorgte Ladehäfen an beiden Routenenden. Nach Forschungsende erzeugt ein versorgtes autonomes Labor sechs Produktion statt zwölf Wissen. Zeit vergeht nur durch Runden. Esc schliesst Dialoge.',el);
text('h2','Beraterrat',el);text('p','Bei der Forschungsauswahl und im Bereich Bauen und Ausbilden geben acht Fachberater unverbindliche Empfehlungen. Sie berücksichtigen verfügbare Optionen und erkennbare Bedürfnisse deines Reichs oder des Orts. Bisher seltener gehörte Fachrichtungen erhalten bei neuen Entscheidungen Vorrang. Derselbe Entscheidungsstand behält seinen Sprecher; erneutes Öffnen zählt nicht als neue Wortmeldung. Unter «Weitere Stimmen» findest du die anderen passenden Perspektiven. Die markierte Empfehlung führt keinen Auftrag aus. Die Redeverteilung bleibt in diesem Browser getrennt nach Konto, Installation und Partie gespeichert; ohne Browserspeicher funktioniert sie bis zum Neuladen.',el);
}

const difficulty=document.createElement('select');difficulty.setAttribute('aria-label','Schwierigkeit');for(const [id,name] of [['easy','Einsteiger'],['normal','Normal'],['hard','Herausforderung']]){const o=text('option',name,difficulty);o.value=id;}difficulty.value='normal';$('new').before(difficulty);
$('new').onclick=async()=>{if(busy||!EpochalonNations.ready()){message('Bitte zuerst eine Nation wählen.');return false;}busy=true;$('new').disabled=true;try{const g=await api('',{action:'new',difficulty:difficulty.value,nation:EpochalonNations.value()});await list();return await load(g.id)!==false;}catch(e){message(e);return false;}finally{busy=false;EpochalonNations.refresh();}};
const archiveButton=btn('Aktuelle Partie archivieren',()=>confirmGameAction('Diese Partie archivieren? Sie wird aus der aktiven Liste entfernt.',()=>trackedUICommand('archive',async()=>{const archivedGame=gameId;busy=true;try{await api('',{game:archivedGame,commandId:crypto.randomUUID(),version:state.version,action:'archive',params:{}});if(gameId!==archivedGame)return true;state=null;selected=null;world?.removeChildren().forEach(c=>c.destroy());await list();message('Partie archiviert.');return true;}catch(e){message(e);return false;}finally{busy=false;}}),{title:'Partie archivieren',accept:'Partie archivieren'}),$('games').parentElement);
const showArchiveButton=btn('Archiv anzeigen',async()=>{try{const games=await api('?archived=1');$('games').replaceChildren();for(const g of games)btn('Partie '+g.id+' wieder aktivieren',()=>trackedUICommand('restoreArchive',async()=>{try{await api('',{game:g.id,commandId:crypto.randomUUID(),version:Number(g.version),action:'restoreArchive',params:{}});await list();return await load(g.id)!==false;}catch(e){message(e);return false;}}),$('games'));if(!games.length)text('p','Keine archivierten Partien.',$('games'));}catch(e){message(e);}},$('games').parentElement);
const motionLabel=text('label','',document.querySelector('aside')),motionBox=document.createElement('input');motionBox.type='checkbox';motionBox.checked=reducedMotion;motionBox.onchange=()=>{reducedMotion=motionBox.checked;localStorage.setItem('epochalon-reduced-motion',reducedMotion?'1':'0');};motionLabel.append(motionBox,document.createTextNode(' Bewegung reduzieren'));
const focusTimer=setInterval(()=>{const canvas=$('map').querySelector('canvas');if(canvas){canvas.tabIndex=0;canvas.setAttribute('aria-label','Weltkarte. Einheit mit WASD oder Pfeiltasten bewegen. Q/E/Y/C für Diagonalen, auch Z statt Y. X stellt zurück, Escape pausiert bis nächste Runde. Freie Einheiten werden nacheinander aktiviert. Alternativ Ziffernblock. Enter für nächste Runde.');clearInterval(focusTimer);}},100);

function renderConferences(){if(!$('conferences')){const e=document.createElement('section');e.id='conferences';$('diplomacy').after(e);}const el=$('conferences');el.replaceChildren();text('h3','Konferenzabkommen',el);for(const p of state.conferences||[]){text('p',`Abkommen ${p.id} · Nationen ${p.members.map(x=>EpochalonNations.identity(x)).join(', ')} · ${p.status}`,el);if(p.status==='pending'&&!p.accepted.includes(0)){btn('Zustimmen',()=>send('answerConference',{conference:p.id,accept:true}),el);btn('Ablehnen',()=>send('answerConference',{conference:p.id,accept:false}),el);}if(['pending','active'].includes(p.status))btn('Abkommen verlassen',()=>send('leaveConference',{conference:p.id}),el);}const own=state.cities.filter(c=>c.owner===0&&c.buildings.includes('G12-B1'));if(own.length)btn('Abkommen vorschlagen',()=>{const target=$('dialogContent');target.replaceChildren();text('h2','Konferenzzentren wählen',target);text('p','Eigenes Zentrum und mindestens zwei bekannte fremde Orte mit Konferenzzentrum wählen. Jede Zivilisation entscheidet selbst.',target);const boxes=[];for(const c of state.cities){const label=text('label',c.name+' · Zivilisation '+(c.owner+1),target),box=document.createElement('input');box.type='checkbox';box.value=c.id;box.checked=c.id===own[0].id;label.prepend(box);boxes.push(box);}btn('Vorschlag senden',()=>submitModalCommand('offerConference',{cities:boxes.filter(b=>b.checked).map(b=>Number(b.value))}),target);$('dialog').showModal();},el);}
async function voteForecast(c){try{const result=await api(`?game=${gameId}&forecast=${c.id}`);if(result.version!==state.version){await load(gameId);throw Error('Spielstand geändert. Vergleich erneut öffnen.');}const el=$('dialogContent');el.replaceChildren();text('h2','Schwerpunkte vergleichen · '+c.name,el);text('p','Voraussichtliche nächste Abrechnung bei gleicher Bewirtschaftung, ohne Änderungen durch KI oder neue Ereignisse. Dauer: '+result.duration+' Runden.',el);for(const [focus,v] of Object.entries(result.variants)){text('h3',focus==='food'?'Nahrung +10 %':'Produktion +10 %',el);text('p',`Nahrungsbilanz ${v.foodNet} · Produktion ${v.production} · Wissen ${v.knowledgeProduction} · Geld ${v.moneyProduction}`,el);if(!c.vote?.remaining)btn('Diesen Schwerpunkt wählen',()=>submitModalCommand('vote',{city:c.id,focus},{expectedVersion:result.version,revalidate:()=>voteForecast(c)}),el);}$('dialog').showModal();}catch(e){message(e);}}
// Kept as an editable source; tools/victory-ui.cjs integrates this into interface.js.
let victoryNotice=null,victoryHelpRules=null;
const victoryLabels={domination:'Weltherrschaft',science:'Wissenschaftssieg',diplomacy:'Diplomatiesieg'};
function victoryDecision(parent){
 const v=state?.victory;if(!v?.result)return;const r=v.result;const emblem=document.createElement('img');emblem.src='assets/icon-victory.svg';emblem.alt='Siegzeichen';emblem.width=64;emblem.height=64;parent.append(emblem);
 text('h2',r.winner===state.civs[0].slot?'Du hast gewonnen!':'Eine Zivilisation hat gewonnen',parent);
 text('p',`${victoryLabels[r.type]} · ${globalThis.EpochalonNations?.identity(r.winner)||'Zivilisation '+(r.winner+1)} · Runde ${r.turn}`,parent);
 text('p','Das erste Siegergebnis bleibt gespeichert. Du kannst abschliessen oder freiwillig mit derselben Welt weiterspielen.',parent);
 btn('Freiwillig weiterspielen',()=>submitModalCommand('continueGame'),parent);
 btn('Partie abschliessen und archivieren',finishVictoriousGame,parent);
}
async function finishVictoriousGame(){
 if(!state||busy)return false;const id=gameId,version=state.version;
 return submitModalCommand('archive',{}, {execute:async()=>{
  busy=true;try{await api('',{game:id,commandId:crypto.randomUUID(),version,action:'archive',params:{}});if(gameId!==id)return true;state=null;gameId=null;selected=null;world?.removeChildren().forEach(c=>c.destroy());$('victory')?.remove();await list();message('Partie mit gespeichertem Ergebnis archiviert. Du kannst sie im Archiv wieder öffnen.');return true;}catch(e){if(gameId===id)message(e);return false;}finally{busy=false;}
 }});
}
function renderVictory(){
 if(!state?.victory)return;const v=state.victory,slot=state.civs[0].slot;
 if(!$('victory')){const panel=document.createElement('section');panel.id='victory';$('research').before(panel);}const el=$('victory');el.replaceChildren();text('h3','Siegwege',el);$('turn').disabled=v.paused;
 text('p','Alle drei Siegwege sind aktiv. Einer davon genügt zum Sieg; danach kannst du freiwillig weiterspielen.',el);
 if(v.result){if(v.paused)victoryDecision(el);else text('p',`Ergebnis: ${victoryLabels[v.result.type]}, ${globalThis.EpochalonNations?.identity(v.result.winner)||'Zivilisation '+(v.result.winner+1)}, Runde ${v.result.turn}. Freiwillige Fortsetzung.`,el);}
 if(v.enabled.includes('domination'))text('p','Weltherrschaft: Keine andere Zivilisation besitzt noch Orte oder Siedler. Prüfung beim Rundenabschluss.',el);
 if(v.enabled.includes('science')){
  text('h4','Forschungsstation im All',el);text('p',`Entdeckungen ${v.researchDone}/${v.researchTotal} · anschliessend ${v.stages.length} Projektstufen mit zusammen ${v.stages.reduce((sum,stage)=>sum+stage.cost,0)} Produktion.`,el);
  const p=v.project;if(p){const img=document.createElement('img');img.src='assets/space-station.svg';img.alt='Illustration der Forschungsstation im All mit Solarmodulen';img.width=240;img.height=240;el.append(img);
   if(p.stage===v.stages.length)text('p','Die bemannte Forschungsstation im All ist in Betrieb.',el);
   else {const stage=v.stages[p.stage];text('p',`Stufe ${p.stage+1}/${v.stages.length}: ${stage.name} · ${p.progress}/${stage.cost} Produktion · ${p.active?'in Arbeit':'pausiert'}`,el);const progress=document.createElement('progress');progress.max=stage.cost;progress.value=p.progress;progress.setAttribute('aria-label',stage.name);el.append(progress);if(p.reason)text('p',p.reason,el);if(p.active&&!v.paused)btn('Raumstationsprojekt pausieren',()=>send('pauseSpaceProject'),el);}
  }
  if(!v.paused&&!p?.active&&(p?.stage??0)<v.stages.length){let eligible=false;for(const city of v.cities)if(!city.block&&!city.busy){eligible=true;btn((p?'Projekt fortsetzen in ':'Projekt starten in ')+city.name,()=>{const moving=p&&p.city!==city.id;const explanation='Die gesamte örtliche Produktion fliesst in die Raumstation. Normale Bauaufträge sind währenddessen gesperrt.'+(moving?' Beim Ortswechsel geht der Fortschritt der laufenden Stufe verloren; vollendete Stufen bleiben erhalten.':'');return confirmGameAction(explanation,()=>send('startSpaceProject',{city:city.id}),{title:'Raumstationsprojekt · '+city.name,accept:'Projekt starten',danger:!!moving});},el);}if(!eligible)text('small',v.researchDone<v.researchTotal?'Zuerst alle Entdeckungen abschliessen.':'Ein freier eigener Ort mit tatsächlich versorgtem autonomem Labor ist erforderlich.',el);}
 }
 if(v.enabled.includes('diplomacy')){
  text('h4','Dauerhafte Weltgemeinschaft',el);text('small','Konferenzzentrum, zehn Runden aktive Botschaft mit jedem verbliebenen Partner und ausdrückliche Einstimmigkeit. Kein vorübergehendes Friedensabkommen.',el);
  for(const [other,rounds] of Object.entries(v.trust))text('p',`Botschaft mit ${globalThis.EpochalonNations?.identity(Number(other))||'Zivilisation '+(Number(other)+1)}: ${rounds}/10 Runden`,el);
  const p=v.proposal;if(p){text('p',`Antrag von ${globalThis.EpochalonNations?.identity(p.leader)||'Zivilisation '+(p.leader+1)} · ${({pending:'offen',ratified:'einstimmig angenommen',rejected:'abgelehnt',expired:'abgelaufen',cancelled:'abgebrochen'})[p.status]} · Frist Runde ${p.expires}`,el);
   for(const member of p.members)text('small',`${globalThis.EpochalonNations?.identity(member)||'Zivilisation '+(member+1)}: ${Object.hasOwn(p.ballots,member)?p.ballots[member]?'Ja':'Nein':'noch offen'} `,el);
   if(!v.paused&&p.status==='pending'&&p.members.includes(slot)&&!Object.hasOwn(p.ballots,slot)){btn('Weltgemeinschaft zustimmen',()=>confirmGameAction(`Zivilisation ${p.leader+1} als dauerhafte Führung anerkennen? Bei Einstimmigkeit erhält sie den Diplomatiesieg beim Rundenabschluss. Mitglieder können einander danach auch beim Weiterspielen nicht angreifen.`,()=>send('answerWorldCommunity',{proposal:p.id,accept:true}),{title:'Weltgemeinschaft zustimmen',accept:'Dauerhaft zustimmen',danger:true}),el);btn('Antrag ablehnen',()=>send('answerWorldCommunity',{proposal:p.id,accept:false}),el);}
  }
  if(v.community)text('p',`Dauerhafte Weltgemeinschaft unter ${globalThis.EpochalonNations?.identity(v.community.leader)||'Zivilisation '+(v.community.leader+1)}: gegenseitige Angriffe bleiben ausgesetzt.`,el);
  if(!v.paused){if(v.proposalBlock)text('small',v.proposalBlock,el);else btn('Weltgemeinschaft unter meiner Führung beantragen',()=>confirmGameAction('Alle verbliebenen Zivilisationen um ausdrückliche Zustimmung bitten? Nur Einstimmigkeit führt zum Diplomatiesieg. Nach Ablehnung, Ablauf oder Abbruch gilt eine Wartezeit von 20 Runden.',()=>send('proposeWorldCommunity'),{title:'Weltgemeinschaft beantragen',accept:'Antrag stellen'}),el);}
 }
 if(v.paused&&state.phase==='orders'){const key=[gameId,v.result.winner,v.result.type,v.result.turn].join(':');if(victoryNotice!==key){victoryNotice=key;if($('dialog').open)$('dialog').close();$('dialogContent').replaceChildren();victoryDecision($('dialogContent'));$('dialog').showModal();}}
}
function victoryHelp(el){
 text('h2','Siege und freiwillige Fortsetzung',el);for(const [i,stage] of (state?.victory?.stages||victoryHelpRules?.stages||[]).entries())text('p',`Projektstufe ${i+1}: ${stage.name} · ${stage.cost} Produktion`,el);text('p','Weltherrschaft, Wissenschaftssieg und Diplomatiesieg sind in jeder Partie aktiv. Sobald eine dieser Bedingungen erfüllt ist, gewinnt die betreffende Zivilisation. Danach ist freiwilliges Weiterspielen möglich. Weltherrschaft verlangt einen eigenen Ort und keine Orte oder Siedler anderer Zivilisationen. Transportierte Siedler zählen ebenfalls. Militärische Reste ohne Ort oder Siedler verhindern diesen Sieg nicht. Wissenschaft verlangt alle Entdeckungen und eine bemannte Forschungsstation im All mit den unten aufgeführten Produktionsstufen. Ein freier eigener Ort mit tatsächlich versorgtem autonomem Labor investiert seine gesamte örtliche Produktion; normale Bauaufträge laufen nicht gleichzeitig. Forschung allein genügt nicht. Bei Stromausfall pausiert das Projekt. Pausieren erhält den Fortschritt; ein Ortswechsel verwirft den Fortschritt der laufenden Stufe, bereits vollendete Stufen bleiben erhalten.',el);
 text('p','Für den Diplomatiesieg braucht der Antragsteller G12, ein eigenes Konferenzzentrum und zehn aufeinanderfolgende Runden aktive Botschaften mit allen verbliebenen Zivilisationen. Jede muss ausdrücklich Ja stimmen. Ein Nein, das Ende einer nötigen Botschaft, ein geänderter Teilnehmerkreis oder Fristablauf verhindern die Annahme. Abstimmungen dauern zehn Runden; ein gescheiterter Antrag hat 20 Runden Wartezeit. Die angenommene Weltgemeinschaft verhindert dauerhaft Angriffe zwischen ihren Mitgliedern. Computergegner stimmen nur einmal je Antrag nach ihren eigenen Bedingungen und dem Schwierigkeitsprofil ab. Siege werden am vollständigen Rundenabschluss geprüft, in der Reihenfolge Weltherrschaft, Wissenschaft, Diplomatie; bei gleichzeitigem Wissenschaftsabschluss entscheidet die Zivilisationsreihenfolge. Nach einem Ergebnis wählst du Abschliessen oder freiwilliges Weiterspielen. Das erste Siegergebnis wird nicht überschrieben. Im Archiv bleiben Partie und Ergebnis erhalten.',el);
}

function setSnapshotZoom(value){
 if(!state||!app?.screen)return;const next=Number(value);if(![.25,1,2].includes(next))return;const x=app.screen.width/2,y=app.screen.height/2;origin={x:x-(x-origin.x)*next/zoom,y:y-(y-origin.y)*next/zoom};zoom=next;cameraChanged();
}
async function saveMapSnapshot(){
 if(!state||!app?.renderer)return;try{await new Promise(resolve=>requestAnimationFrame(resolve));const canvas=app.renderer.extract.canvas({target:app.stage});canvas.toBlob(blob=>{if(!blob){message('Ansicht konnte nicht gespeichert werden.');return;}const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=`epochalon-partie-${gameId??'grafiktest'}-runde-${state.turn}-${Math.round(zoom*128)}px.png`;link.click();setTimeout(()=>URL.revokeObjectURL(url),10000);});}catch(e){message('Ansicht konnte nicht gespeichert werden: '+e.message);}
}
const snapshotControls=document.createElement('section');snapshotControls.id='snapshotControls';text('h3','Kartenaufnahme',snapshotControls);const snapshotZoom=document.createElement('select');snapshotZoom.setAttribute('aria-label','Zoomstufe für Kartenaufnahme');for(const [value,name] of [['','Zoomstufe wählen'],['0.25','32 Pixel je Feld'],['1','128 Pixel je Feld'],['2','256 Pixel je Feld']]){const option=text('option',name,snapshotZoom);option.value=value;}snapshotZoom.onchange=()=>{setSnapshotZoom(snapshotZoom.value);snapshotZoom.value='';};snapshotControls.append(snapshotZoom);const snapshotButton=btn('Ansicht als PNG speichern',saveMapSnapshot,snapshotControls);snapshotButton.title='Speichert die aktuell sichtbare Karte als Bild auf deinem Gerät.';document.querySelector('aside').append(snapshotControls);

// Normale Bewegung einer Schiffspassagiereinheit als Ein- und Ausschiffen verstehen.
globalThis.EpochalonAutoLanding=(()=>{
 let dragCanvas=null,oldCursor='',dragAsset=null,ghost=null;
 function shipPassenger(s,u,from=u){if(!u||u.owner!==0||!from?.aboard)return false;const carrier=s.units.find(c=>c.id===from.aboard&&c.owner===u.owner);return (carrier?.definition?.op||s.rules?.[carrier?.type]?.op)==='ship';}
 function land(s,x,y){if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||x>=s.w||y<0||y>=s.h)return false;const t=s.tiles?.[y*s.w+x];return !!t&&!['water','shallow','ice','unknown'].includes(t.ground)&&!(t.improvements||[]).some(id=>id==='B9-I1'||s.rules?.[id]?.op==='shipCanal');}
 function projected(s,u){return s.phase==='ai'?globalThis.EpochalonPlannedUnit?.(u.id)?.position||u:u;}
 function pier(s,p){return s.tiles?.[p.y*s.w+p.x]?.improvements?.includes('V3-I1')||(s.cities||[]).some(c=>c.owner===0&&c.x===p.x&&c.y===p.y&&(c.buildings||[]).some(id=>(s.rules?.[id]?.op==='harbour')||['V3-B2','V5-B2'].includes(id)));}
 function ships(s,u,from,x,y){if(!u||u.owner!==0||from?.aboard||u.transit||u.group||u.diplomacyOffer||['ship','train','airScout'].includes(u.definition?.op||s.rules?.[u.type]?.op))return [];return s.units.filter(c=>{const r=c.definition||s.rules?.[c.type];if(c.owner!==0||r?.op!=='ship'||!r.capacity)return false;const p=projected(s,c);if(p.x!==x||p.y!==y)return false;if(['V3-Z1','V4-Z1'].includes(c.type)&&!pier(s,from))return false;return s.units.filter(v=>v.owner===0&&projected(s,v).aboard===c.id).length<r.capacity;}).sort((a,b)=>a.id-b.id);}
 function change(action,params,s,from=null){if(action!=='move')return {action,params};const u=s?.units.find(u=>u.id===params.unit&&u.owner===0);from=from||u;if(!u||!from||!Number.isInteger(params.dx)||!Number.isInteger(params.dy)||Math.abs(params.dx)>1||Math.abs(params.dy)>1)return {action,params};const x=EpochalonCamera.x(from.x+params.dx,s.w,s.wrapX),y=from.y+params.dy;if(shipPassenger(s,u,from)&&(params.dx||params.dy)&&land(s,x,y))return {action:'disembark',params:{unit:u.id,x,y}};const boats=ships(s,u,from,x,y);if(boats.length===1)return {action:'embark',params:{unit:u.id,ship:boats[0].id}};if(boats.length>1)return {action:'chooseEmbark',params:{unit:u.id,x,y,ships:boats.map(b=>b.id)}};return {action,params};}
 function position(u){return state.phase==='ai'?globalThis.EpochalonPlannedUnit?.(u.id)?.position||u:u;}
 function stepTo(u,x,y){if(!u||!['orders','ai'].includes(state.phase)||state.victory?.paused)return null;const from=position(u),params={unit:u.id,dx:EpochalonCamera.deltaX(from.x,x,state.w,state.wrapX),dy:y-from.y};return ['disembark','embark','chooseEmbark'].includes(change('move',params,state,from).action)?params:null;}
 function mapTarget(x,y){const u=state?.units.find(u=>u.id===selected?.unit&&u.owner===0),params=stepTo(u,x,y);if(!params)return false;void send('move',params);return true;}
 function cancelDrag(){if(dragCanvas?.style)dragCanvas.style.cursor=oldCursor;dragCanvas=null;dragAsset=null;ghost?.remove();ghost=null;}
 function beginDrag(x,y){cancelDrag();const u=state?.units.find(u=>u.owner===0&&u.id===selected?.unit);if(!u||busy||!['orders','ai'].includes(state.phase)||state.victory?.paused||u.x!==x||u.y!==y)return null;const from=position(u),nearby=state.units.some(c=>c.owner===0&&(c.definition?.op||state.rules?.[c.type]?.op)==='ship'&&Math.abs(EpochalonCamera.deltaX(from.x,projected(state,c).x,state.w,state.wrapX))<=1&&Math.abs(from.y-projected(state,c).y)<=1&&ships(state,u,from,projected(state,c).x,projected(state,c).y).length);if(!shipPassenger(state,u)&&!nearby)return null;dragAsset=u.definition?.asset||'worker';if(app?.canvas?.style){dragCanvas=app.canvas;oldCursor=dragCanvas.style.cursor;dragCanvas.style.cursor='grabbing';}return {unit:u.id,aboard:u.aboard,game:gameId,version:state.version};}
 function dragTo(x,y){if(!dragAsset)return;if(!ghost){ghost=document.createElement('img');ghost.id='unitLandingGhost';ghost.className='unit-landing-ghost';ghost.src='assets/'+dragAsset+'.png';ghost.alt='';ghost.draggable=false;ghost.setAttribute('aria-hidden','true');document.body.append(ghost);}ghost.style.left=(x-36)+'px';ghost.style.top=(y-48)+'px';}
 function drop(token,x,y){cancelDrag();if(!token||token.game!==gameId||token.version!==state?.version||token.unit!==selected?.unit||state.units.find(u=>u.id===token.unit)?.aboard!==token.aboard){message('Die Einheit hat sich geändert. Bewegung bitte erneut starten.');return false;}if(!mapTarget(x,y)){message(token.aboard?'Zum Ausschiffen ein benachbartes Landfeld wählen.':'Zum Einschiffen ein erreichbares eigenes Transportschiff wählen.');return false;}return true;}
 function choose(params){if(document.querySelector('dialog[open]'))return false;const game=gameId,version=state.version,u=state.units.find(u=>u.owner===0&&u.id===params.unit),from=u&&{...position(u)};if(!u)return false;const el=$('dialogContent');el.replaceChildren();text('h2','Transportschiff wählen',el);text('p','Mehrere Schiffe haben Platz. Wähle, auf welches die Einheit einschiffen soll.',el);for(const id of params.ships){const ship=state.units.find(s=>s.id===id);if(!ship)continue;btn((ship.definition?.name||ship.type)+' #'+id,()=>{const current=state?.units.find(u=>u.owner===0&&u.id===params.unit);if(gameId!==game||state?.version!==version||selected?.unit!==params.unit||!current||JSON.stringify(position(current))!==JSON.stringify(from)||!ships(state,current,position(current),params.x,params.y).some(s=>s.id===id)){message('Schiffsauswahl geändert. Bewegung erneut wählen.');return false;}return submitModalCommand('embark',{unit:params.unit,ship:id});},el);}btn('Abbrechen',()=>$('dialog').close(),el);$('dialog').showModal();return {choosing:true};}
 return {change,shipPassenger,mapTarget,beginDrag,drop,cancelDrag,dragTo,stepTo,choose};
})();

// Karten-Kontextmenü verwendet die bestehende Wegvorschau und Befehlsverarbeitung.
// Die Zielwahl erteilt den Wegauftrag direkt, ohne zusätzliches Vorschaufenster.
globalThis.EpochalonCombat={attack(id,x,y,snapshot){
 const u=state?.units.find(u=>u.owner===0&&u.id===id),target=u?.attackTargets?.find(t=>t.x===x&&t.y===y);
 if(snapshot.game!==gameId||snapshot.version!==state?.version||selected?.unit!==id||busy||modalSaving()||state?.phase!=='orders'||state?.victory?.paused||document.querySelector('dialog[open]')||!target?.canAttack){message(target?.reason||'Angriffsauswahl geändert. Ziel bitte erneut wählen.');return false;}
 return send('move',{unit:id,dx:EpochalonCamera.deltaX(u.x,x,state.w,state.wrapX),dy:y-u.y});
}};
globalThis.EpochalonMapContext=(()=>{
 let menu=null,intent=null;
 function close(focus=false){menu?.remove();menu=null;intent=null;if(focus&&!document.querySelector('dialog[open]'))app?.canvas?.focus({preventScroll:true});}
 function unit(){return state?.units.find(u=>u.owner===0&&u.id===selected?.unit);}
 function reason(u,x,y){if(!u)return 'Zuerst eine eigene Einheit auswählen.';if(busy||modalSaving()||$('researchButton')?.disabled)return 'Laufenden Befehl abwarten.';if(!['orders','ai'].includes(state.phase)||state.victory?.paused)return 'Zurzeit sind keine Wegaufträge möglich.';if(u.transit)return 'Die Fährüberfahrt zuerst abschliessen.';if(u.aboard&&!globalThis.EpochalonAutoLanding?.stepTo(u,x,y))return 'Auf ein benachbartes Landfeld klicken, um aussteigen zu können.';if(u.diplomacyOffer)return 'Das offene Gesandtenangebot zuerst abschliessen.';if(u.definition?.op==='airScout')return 'Für diese Einheit die Aufklärungsaktionen verwenden.';if(!state.tiles?.[y*state.w+x]||state.tiles[y*state.w+x].ground==='unknown')return 'Das Zielfeld zuerst erkunden.';if(u.x===x&&u.y===y)return 'Die Einheit steht bereits auf diesem Feld.';return '';}
 function valid(){return !!intent&&intent.game===gameId&&intent.version===state?.version&&intent.unit===selected?.unit&&unit()&&!document.querySelector('dialog[open]')&&!globalThis.EpochalonPierTarget?.active();}
 function open(x,y,clientX,clientY){close();if(!state||document.querySelector('dialog[open]')||globalThis.EpochalonPierTarget?.active())return false;x=EpochalonCamera.x(x,state.w,state.wrapX);if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||x>=state.w||y<0||y>=state.h)return false;
  const u=unit(),city=state.cities.find(c=>c.x===x&&c.y===y),blocked=reason(u,x,y);intent={game:gameId,version:state.version,unit:u?.id,x,y};menu=text('div','',document.body);menu.id='mapContextMenu';menu.setAttribute('role','menu');menu.setAttribute('aria-label','Kartenaktionen');menu.tabIndex=-1;
  const snapshot=intent;text('p',EpochalonPlaces.label({x,y}),menu).className='map-context-title';const go=btn('Hierhin ziehen'+(city?' · '+city.name:''),async()=>{if(intent!==snapshot)return false;if(!valid()||reason(unit(),x,y)){close(true);message('Wegauswahl geändert. Ziel bitte erneut per Rechtsklick wählen.');return false;}const step=globalThis.EpochalonAutoLanding?.stepTo(unit(),x,y),params=step||{unit:intent.unit,x,y};close(true);return send(step?'move':'route',params);},menu);go.type='button';go.setAttribute('role','menuitem');go.disabled=!!blocked;
  text('small',blocked||(globalThis.EpochalonAutoLanding?.stepTo(u,x,y)?'Ein- oder Ausschiffen: am Steg 1 B, sonst Restbewegung.':state.phase==='ai'?'Weg für die nächste Runde vormerken. Nach Rundenabschluss direkt ausführen.':'«Hierhin ziehen» erteilt den Wegauftrag direkt.'),menu);
  const foreign=city?.owner!==undefined&&city.owner!==0||state.units.some(enemy=>enemy.owner!==0&&enemy.x===x&&enemy.y===y),target=u?.attackTargets?.find(t=>t.x===x&&t.y===y);
  if(foreign){const attackReason=blocked||(!(u?.definition?.attack>0)?'Zivile Einheiten können nicht angreifen.':!target?'Zum Angreifen ein benachbartes, sichtbares Feld erreichen.':target.reason),attack=btn((target?.label||(city?'Stadt angreifen':'Einheit angreifen'))+' · '+(city?.name||EpochalonPlaces.label({x,y})),()=>{if(intent!==snapshot||!valid())return false;const current=unit()?.attackTargets?.find(t=>t.x===x&&t.y===y);if(!current?.canAttack)return false;close(true);return EpochalonCombat.attack(snapshot.unit,x,y,snapshot);},menu);attack.type='button';attack.setAttribute('role','menuitem');attack.disabled=!!attackReason||!target?.canAttack;if(attackReason)text('small',attackReason,menu);else text('small','Ein Angriff kann die eigene Einheit kosten. Nach dem letzten besiegten Verteidiger wird die Stadt übernommen.',menu);}
  menu.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();close(true);}else if(['ArrowUp','ArrowDown','Home','End'].includes(e.key)){e.preventDefault();const choices=[...menu.querySelectorAll('button')].filter(b=>!b.disabled),index=choices.indexOf(document.activeElement);choices[e.key==='Home'?0:e.key==='End'?choices.length-1:(index+(e.key==='ArrowUp'?-1:1)+choices.length)%choices.length]?.focus();}else if(e.key==='Tab')close(true);};
  const size=menu.getBoundingClientRect?.()||{width:270,height:160},width=globalThis.innerWidth||1024,height=globalThis.innerHeight||768;menu.style.left=Math.max(8,Math.min(Number(clientX)||8,width-size.width-8))+'px';menu.style.top=Math.max(8,Math.min(Number(clientY)||8,height-size.height-8))+'px';(go.disabled?menu:go).focus();return true;
 }
 function refresh(){if(menu&&(!valid()||busy))close();}
 document.addEventListener('pointerdown',e=>{if(menu&&!menu.contains(e.target)){close();if(e.button===0&&e.target===app?.canvas){e.preventDefault?.();e.stopPropagation?.();}}},{capture:true});document.addEventListener('wheel',()=>close(),{capture:true,passive:true});globalThis.addEventListener?.('resize',()=>close());
 return {open,close,refresh,escape(){if(!menu)return false;close(true);return true;}};
})();

// Bauplatzwahl für Bootsstege: ausschliesslich vom Server angebotene Ziele.
globalThis.EpochalonPierTarget=(()=>{
 let mode=null,lastPlacement=null,hint=null;
 function targets(u){const s=state,seen=new Set();return (u?.actions||[]).filter(a=>{if(a.id!=='V3-I1'||!Number.isInteger(a.x)||!Number.isInteger(a.y)||a.x<0||a.x>=s.w||a.y<0||a.y>=s.h)return false;const key=a.x+','+a.y;if(seen.has(key))return false;seen.add(key);return true;}).map(a=>({x:a.x,y:a.y})).sort((a,b)=>a.y-b.y||a.x-b.x);}
 function valid(){const u=state?.units.find(u=>u.owner===0&&u.id===mode?.unit);return !!mode&&mode.game===gameId&&mode.version===state?.version&&selected?.unit===mode.unit&&!busy&&['orders','ai'].includes(state.phase)&&!state.victory?.paused&&u?.x===mode.x&&u?.y===mode.y&&JSON.stringify(targets(u))===mode.key;}
 function clear(){mode=null;hint?.remove();hint=null;}
 function cancel(){if(!mode)return false;clear();render();app?.canvas?.focus({preventScroll:true});return true;}
 function start(id){if(!state||busy||selected?.unit!==id||$('dialog').open||$('researchButton')?.disabled||modalSaving()||!['orders','ai'].includes(state.phase)||state.victory?.paused)return false;const u=state.units.find(u=>u.id===id&&u.owner===0),possible=targets(u);if(!u||!possible.length)return false;
  clear();mode={game:gameId,version:state.version,unit:id,x:u.x,y:u.y,targets:possible,key:JSON.stringify(possible)};lastPlacement=null;$('panelDialog')?.close();if($('dialog').open){clear();return false;}
  hint=document.createElement('section');hint.id='pierTargetHint';hint.setAttribute('role','status');text('strong','Bootssteg · Bauplatz wählen',hint);text('p','Markiertes Küstenfeld anklicken oder Ziffer 1–'+possible.length+' wählen. Esc bricht ab.',hint);text('small',possible.map((t,i)=>(i+1)+': '+EpochalonPlaces.label(t)).join(' · '),hint);const button=btn('Abbrechen · Esc',cancel,hint);button.type='button';
  if(!globalThis.EpochalonCenterActiveUnit?.())render();hint?.scrollIntoView?.({block:'nearest'});app?.canvas?.focus({preventScroll:true});return true;
 }
 function refresh(){if(mode&&!valid()){clear();message('Die Bauplatzauswahl wurde beendet, weil sich Einheit oder Spielstand geändert hat.');}else if(mode&&hint&&hint.parentElement!==$('selection').parentElement)$('selection').before(hint);}
 function pick(x,y){if(!mode)return !!lastPlacement&&lastPlacement.game===gameId&&lastPlacement.x===x&&lastPlacement.y===y&&Date.now()-lastPlacement.at<700;
  if(!valid()){clear();message('Bauplatzauswahl veraltet. Bootssteg bitte erneut wählen.');render();return true;}const target=mode.targets.find(t=>t.x===x&&t.y===y);if(!target){message('Wähle ein markiertes Küstenfeld oder beende die Bauplatzauswahl mit Esc.');return true;}
  const unit=mode.unit;lastPlacement={game:gameId,x,y,at:Date.now()};clear();render();void send('work',{unit,job:'V3-I1',x,y});return true;
 }
 function handleKey(e){if(!mode)return false;if(e.key==='Home'&&!e.code?.startsWith('Numpad'))return false;if(e.key==='Escape'){e.preventDefault();cancel();return true;}
  const number=/^[1-9]$/.test(e.key)?Number(e.key):/^Numpad[1-9]$/.test(e.code||'')?Number(e.code.slice(-1)):null;if(number&&mode.targets[number-1]){e.preventDefault();const target=mode.targets[number-1];pick(target.x,target.y);return true;}
  if(['Enter','Backspace','Delete',' '].includes(e.key)||e.key?.startsWith('Arrow')||/^[a-z0-9]$/i.test(e.key)||e.code?.startsWith('Numpad'))e.preventDefault();return true;
 }
 function draw(){if(!mode||!valid()||!app||!world)return 0;let count=0;for(const t of EpochalonCamera.copies(mode.targets.map((t,index)=>({...t,index})),drawnBounds,state.w,state.wrapX)){if(!EpochalonCamera.contains(drawnBounds,t.x,t.y))continue;const x=t.x*128,y=t.y*128,mark=new PIXI.Graphics().roundRect(x+6,y+6,116,116,14).fill({color:0x48d7bc,alpha:.24}).stroke({color:0xffe4a4,alpha:1,width:4}).circle(x+24,y+24,18).fill({color:0xffe4a4,alpha:.98});world.addChild(mark);const label=new PIXI.Text({text:String(t.index+1),style:{fontSize:26,fontWeight:'bold',fill:0x153c3c,fontFamily:'system-ui'}});label.anchor.set(.5);label.position.set(x+24,y+24);world.addChild(label);count++;}return count;}
 return {start,pick,cancel,refresh,draw,handleKey,active:()=>!!mode};
})();

// Illustrierte Ortsansicht aus bestehenden lokalen Motiven und echtem Baubestand.
globalThis.EpochalonCityScene=(()=>{
 let dialog=null,view=null,observer=null;
 const ports=new Set(['harbour','containerTerminal','charger','lighthouse','shipProductionPercent','navalRecovery']);
 function spiral(count){const out=[{x:0,y:0}];let x=0,y=0,length=1;while(out.length<count){for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){for(let n=0;n<length&&out.length<count;n++){x+=dx;y+=dy;out.push({x,y});}if(dy)length++;}}return out;}
 function model(s,c){const aliases={workshop:'H1-B1',housing:'B1-B1'},entries=(c.buildings||[]).map(id=>({key:id,id:aliases[id]||id,rule:s.rules?.[aliases[id]||id],name:s.rules?.[aliases[id]||id]?.name||id}));
  for(const slot of c.hostedEmbassies||[])entries.push({key:'embassy-'+slot,id:'G7-B2',rule:s.rules?.['G7-B2'],name:'Botschaft · Zivilisation '+(slot+1)});
  let water=false;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const x=EpochalonCamera.x(c.x+dx,s.w,s.wrapX),y=c.y+dy,t=x>=0&&x<s.w&&y>=0&&y<s.h?s.tiles?.[y*s.w+x]:null;if(t&&(['water','shallow'].includes(t.ground)||t.river))water=true;}
  const waterfront=water?entries.filter(e=>ports.has(e.rule?.op)):[],inland=entries.filter(e=>!waterfront.includes(e)),homes=Math.min(72,Math.max(4,Math.ceil((c.population||1)*2))),plots=spiral(inland.length+homes+8),minX=Math.min(-3,...plots.map(p=>p.x)),maxX=Math.max(3,...plots.map(p=>p.x)),minY=Math.min(-2,...plots.map(p=>p.y)),maxY=Math.max(2,...plots.map(p=>p.y));
  const width=(maxX-minX+2)*180,height=(maxY-minY+2)*160+(water?220:0),landHeight=height-(water?220:0),position=p=>({x:(p.x-minX+1)*180,y:(p.y-minY+1)*160});
  const buildings=inland.map((e,index)=>({...e,...position(plots[index+1])}));for(const [index,e] of waterfront.entries())buildings.push({...e,waterfront:true,x:width*(index+1)/(waterfront.length+1),y:landHeight+18});
  return {width,height,landHeight,water,buildings,homes:plots.slice(inland.length+8).map((p,index)=>({...position(p),index})),parks:plots.slice(inland.length+1,inland.length+8).map(position),plaza:position(plots[0]),minX,maxX,minY,maxY};
 }
 function ensure(){if(dialog)return;dialog=document.createElement('dialog');dialog.id='citySceneDialog';dialog.className='city-scene-dialog';dialog.setAttribute('aria-label','Vollformatige Stadtansicht');document.body.append(dialog);dialog.addEventListener('close',()=>{view=null;observer?.disconnect();observer=null;$('openCityScene')?.focus();});}
 function setZoom(value,fit=false){if(!view)return;const viewport=$('citySceneViewport'),stage=$('citySceneStage'),world=$('citySceneWorld'),w=viewport.clientWidth||1000,h=viewport.clientHeight||620,old=view.scale||1;
  const cx=((viewport.scrollLeft||0)+w/2-(stage.offsetLeft||0))/old,cy=((viewport.scrollTop||0)+h/2-(stage.offsetTop||0))/old;view.scale=Math.max(fit?.01:.12,Math.min(2,value));view.fitted=fit;
  stage.style.width=view.model.width*view.scale+'px';stage.style.height=view.model.height*view.scale+'px';world.style.transform='scale('+view.scale+')';$('citySceneZoom').textContent=Math.round(view.scale*100)+' %';
  viewport.scrollLeft=fit?0:Math.max(0,(stage.offsetLeft||0)+cx*view.scale-w/2);viewport.scrollTop=fit?0:Math.max(0,(stage.offsetTop||0)+cy*view.scale-h/2);
 }
 function fit(){if(!view)return;const vp=$('citySceneViewport');setZoom(Math.min(1,((vp.clientWidth||1000)-32)/view.model.width,((vp.clientHeight||620)-32)/view.model.height),true);}
 function select(key){if(!view)return;if(view.game!==gameId){dialog.close();return;}view.selected=key;const entry=view.model.buildings.find(e=>e.key===key),info=$('citySceneInfo');info.replaceChildren();for(const b of $('citySceneWorld').querySelectorAll('button')){const selected=b.dataset.building===key;b.setAttribute('aria-pressed',String(selected));b.classList.toggle('is-selected',selected);}
  if(!entry){text('h2','Deine Stadt',info);text('p','Klicke auf ein gebautes Gebäude, um seinen Nutzen zu sehen.',info);return;}
  text('h2',entry.name,info);text('p',entry.id,info).className='city-scene-id';const c=state?.cities.find(c=>c.owner===0&&c.id===view.city);if(c?.power?.outages?.includes(entry.id))text('p','Ohne Strom · die stromabhängige Wirkung pausiert.',info).className='city-warning';
  if(entry.rule){const list=text('ul','',info);for(const line of helpRuleBenefits(entry.rule))text('li',line,list);if(entry.rule.powerDemand)text('p','Energiebedarf: '+entry.rule.powerDemand,info);if(entry.rule.upkeep)text('p','Unterhalt: '+entry.rule.upkeep+' Geld/Runde',info);if(entry.rule.condition)text('p',entry.rule.condition,info);}else text('p','Für diesen bestehenden Bau liegen keine weiteren Detaildaten vor.',info);
 }
 function draw(c,initial=false){const before=view,scroll=initial?null:{x:$('citySceneViewport').scrollLeft,y:$('citySceneViewport').scrollTop},oldFocus=initial?null:document.activeElement?.id;observer?.disconnect();dialog.replaceChildren();view={...before,version:state.version,model:model(state,c)};const root=text('section','',dialog);root.id='cityScene';
  const toolbar=text('div','',root);toolbar.className='city-scene-toolbar';const title=text('div','',toolbar);text('p','STADTANSICHT',title).className='city-eyebrow';text('h1',c.name,title);text('p',`${state.eras?.[c.era]||'Frühzeit'} · ${c.population} Bevölkerung · ${view.model.buildings.length} gebaute Gebäude`,title);
  const controls=text('div','',toolbar);controls.className='city-scene-controls';const back=btn('Zur Ortsübersicht',()=>dialog.close(),controls);back.id='citySceneBack';back.type='button';
  const minus=btn('−',()=>setZoom(view.scale/1.25),controls);minus.id='citySceneMinus';minus.setAttribute('aria-label','Stadtansicht verkleinern');text('span','',controls).id='citySceneZoom';const plus=btn('+',()=>setZoom(view.scale*1.25),controls);plus.id='cityScenePlus';plus.setAttribute('aria-label','Stadtansicht vergrössern');btn('Ganze Stadt',fit,controls).id='citySceneFit';
  const label=text('label','',controls),names=document.createElement('input');names.type='checkbox';names.id='citySceneNames';names.checked=view.names!==false;label.append(names,document.createTextNode(' Gebäudenamen'));names.onchange=()=>{view.names=names.checked;$('citySceneWorld').classList.toggle('show-names',view.names);};
  const layout=text('div','',root);layout.className='city-scene-layout';const viewport=text('div','',layout);viewport.id='citySceneViewport';viewport.className='city-scene-viewport';viewport.tabIndex=0;viewport.setAttribute('aria-label','Stadtillustration. Ziehen oder scrollen verschiebt, die Zoomknöpfe vergrössern und verkleinern.');const stage=text('div','',viewport);stage.id='citySceneStage';const world=text('div','',stage);world.id='citySceneWorld';world.className='city-scene-world'+(view.names!==false?' show-names':'');world.style.width=view.model.width+'px';world.style.height=view.model.height+'px';
  if(view.model.water){const water=text('div','',world);water.className='city-scene-water';water.style.height='220px';water.setAttribute('aria-hidden','true');}
  const roads=document.createElementNS('http://www.w3.org/2000/svg','svg');roads.setAttribute('width',view.model.width);roads.setAttribute('height',view.model.height);roads.setAttribute('aria-hidden','true');roads.classList.add('city-scene-roads');world.append(roads);
  function path(d,width){const line=document.createElementNS('http://www.w3.org/2000/svg','path');line.setAttribute('d',d);line.setAttribute('class','city-scene-road');line.setAttribute('stroke-width',width);roads.append(line);}
  for(let x=90;x<view.model.width;x+=180)path(`M ${x} 30 Q ${x+8} ${view.model.landHeight/2} ${x} ${view.model.landHeight-30}`,x===view.model.plaza.x-90?24:14);
  for(let y=80;y<view.model.landHeight;y+=160)path(`M 30 ${y} Q ${view.model.width/2} ${y-7} ${view.model.width-30} ${y}`,y===view.model.plaza.y-80?24:14);
  const plaza=document.createElementNS('http://www.w3.org/2000/svg','rect');plaza.setAttribute('x',view.model.plaza.x-64);plaza.setAttribute('y',view.model.plaza.y-56);plaza.setAttribute('width',128);plaza.setAttribute('height',112);plaza.setAttribute('rx',32);plaza.setAttribute('class','city-scene-plaza');roads.append(plaza);path(`M ${view.model.plaza.x-90} ${view.model.plaza.y} L ${view.model.plaza.x+90} ${view.model.plaza.y}`,18);
  const houseAsset=index=>(c.era>=7&&index%3===0?'content-B16-B1':c.era>=2&&index%4!==0?'content-B4-B1':'content-B1-B1');
  for(const home of view.model.homes){const houses=text('div','',world);houses.className='city-scene-houses';houses.style.left=(home.x-65)+'px';houses.style.top=(home.y-68)+'px';houses.setAttribute('aria-hidden','true');for(let n=0;n<2;n++){const image=document.createElement('img');image.src='assets/'+houseAsset(home.index+n)+'.png';image.alt='';image.draggable=false;image.className='house-'+n;houses.append(image);}}
  for(const park of view.model.parks){const image=document.createElement('img');image.src='assets/forest.png';image.alt='';image.draggable=false;image.className='city-scene-tree';image.style.left=(park.x-50)+'px';image.style.top=(park.y-65)+'px';world.append(image);}
  for(const entry of view.model.buildings){const building=btn('',()=>select(entry.key),world);building.type='button';building.id='citySceneBuilding-'+entry.key;building.dataset.building=entry.key;building.className='city-scene-building';building.style.left=(entry.x-78)+'px';building.style.top=(entry.y-(entry.waterfront?142:90))+'px';building.title=entry.name;building.setAttribute('aria-label',entry.name);building.setAttribute('aria-controls','citySceneInfo');const image=document.createElement('img');image.src='assets/'+(entry.rule?.asset||'village')+'.png';image.alt='';image.draggable=false;image.onerror=()=>{image.onerror=null;image.src='assets/village.png';};building.append(image);text('span',entry.name,building).className='city-scene-building-name';if(c.power?.outages?.includes(entry.id)){building.classList.add('without-power');text('small','Ohne Strom',building).className='city-scene-outage';}}
  const info=text('section','',layout);info.id='citySceneInfo';info.className='city-scene-info';info.setAttribute('aria-label','Gebäudedetails');text('p','Strassen und Wohnhäuser illustrieren die Stadt und ihre Bevölkerung. Anklickbar sind ausschliesslich tatsächlich gebaute Gebäude. Ältere Bauten bleiben sichtbar.',root).className='city-scene-note';
  let drag=null,dragged=false;viewport.onpointerdown=e=>{if(e.button!==0)return;dragged=false;drag={x:e.clientX,y:e.clientY,left:viewport.scrollLeft,top:viewport.scrollTop,moved:false};};viewport.onpointermove=e=>{if(!drag)return;if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>4){drag.moved=true;viewport.setPointerCapture?.(e.pointerId);}if(!drag.moved)return;e.preventDefault();viewport.scrollLeft=drag.left+drag.x-e.clientX;viewport.scrollTop=drag.top+drag.y-e.clientY;};viewport.onpointerup=()=>{dragged=!!drag?.moved;drag=null;};viewport.onpointercancel=()=>{drag=null;dragged=false;};viewport.onpointerleave=()=>{if(drag&&!drag.moved)drag=null;};viewport.addEventListener('click',e=>{if(dragged){dragged=false;e.preventDefault();e.stopPropagation();}},{capture:true});
  if(initial||view.fitted)fit();else{setZoom(view.scale);viewport.scrollLeft=scroll.x;viewport.scrollTop=scroll.y;}select(view.selected);
  if(oldFocus)$(oldFocus)?.focus();if(typeof globalThis.ResizeObserver==='function'){observer=new ResizeObserver(()=>{if(dialog.open&&view?.fitted)fit();});observer.observe(viewport);}
 }
 function open(cityId){const c=state?.cities.find(c=>c.id===cityId&&c.owner===0),dashboard=$('cityDashboard');if(!c||!$('dialog').open||!dashboard||dashboard.dataset.city!==String(cityId)||dashboard.dataset.game!==String(gameId))return false;ensure();view={game:gameId,city:cityId,scale:1,names:true,fitted:true,selected:null};dialog.showModal();draw(c,true);$('citySceneBack').focus();return true;}
 function refresh(){if(!dialog?.open||!view)return;const dashboard=$('cityDashboard'),c=state?.cities.find(c=>c.owner===0&&c.id===view.city);if(view.game!==gameId||!c||!$('dialog').open||!dashboard||dashboard.dataset.city!==String(view.city)||dashboard.dataset.game!==String(view.game)){dialog.close();return;}if(view.version!==state.version)draw(c);}
 return {open,refresh,model};
})();

// Tastenkürzel für dieselben Aktionen wie die linke Einheitenleiste.
globalThis.EpochalonUnitKeys=(()=>{
 const labels={b:'Siedlung gründen',r:'Strasse oder Weg bauen',f:'Acker bauen',i:'Bewässerung bauen',m:'Mine oder Steinbruch bauen',h:'Wald roden',v:'Standort vermessen',p:'Bootssteg bauen',l:'Arbeitsliste',g:'Kampfverband bilden oder verwalten',k:'Aufklärung oder Bahnversorgung',o:'Beobachtung planen','shift+o':'Beobachtung beenden','shift+b':'Bereitschaft ein- oder ausschalten',u:'Aufwerten',t:'Einsteigen, Aussteigen und Transport','shift+t':'Transporter entladen',j:'Handel oder Botschaft',n:'Niederlassen',backspace:'Auftrag, Verband oder Angebot abbrechen',delete:'Einheit auflösen',' ':'Alle Einheitenaktionen'};
 const display=key=>({' ':'Leertaste',backspace:'⌫',delete:'Entf','shift+o':'Umschalt+O','shift+t':'Umschalt+T','shift+b':'Umschalt+B'})[key]||key.toUpperCase();
 const aria=key=>({' ':'Space',backspace:'Backspace',delete:'Delete','shift+o':'Shift+O','shift+t':'Shift+T','shift+b':'Shift+B'})[key]||key.toUpperCase();
 function decorate(button,key){if(!labels[key])return button;button.dataset.unitKey=key;button.dataset.shortcutLabel=display(key);button.setAttribute('aria-keyshortcuts',aria(key));button.title=(button.title?button.title+' · ':'')+'Taste '+display(key);return button;}
 function workKey(action){return ({clear:'h',survey:'v'})[action.id]||({road:'r',farm:'f',irrigation:'i',drip:'i',mine:'m',quarry:'m',pier:'p'})[state?.rules?.[action.id]?.op]||null;}
 function ready(){return !!state&&!busy&&selected?.unit&&!state.victory?.paused&&['orders','ai'].includes(state.phase)&&!$('researchButton')?.disabled&&!modalSaving()&&state.units.some(u=>u.id===selected.unit&&u.owner===0);}
 function invoke(button,event){if(!button||button.disabled||!ready())return;try{Promise.resolve(button.onclick?.(event)).catch(message);}catch(e){message(e);}}
 function choose(buttons,key){const content=$('dialogContent'),unit=selected.unit,game=gameId,version=state.version;content.replaceChildren();const root=text('section','',content);root.id='unitShortcutChooser';text('h2',labels[key],root);text('p','Ziffern 1–9 wählen einen Eintrag. Bild auf/ab blättert; Tab und Enter funktionieren ebenfalls. Escape schliesst die Auswahl.',root);const list=text('div','',root),footer=text('div','',root);let page=0;
  const valid=()=>ready()&&selected.unit===unit&&gameId===game&&state.version===version;
  const run=button=>{if(root.dataset.submitted)return;if(!valid()){message('Auswahl veraltet. Bitte die Aktion erneut öffnen.');return;}root.dataset.submitted='1';$('dialog').close();if(!document.querySelector('dialog[open]'))invoke(button);};
  function draw(){list.replaceChildren();footer.replaceChildren();for(const [index,button] of buttons.slice(page*9,page*9+9).entries()){const option=btn((index+1)+' · '+button.textContent,()=>run(button),list);option.type='button';option.setAttribute('aria-keyshortcuts',String(index+1));}
   text('small','Seite '+(page+1)+' / '+Math.ceil(buttons.length/9),footer);if(page)btn('← Vorherige Einträge',()=>{page--;draw();},footer);if((page+1)*9<buttons.length)btn('Weitere Einträge →',()=>{page++;draw();},footer);list.querySelector('button')?.focus();}
  root.onkeydown=event=>{if(event.defaultPrevented||event.repeat||event.isComposing||event.ctrlKey||event.altKey||event.metaKey)return;const number=Number(event.key);if(/^[1-9]$/.test(event.key)&&buttons[page*9+number-1]){event.preventDefault();run(buttons[page*9+number-1]);}else if(event.key==='PageDown'&&(page+1)*9<buttons.length){event.preventDefault();page++;draw();}else if(event.key==='PageUp'&&page){event.preventDefault();page--;draw();}};
  $('dialog').showModal();draw();
 }
 function handle(event){const target=event.target;if(event.defaultPrevented||event.repeat||event.isComposing||event.ctrlKey||event.altKey||event.metaKey||document.querySelector('dialog[open]')||target?.isContentEditable||/INPUT|TEXTAREA|SELECT/.test(target?.tagName)||target?.closest('button,a,[contenteditable]:not([contenteditable="false"])')||!ready())return false;
  const raw=(event.key||'').toLowerCase(),key=event.shiftKey&&labels['shift+'+raw]?'shift+'+raw:raw;if(!labels[key])return false;const root=$('unitStatusActions');if(!root||root.dataset.game!==String(gameId)||root.dataset.unit!==String(selected.unit)||root.dataset.version!==String(state.version))return false;
  const buttons=[...root.querySelectorAll('button')].filter(b=>!b.disabled&&(key===' '||b.dataset.unitKey===key));if(!buttons.length)return false;event.preventDefault();if(buttons.length===1&&key!==' ')invoke(buttons[0],event);else choose(buttons,key);return true;
 }
 function help(parent){text('h2','Tastenkürzel für Einheitenaktionen',parent);text('p','Auf der Karte eine eigene Einheit wählen. Nur aktuell angebotene Aktionen sind nutzbar. Bei mehreren Varianten oder Zielen öffnet sich eine Auswahl; Ziffern 1–9 wählen einen Eintrag, Bild auf/ab blättert. Die Leertaste zeigt alle Aktionen, einschliesslich weiterer Infrastruktur und Sonderaktionen. Pos1 oder «Zur Einheit» zentriert die ausgewählte eigene Einheit, sonst die erste offene Einheit. Zoom und Spielstand bleiben dabei erhalten. In Dialogen und Textfeldern sind Kartenkürzel ausgesetzt. Bestätigungen bleiben erhalten.',parent);const table=text('table','',parent);table.className='unit-shortcut-table';const body=text('tbody','',table);for(const [key,label] of Object.entries(labels)){const row=text('tr','',body);text('th',display(key),row).setAttribute('scope','row');text('td',label,row);}for(const [key,label] of [['Pos1','Zur aktiven Einheit springen'],['X / Num 5','Warten, später in derselben Runde wieder aktivieren'],['Esc','Bis nächste Runde pausieren'],['Enter','Nächste Runde']]){const row=text('tr','',body);text('th',key,row).setAttribute('scope','row');text('td',label,row);}}
 return {decorate,workKey,handle,help};
})();
function unitActionButton(key,label,fn,parent){const button=btn(label,fn,parent);return EpochalonUnitKeys.decorate(button,key);}

// Beraterhinweise aus der bereits sichtbaren Ansicht, ohne Spielbefehle.
globalThis.EpochalonAdvisors=(()=>{
 const roles=[
  {id:'science',name:'Wissenschaftsberater',short:'Wi',branches:['W'],ops:['knowledge','physicalKnowledge','autonomousLab','explainAI','dataNode','dataLine','scout','surveyor','scholar']},
  {id:'military',name:'Militärberater',short:'Mi',branches:['M'],ops:['military','defensePercent','barracks','supply','supplyPost','groupOrders','railDepot','airScout','airfield','satellite','navalRecovery','protection']},
  {id:'economy',name:'Wirtschaftsberater',short:'Ök',branches:['H'],ops:['production','productionPercent','electronics','workerProductionPercent','mine','quarry','market','moneyPercent','trader','tradeExtra','insurance','containerTerminal','farmProduction']},
  {id:'education',name:'Bildungsberater',short:'Bi',branches:['G'],ops:['knowledgePercent','printing','specialist','scholar','knowledge','vote','planning','satisfaction']},
  {id:'food',name:'Versorgungsberater',short:'Ve',branches:['L'],ops:['food','farm','irrigation','storage','foodTransfer','ploughFood','growthRetention','soilFood','fertilizer','farmProduction','drip','soil']},
  {id:'health',name:'Gesundheitsberater',short:'Ge',branches:['K'],ops:['health','healer','doctor','sewer','diseaseChancePercent','diseaseShortening','diseaseLossPercent','fullRecovery','repairCoordination']},
  {id:'construction',name:'Bauberater',short:'Ba',branches:['B'],ops:['worker','housing','waterHousing','waterPipe','waterMill','millCanal','levee','powerGeneration','powerLine','powerReceiver','settler']},
  {id:'transport',name:'Verkehrsberater',short:'Vk',branches:['V'],ops:['ship','harbour','pier','road','bridge','shipCanal','lock','ferry','lighthouse','rail','station','train','electricRail','charger']}
 ];
 const ledgers=new Map();
 function storageKey(){return 'epochalon-advisors-v1:'+(globalThis.location?.pathname||'')+':'+(document.body.dataset.accountId||'local')+':'+gameId;}
 function ledger(){const key=storageKey();if(!ledgers.has(key)){let saved;try{saved=JSON.parse(localStorage.getItem(key)||'null');}catch(e){}const counts=Object.fromEntries(roles.map(r=>[r.id,Number.isSafeInteger(saved?.counts?.[r.id])&&saved.counts[r.id]>=0&&saved.counts[r.id]<1000000?saved.counts[r.id]:0]));
   const decisions=Array.isArray(saved?.decisions)?saved.decisions.filter(d=>typeof d?.key==='string'&&d.key.length<12000&&roles.some(r=>r.id===d.role)).slice(-128):[];
   ledgers.set(key,{counts,decisions,cursor:Number.isInteger(saved?.cursor)&&saved.cursor>=0&&saved.cursor<roles.length?saved.cursor:0});if(ledgers.size>8)ledgers.delete(ledgers.keys().next().value);
  }return ledgers.get(key);}
 function distance(a,b,s){const dx=Math.abs(a.x-b.x);return Math.max(s.wrapX?Math.min(dx,s.w-dx):dx,Math.abs(a.y-b.y));}
 function situation(s,city){const cities=city?[city]:(s.cities||[]).filter(c=>c.owner===0),own=(s.units||[]).filter(u=>u.owner===0),visibleEnemies=(s.units||[]).filter(u=>u.owner!==0&&(u.definition?.attack||0)>0&&!u.lastKnown),targets=city?[city]:(s.cities||[]).filter(c=>c.owner===0);return {
  hunger:cities.some(c=>Number.isFinite(c.foodNet)&&c.foodNet<0),illness:cities.some(c=>Number.isFinite(c.health)&&c.health<0||c.diseaseRounds>0),power:cities.some(c=>c.power?.outages?.length),poor:(s.civs?.[0]?.money??100)<20,
  danger:visibleEnemies.some(u=>targets.some(c=>distance(u,c,s)<=3)),workers:own.filter(u=>(u.definition?.op||s.rules?.[u.type]?.op)==='worker').length,
  lowProduction:cities.some(c=>Number.isFinite(c.production)&&c.production<4),cities:cities.length
 };}
 function relevance(role,r){return role.ops.includes(r.op)?80:0;}
 function contextual(role,r,needs){let bonus=0,reason='';
  if(needs.hunger&&['food','farm','irrigation','foodTransfer','ploughFood','soilFood','fertilizer','drip'].includes(r.op)){bonus=100;reason='Die letzte Abrechnung zeigt ein Nahrungsdefizit. Die Versorgung verdient jetzt besondere Aufmerksamkeit.';}
  if(needs.hunger&&r.op==='storage'){bonus=20;reason='Mehr Vorratsraum schafft einen Puffer, behebt aber das aktuelle Nahrungsdefizit allein nicht.';}
  if(needs.danger&&role.id==='military'&&['military','defensePercent','barracks','supply'].includes(r.op)){bonus=100;reason='Nahe einem eigenen Ort sind bewaffnete fremde Einheiten sichtbar. Eine stärkere Verteidigung wäre sinnvoll.';}
  if(needs.illness&&role.id==='health'){bonus=100;reason='Krankheit oder eine negative Gesundheitsbilanz belastet einen eigenen Ort.';}
  if(needs.power&&['powerGeneration','powerReceiver','powerLine'].includes(r.op)){bonus=90;reason='Es gibt Stromausfälle. Prüfe neben dem Ausbau auch Rohstoffquellen und durchgehende Leitungen.';}
  if(needs.poor&&['market','moneyPercent','trader','tradeExtra','containerTerminal'].includes(r.op)){bonus=80;reason='Die Schatzkammer ist knapp. Zusätzliche Handelsmöglichkeiten können den Geldzufluss stärken.';}
  if(!needs.workers&&r.op==='worker'){bonus=80;reason='Es ist noch kein eigener Arbeitstrupp vorhanden, der Felder und Verkehrswege erschliesst.';}
  if(needs.lowProduction&&['production','productionPercent','farmProduction'].includes(r.op)){bonus=60;reason='Die örtliche Produktion ist niedrig. Mehr Produktion verkürzt künftige Bauvorhaben.';}
  return {bonus,reason};
 }
 function suggestions(s,kind,city=null,available=null){if(!s||!s.civs?.[0]||city&&city.owner!==0)return [];const needs=situation(s,city),rules=Object.values(s.rules||{}),choices=kind==='research'?(s.civs[0].active?[]:s.choices||[]):(available||city?.options||[]).filter(r=>['B','Z','M'].includes(r.type)&&!r.diplomaticOnly&&r.id!==city?.queue&&!(city?.pendingBuilds||[]).includes(r.id)&&!(city?.buildings||[]).includes(r.id));
  return roles.flatMap(role=>{let best=null;for(const candidate of choices){const unlocks=kind==='research'?rules.filter(r=>r.researchId===candidate.id):[candidate],matched=unlocks.filter(r=>relevance(role,r)),branch=kind==='research'&&role.branches.includes(candidate.branch||candidate.researchId?.[0]),rated=matched.map(r=>({r,...contextual(role,r,needs)})).sort((a,b)=>b.bonus-a.bonus||String(a.r.id).localeCompare(String(b.r.id),'de-CH')),chosen=rated[0];
    if(!chosen&&!branch)continue;const score=(chosen?80+chosen.bonus:25)-(kind==='city'?Math.min(20,(candidate.cost||0)/4):0),reason=chosen?.reason||(branch&&!chosen?'Dieser Schritt entwickelt den für mein Fachgebiet wichtigen Forschungszweig weiter.':'');
    const benefit=chosen?helpRuleBenefits(chosen.r)[0]:null,textReason=[reason,chosen?(kind==='research'?'Die Entdeckung ermöglicht '+chosen.r.name+'. ':'')+benefit:''].filter(Boolean).join(' '),advice={role:role.id,name:role.name,short:role.short,target:candidate.id,targetName:candidate.name,reason:textReason,score};
    if(!best||advice.score>best.score||advice.score===best.score&&String(advice.target).localeCompare(String(best.target),'de-CH')<0)best=advice;
   }return best?[best]:[];});
 }
 function decisionKey(s,kind,city,suggestions){return JSON.stringify([kind,city?.id||0,kind==='city'?s.turn:null,city?.queue||null,city?.pendingBuilds||[],city?.buildings||[],[...(s.civs[0].done||[])].sort(),suggestions.map(a=>[a.role,a.target,a.reason])]);}
 function choose(s,kind,city,proposals){if(!proposals.length)return null;const book=ledger(),key=decisionKey(s,kind,city,proposals),existing=book.decisions.find(d=>d.key===key);let selected=existing&&proposals.find(p=>p.role===existing.role);
  if(!selected){const ranked=[...proposals].sort((a,b)=>book.counts[a.role]-book.counts[b.role]||(roles.findIndex(r=>r.id===a.role)-book.cursor+roles.length)%roles.length-(roles.findIndex(r=>r.id===b.role)-book.cursor+roles.length)%roles.length);selected=ranked[0];book.counts[selected.role]++;book.cursor=(roles.findIndex(r=>r.id===selected.role)+1)%roles.length;book.decisions.push({key,role:selected.role});book.decisions=book.decisions.slice(-128);try{localStorage.setItem(storageKey(),JSON.stringify(book));}catch(e){}
  }return {...selected,key};
 }
 function render(parent,kind,city=null,options=null){if(!parent)return null;const clear=()=>{parent.replaceChildren();parent.hidden=true;delete parent.dataset.advisorKey;};const s=state;if(!s||s.phase!=='orders'||s.victory?.paused||city?.owner!==undefined&&city.owner!==0){clear();return null;}const proposals=suggestions(s,kind,city,options);if(!proposals.length){clear();return null;}const advice=choose(s,kind,city,proposals);parent.hidden=false;
  const fingerprint=advice.key+':'+advice.role;if(parent.dataset.advisorKey===fingerprint)return advice;const expanded=parent.querySelector('details')?.open;parent.dataset.advisorKey=fingerprint;parent.replaceChildren();parent.className='advisor-council advisor-'+advice.role;parent.setAttribute('aria-label','Beraterrat');
  const heading=text('div','',parent);heading.className='advisor-heading';const crest=text('span',advice.short,heading);crest.className='advisor-crest';crest.setAttribute('aria-hidden','true');text('strong',advice.name,heading);text('small','Unverbindlicher Rat',heading);
  text('p','Ich empfehle: '+advice.targetName+'.',parent).className='advisor-recommendation';text('p',advice.reason,parent);
  if(kind==='research')text('small','Freischaltungen benötigen beim späteren Bau weiterhin ihre örtlichen Voraussetzungen, Rohstoffe und Versorgung.',parent);
  if(kind==='city'&&(city.queue||city.pendingBuilds?.length))text('small','Vorschlag für einen nächsten freien Bauplatz; laufende Aufträge bleiben bestehen.',parent);
  if(kind==='city'&&s.victory?.project?.active&&s.victory.project.city===city.id)text('small','Während des Raumstationsprojekts pausiert die normale Produktion.',parent);
  if(proposals.length>1){const others=text('details','',parent);others.id='advisor-others-'+kind+(city?.id||'');others.open=!!expanded;text('summary','Weitere Stimmen ('+(proposals.length-1)+')',others);for(const other of proposals.filter(a=>a.role!==advice.role)){const entry=text('div','',others);text('strong',other.name+' · '+other.targetName,entry);text('p',other.reason,entry);}}
  return advice;
 }
 return {roles,suggestions,render};
})();

// Statusleiste und Overlay-Menüs
// Kompakte Spieloberfläche. Wird lokal am Ende von interface.js eingebunden.
let modalSubmission=null;const modalRecoveries=[];
const modalContexts=new WeakMap();
function modalSaving(){return modalSubmission?.game===gameId;}
function restoreModalSubmission(){
 const recovery=modalRecoveries[0];if(!recovery)return;if(recovery.game!==gameId){modalRecoveries.shift();restoreModalSubmission();return;}
 if(document.querySelector('dialog[open]'))return;
 modalRecoveries.shift();if(recovery.options.restore){recovery.options.restore(recovery);return;}const content=$('dialogContent');content.replaceChildren(...recovery.nodes);
 const note=recovery.options.errorTarget||content.querySelector('#modalCommandFeedback')||text('p','',content);if(!recovery.options.errorTarget)note.id='modalCommandFeedback';note.setAttribute('role','alert');note.textContent=recovery.error;
 if(recovery.options.revalidate&&!content.querySelector('#modalPreviewRefresh'))btn('Vorschau aktualisieren',recovery.options.revalidate,content).id='modalPreviewRefresh';
 $('dialog').showModal();(content.querySelector('input')||content.querySelector('select'))?.focus();
}
async function submitModalCommand(action,params={},options={}){
 if(busy||modalSubmission)return false;
 const content=$('dialogContent'),context=modalContexts.get(content.children[0])||{game:gameId};
 if(context.game!==gameId)return false;
 if(options.expectedVersion!==undefined&&options.expectedVersion!==state?.version){const note=content.querySelector('#modalCommandFeedback')||text('p','',content);note.id='modalCommandFeedback';note.setAttribute('role','alert');note.textContent='Der Spielstand hat sich geändert. Bitte die Vorschau erneut prüfen.';if(options.revalidate&&!content.querySelector('#modalPreviewRefresh'))btn('Vorschau aktualisieren',options.revalidate,content).id='modalPreviewRefresh';return false;}
 const request={game:gameId,nodes:[...content.children],options,message:$('message').textContent};modalSubmission=request;
 const feedback=globalThis.EpochalonBeginCommandFeedback?.(action);
 $('dialog').close();let success=false,queued=false;
 try{const planned=!options.execute?globalThis.EpochalonEnqueuePlannedModal?.(action,params,context):undefined;const result=planned!==undefined?planned:await (options.execute?options.execute():(options.sendCommand||send)(action,params));queued=!!result?.queued;success=result===true||queued;return success;}
 catch(e){if(gameId===request.game)message(e);return false;}
 finally{
  if(modalSubmission===request)modalSubmission=null;
  globalThis.EpochalonEndCommandFeedback?.(feedback,queued?'queued':success);
  if(!success&&gameId===request.game){const error=$('message').textContent;request.error=error&&error!==request.message?error:'Speichern fehlgeschlagen. Deine Eingaben bleiben erhalten.';modalRecoveries.push(request);restoreModalSubmission();}
  globalThis.EpochalonAfterModalCommand?.();
 }
}
async function trackedUICommand(action,execute){
 const feedback=globalThis.EpochalonBeginCommandFeedback?.(action);let success=false;
 try{const result=await execute();success=result===true;return result;}finally{globalThis.EpochalonEndCommandFeedback?.(feedback,success);}
}
async function openFoundingDialog(unit){
 if(busy||!state)return;
 const foundingGame=gameId,foundingTurn=state.turn,foundingPhase=state.phase,foundingOrigin={type:unit.type,x:unit.x,y:unit.y};let foundingVersion=state.version;
 const content=$('dialogContent');content.replaceChildren();
 const form=document.createElement('form');form.id='cityNaming';content.append(form);
 text('h1','Neue Siedlung benennen',form);if(state.civs[0].nationName)text('p','Nation: '+state.civs[0].nationName,form);
 text('p','Übernimm einen Vorschlag im Namensstil deiner Nation oder gib einen eigenen Namen ein.',form);
 const label=text('label','Name der Siedlung',form),input=document.createElement('input');
 input.id='cityName';input.type='text';input.maxLength=40;input.required=true;input.autocomplete='off';label.append(input);
 const feedback=text('p','',form);feedback.setAttribute('role','status');
 let pending=false,proposal=0;
 const suggest=async()=>{
  const ticket=++proposal,previous=input.value;reroll.disabled=true;
  try{const result=await api('?cityName=1&game='+foundingGame);if(ticket===proposal&&gameId===foundingGame&&content.contains(form)&&$('dialog').open&&input.value===previous)input.value=result.name;}
  catch(e){if(content.contains(form))feedback.textContent='Kein Vorschlag verfügbar. Du kannst einen eigenen Namen eingeben.';}
  finally{if(ticket===proposal)reroll.disabled=false;}
 };
 const reroll=btn('Neuer Namensvorschlag',suggest,form);reroll.type='button';
 const submit=btn('Siedlung gründen',()=>{},form);submit.type='submit';
 const cancel=btn('Abbrechen',()=>{if(!pending)$('dialog').close();},form);cancel.type='button';
 form.onsubmit=async event=>{
  event.preventDefault();if(pending)return;
  const name=input.value.trim();if(!name){feedback.textContent='Bitte einen Namen eingeben.';input.focus();return;}
  if(gameId===foundingGame&&foundingPhase==='ai'&&state?.turn>=foundingTurn&&state.turn<=foundingTurn+1){const current=state.units.find(u=>u.id===unit.id&&u.owner===0);if(current&&current.type===foundingOrigin.type&&current.x===foundingOrigin.x&&current.y===foundingOrigin.y&&!current.aboard&&!current.transit)foundingVersion=state.version;}
  if(gameId!==foundingGame||state?.version!==foundingVersion){feedback.textContent='Der Spielstand hat sich geändert. Bitte die Gründung erneut öffnen.';return;}
  pending=true;submit.disabled=true;cancel.disabled=true;reroll.disabled=true;++proposal;
  try{const success=await submitModalCommand('found',{unit:unit.id,name},{errorTarget:feedback});if(!success&&gameId===foundingGame)foundingVersion=state.version;}
  finally{pending=false;submit.disabled=false;cancel.disabled=false;reroll.disabled=false;}
 };
 $('dialog').showModal();$('panelDialog')?.close();input.focus();await suggest();
}
function renderCityDashboard(c){
 const content=$('dialogContent');content.replaceChildren();
 const root=document.createElement('div');root.id='cityDashboard';root.className='city-dashboard';content.append(root);
 root.dataset.city=String(c.id);root.dataset.game=String(gameId);
 const header=document.createElement('header');header.id='cityDashboardHeader';header.className='city-dashboard-header';root.append(header);
 const title=document.createElement('div');header.append(title);text('p','ORTSÜBERSICHT',title).className='city-eyebrow';text('h1',c.name,title);
 text('p',`${state.eras?.[c.era]||'Frühzeit'} · ${c.population??0} Bevölkerung · ${EpochalonNations.identity(c.owner??0)}`,title).className='city-subtitle';
 EpochalonPlaces.card(title,c,{title:'Lage von '+c.name});
 if(c.owner!==0){text('p','Für diesen Ort ist keine eigene Verwaltung verfügbar.',root);$('dialog').showModal();return root;}
 const value=n=>Number.isFinite(n)?String(n):'—',signed=n=>Number.isFinite(n)?(n>0?'+':'')+n:'—';
 const metrics=document.createElement('section');metrics.className='city-metrics';metrics.setAttribute('aria-label','Ressourcen und Beiträge der letzten Abrechnung');root.append(metrics);
 for(const [label,amount,note,tone] of [
  ['Nahrungsvorrat',value(c.food),'im Ort','food'],['Nahrungsbilanz',signed(c.foodNet),'lokal / Runde',c.foodNet<0?'warning':'food'],
  ['Produktion',value(c.production),'lokal / Runde','production'],['Geld',signed(c.moneyProduction),'ans Reich / Runde','money'],
  ['Wissen',signed(c.knowledgeProduction),'ans Reich / Runde','knowledge'],['Zufriedenheit',value(c.satisfaction)+'/100','aktueller Ortswert','culture']
 ]){const item=document.createElement('article');item.className='city-metric metric-'+tone;text('span',label,item);text('strong',amount,item);text('small',note,item);metrics.append(item);}
 text('p','Rundenbeiträge stammen aus der letzten Abrechnung. Geld vor landesweitem Unterhalt; Nahrung und Produktion werden vor Ort genutzt. «—» bedeutet: noch kein Wert verfügbar.',root).className='city-accounting-note';
 const grid=document.createElement('div');grid.className='city-dashboard-grid';root.append(grid);
 const overview=document.createElement('div');overview.className='city-overview-column';grid.append(overview);
 const work=document.createElement('div');work.id='cityWorkColumn';work.className='city-work-column';grid.append(work);
 const panel=(id,title,parent=overview)=>{const section=document.createElement('section');section.id=id;section.className='city-card';section.setAttribute('aria-label',title);text('h2',title,section);parent.append(section);return section;};
 const buildings=panel('cityBuildings','Gebaute Gebäude · '+(c.buildings||[]).length);
 const art=document.createElement('div');art.className='city-art city-panorama era-'+(c.era||0);buildings.append(art);
 const core=document.createElement('img');core.src='assets/'+(c.era>=7?'city-future':c.era>=6?'city-information':c.era>=5?'city-industrial':c.era>=4?'city-modern':c.era>=3?'city-medieval':c.era>=2?'content-B4-B1':c.era?'village':'content-B1-B1')+'.png';core.alt='Ortskern · '+(state.eras?.[c.era]||'Frühzeit');art.append(core);
 const scene=btn('Grosse Stadtansicht öffnen',()=>EpochalonCityScene.open(c.id),buildings);scene.id='openCityScene';scene.setAttribute('aria-haspopup','dialog');scene.setAttribute('aria-controls','citySceneDialog');
 const inventory=document.createElement('div');inventory.id='cityBuildingInventory';inventory.className='city-building-inventory';buildings.append(inventory);
 const outages=c.power?.outages||[];
 for(const id of c.buildings||[]){const r=state.rules?.[id];const item=document.createElement('figure');item.className='city-building';
  if(r?.asset){const img=document.createElement('img');img.src='assets/'+r.asset+'.png';img.alt='';img.loading='lazy';item.append(img);}
  const caption=text('figcaption',r?.name||id,item);if(outages.includes(id))text('small','Ohne Strom',caption).className='city-warning';inventory.append(item);
 }
 if(!(c.buildings||[]).length)text('p','Noch keine Gebäude errichtet.',inventory);
 for(const partner of c.hostedEmbassies||[]){const item=document.createElement('figure');item.className='city-building';const img=document.createElement('img');img.src='assets/content-G7-B2.png';img.alt='';item.append(img);text('figcaption','Botschaft · '+EpochalonNations.identity(partner),item);inventory.append(item);}
 const supply=panel('citySupply','Versorgung und Rohstoffe');
 const connections=document.createElement('dl');connections.className='city-facts';supply.append(connections);
 for(const [label,connected] of [['Wasser',c.waterConnected],['Mühlkanal',c.millConnected],['Kanalisation',c.sewerConnected]]){text('dt',label,connections);text('dd',connected?'Angeschlossen':'Nicht angeschlossen',connections);}
 const resources=document.createElement('div');resources.className='city-resource-list';supply.append(resources);
 for(const id of c.access||[])text('span',typeof resourceLabels!=='undefined'?(resourceLabels[id]||id):id,resources);
 if(!(c.access||[]).length)text('p','Keine angeschlossenen Rohstoffvorkommen.',resources);
 if(c.power){const power=c.power;text('p',`Stromnetz ${power.network??'—'} · Erzeugung ${power.generation??0} · Bedarf ${power.demand??0} · Kapazität ${power.capacity??0}`,supply);if(outages.length)text('p','Stromausfälle: '+outages.map(id=>state.rules?.[id]?.name||id).join(', '),supply).className='city-warning';}
 const people=panel('cityPopulation','Bevölkerung und Entwicklung');const facts=document.createElement('dl');facts.className='city-facts';people.append(facts);
 for(const [label,amount] of [['Bevölkerung',c.population??0],['Gesundheit',value(c.health)],['Handwerker',(c.specialists||0)+' / '+(c.specialistSlots||0)],['Ärzte',c.residentDoctors||0],['Gelehrte',c.residentScholars||0]]){text('dt',label,facts);text('dd',amount,facts);}
 text('p',Number.isFinite(c.growthIn)?'Nächstes Wachstum in ungefähr '+c.growthIn+' Runden.':'Keine Wachstumsprognose verfügbar.',people);
 const fields=document.createElement('details');fields.id='cityFields';fields.className='city-card city-details';work.append(fields);text('summary','Bewirtschaftete Felder · '+(c.worked||[]).length,fields);
 if(c.workPopulation&&c.workPopulation!==c.population)text('p',c.workPopulation+' Bevölkerung bei der letzten Ernte; aktuell '+c.population+'.',fields);
 const list=document.createElement('ul');list.className='city-field-list';fields.append(list);
 for(const key of c.worked||[]){const t=state.tiles?.[key];if(!t)continue;const item=text('li','',list);EpochalonPlaces.card(item,t,{title:'Bewirtschaftetes Feld'});if(t.farm||t.mine)text('small',(t.farm?'Acker ':'')+(t.mine?'Erzgrube':''),item);}
 if(!(c.worked||[]).length)text('p','Noch keine bewirtschafteten Felder abgerechnet.',fields);
 if((c.buildings||[]).includes('G4-B1')){const history=document.createElement('details');history.id='cityChronicle';history.className='city-card city-details';work.append(history);text('summary','Chronik · '+(c.chronicle||[]).length+' Einträge',history);const entries=document.createElement('ul');history.append(entries);for(const entry of [...(c.chronicle||[])].reverse())text('li',`Runde ${entry.turn}: ${state.rules?.[entry.id]?.name||entry.id}`,entries);}
 $('dialog').showModal();return root;
}
const cityProductionCategories=[
 ['settlers','Siedler','Einheiten'],['workers','Arbeit und Erschliessung','Einheiten'],['scouts','Erkundung und Wissenschaft','Einheiten'],['trade','Handel und Diplomatie','Einheiten'],['healers','Gesundheit und Hilfe','Einheiten'],['military','Landstreitkräfte','Einheiten'],['ships','Schiffe','Einheiten'],['trains','Bahnfahrzeuge','Einheiten'],['air','Luftaufklärung','Einheiten'],['other-units','Weitere zivile Einheiten','Einheiten'],
 ['food','Nahrung und Landwirtschaft','Gebäude'],['industry','Handwerk und Industrie','Gebäude'],['housing','Wohnen und Stadtversorgung','Gebäude'],['transport','Verkehr und Logistik','Gebäude'],['knowledge','Wissen und Forschung','Gebäude'],['culture','Handel, Gesellschaft und Kultur','Gebäude'],['defense','Militär und Verteidigung','Gebäude'],['health','Gesundheit und Umwelt','Gebäude'],['other-buildings','Weitere Gebäude','Gebäude']
];
function cityProductionCategory(r){
 if(r.type==='B')return ({F:'food',L:'food',H:'industry',B:'housing',V:'transport',W:'knowledge',G:'culture',M:'defense',K:'health'})[(r.researchId||r.id||'')[0]]||'other-buildings';
 if(!['Z','M'].includes(r.type))return null;
 if(r.op==='ship')return 'ships';if(r.op==='train')return 'trains';if(r.op==='airScout')return 'air';
 if(r.type==='M')return 'military';
 return ({settler:'settlers',worker:'workers',surveyor:'workers',scout:'scouts',scholar:'scouts',trader:'trade',envoy:'trade',healer:'healers',doctor:'healers'})[r.op]||'other-units';
}
function statusRow(parent,label,value){text('dt',label,parent);text('dd',String(value??'–'),parent);}
function orderProgress(parent,name,current,total){
 const article=document.createElement('div');article.className='order-progress';
 const known=Number.isFinite(total)&&total>0,value=Math.max(0,Number.isFinite(current)?current:0),amount=known?Math.min(total,value):value;
 const description=known?`${Number(amount.toFixed(2))} / ${total} Produktion · ${Math.floor(amount/total*100)} %`:`${Number(amount.toFixed(2))} Produktion · Gesamtkosten unbekannt`;
 text('p',description,article);const bar=document.createElement('progress');bar.setAttribute('aria-label',name);bar.setAttribute('aria-valuetext',description);
 if(known){bar.max=total;bar.value=amount;}article.append(bar);parent.append(article);
}
function unitStatusActions(u,parent){
 if(!['orders','ai'].includes(state.phase)||state.victory?.paused)return;
 // Dieselben Aktionen wie im Menü, ohne die dort wiederholten Statusdetails.
 const source=document.createElement('div');selectionActions(source);
 const buttons=[...source.querySelectorAll('button')];if(!buttons.length)return;
 const actions=document.createElement('div');actions.className='unit-actions';actions.id='unitStatusActions';actions.setAttribute('role','group');actions.setAttribute('aria-label','Aktionen der aktiven Einheit');if(state.phase==='ai')text('p','Für die nächste Runde vormerken:',actions);
 actions.dataset.game=String(gameId);actions.dataset.version=String(state.version);actions.dataset.unit=String(u.id);
 const actionGame=gameId,actionVersion=state.version;
 for(const button of buttons){const invoke=button.onclick;button.type='button';button.onclick=event=>{
  if(busy||gameId!==actionGame||state?.version!==actionVersion||selected?.unit!==u.id||!['orders','ai'].includes(state?.phase)||state?.victory?.paused)return;
  return invoke?.(event);
 };actions.append(button);}
 parent.append(actions);
 text('small','Leertaste: alle Aktionen · Kürzel stehen an den Schaltflächen.',actions).className='unit-shortcut-hint';
}
const priorUnitActions=selectionActions;selectionActions=function(el){
 priorUnitActions(el);const u=state?.units.find(unit=>unit.owner===0&&unit.id===selected?.unit);if(!u)return;
 const actionGame=gameId,actionVersion=state.version;
 const standbyReason=u.transit?'Fährüberfahrt zuerst abschliessen.':u.diplomacyOffer?'Botschaftsangebot zuerst abschliessen.':'';
 const standby=unitActionButton('shift+b',u.standby?'Bereitschaft beenden':'In Bereitschaft versetzen',()=>{
  if(busy||gameId!==actionGame||state?.version!==actionVersion||selected?.unit!==u.id||standbyReason||!['orders','ai'].includes(state?.phase)||state?.victory?.paused)return false;
  return send(u.standby?'wakeUnit':'standbyUnit',{unit:u.id});
 },el);standby.disabled=!!standbyReason||!['orders','ai'].includes(state.phase)||!!state.victory?.paused;
 standby.title=standbyReason||(u.standby?'Wieder normal aktivieren.':(u.group?'Ganzer Kampfverband: ':'')+'Laufende Aufträge beenden und dauerhaft aus der Aktivierungsfolge nehmen. Sichtbarer Feindkontakt im Sichtradius weckt die Einheit.');
 const reason=u.transit?'Fährüberfahrt zuerst abschliessen.':state.units.some(unit=>unit.aboard===u.id)?'Transporter zuerst vollständig entladen.':'';
 const button=unitActionButton('delete','Einheit auflösen',async()=>{
  if(busy||gameId!==actionGame||state?.version!==actionVersion||selected?.unit!==u.id||!['orders','ai'].includes(state?.phase)||state?.victory?.paused||reason)return false;
  return confirmGameAction(`${unitName(u)} #${u.id} dauerhaft auflösen? Laufende Aufträge enden. Es gibt keine Erstattung.${u.diplomacyOffer?' Das offene Botschaftsangebot wird zurückgezogen.':''}`,async()=>{const result=await send('disband',{unit:u.id,confirmed:true});if(result===true)message('Einheit aufgelöst.');return result;},{title:'Einheit auflösen',accept:'Einheit auflösen',danger:true,unit:u.id});
 },el);button.className='unit-disband';button.disabled=!!reason||!['orders','ai'].includes(state?.phase)||!!state.victory?.paused;
 button.title=reason||'Eigene Einheit nach Bestätigung dauerhaft auflösen';button.setAttribute('aria-label','Einheit auflösen: '+unitName(u)+(reason?' · '+reason:''));
};
let unitStackCache=null;
function unitStackAt(anchor,parent){
 if(!anchor)return;
 const units=state.units.filter(u=>u.owner===0&&u.x===anchor.x&&u.y===anchor.y).sort((a,b)=>(!!a.aboard)-(!!b.aboard)||a.id-b.id);
 const city=state.cities.find(c=>c.owner===0&&c.x===anchor.x&&c.y===anchor.y);
 if(units.length<2&&!city){unitStackCache=null;return;}
 const cacheKey=JSON.stringify([gameId,state.version,state.turn,anchor.x,anchor.y,selected?.unit,city?.id,city?.name,units.map(u=>[u.id,u.type,unitName(u),u.definition?.op,u.definition?.asset,state.rules?.[u.type]?.asset,u.mp,u.aboard,!!u.transit,u.pausedTurn,u.standby,u.group,!!u.job,u.route?.length,u.deferredTurn])]);
 if(unitStackCache?.key===cacheKey){parent.append(unitStackCache.node);return;}
 const section=document.createElement('section');section.id='unitStack';section.className='unit-stack';section.setAttribute('aria-label','Eigene Einheiten auf dem ausgewählten Feld');parent.append(section);
 unitStackCache={key:cacheKey,node:section};
 text('h3',(city?'Einheiten im Ort':'Einheiten hier')+' · '+units.length,section);
 const stackGame=gameId,x=anchor.x,y=anchor.y;
 if(city){const choose=btn(city.name+' auswählen',()=>{if(gameId!==stackGame||busy)return;const current=state?.cities.find(c=>c.owner===0&&c.id===city.id&&c.x===x&&c.y===y);if(current)globalThis.EpochalonSelectStack?.({city:current.id});},section);choose.className='unit-stack-city';choose.title='Ort auswählen und seine Statusanzeige öffnen';}
 if(!units.length){text('p','Keine eigenen Einheiten an diesem Ort.',section);return;}
 const grid=document.createElement('div');grid.className='unit-stack-grid';section.append(grid);
 for(const unit of units){
  const name=unitName(unit),active=selected?.unit===unit.id;
  const status=unit.standby?'Bereitschaft':unit.transit?'Fähre':unit.aboard?'An Bord':unit.pausedTurn===state.turn?'Pause':unit.group?'Kampfverband':unit.job?'Auftrag':unit.route?.length?'Unterwegs':unit.deferredTurn===state.turn?'Wartet':(unit.mp??0)/6+' B';
  const button=btn('',()=>{if(gameId!==stackGame||busy)return;const current=state?.units.find(u=>u.id===unit.id&&u.owner===0&&u.x===x&&u.y===y);if(current)globalThis.EpochalonSelectStack?.({unit:current.id});},grid);
  button.type='button';button.id='unitThumb-'+unit.id;button.className='unit-thumb'+(active?' is-selected':'');button.setAttribute('aria-pressed',String(active));button.setAttribute('aria-label',name+' #'+unit.id+' auswählen · '+status);button.title=name+' #'+unit.id+' · '+status+' · '+(unit.mp??0)/6+' Bewegung';
  const aliases={settler:'L2-Z2',worker:'T-Z1',warrior:'M1-M1'},rule=state.rules?.[aliases[unit.type]||unit.type];
  const fallback=unit.definition?.op==='ship'?'boat':unit.type==='settler'?'settler':unit.type==='warrior'?'warrior':'worker';
  const img=document.createElement('img');img.src='assets/'+(unit.definition?.asset||rule?.asset||fallback)+'.png';img.alt='';img.width=44;img.height=44;img.loading='lazy';img.onerror=()=>{img.onerror=null;img.src='assets/'+fallback+'.png';};button.append(img);
  text('span','#'+unit.id,button).className='unit-thumb-id';text('span',name,button).className='unit-thumb-name';text('small',status,button).className='unit-thumb-state';
  if(active){const mark=text('span','✓',button);mark.className='unit-thumb-selected';mark.setAttribute('aria-hidden','true');}
 }
}
function selection(){
 const el=$('selection');el.replaceChildren();if(!state){unitStackCache=null;return;}
 const u=state.units.find(u=>u.id===selected?.unit&&u.owner===0),c=state.cities.find(c=>c.id===selected?.city&&c.owner===0);
 text('h2',u?unitName(u):c?c.name:'Auswahl',el);
 if(!u&&!c){text('p','Wähle eine Einheit oder einen Ort auf der Karte.',el);return;}
 unitStackAt(u||c,el);
 const dl=document.createElement('dl');el.append(dl);
 if(u){
  text('dt','Standort',dl);EpochalonPlaces.card(text('dd','',dl),u,{title:'Standort der Einheit'});statusRow(dl,'Bewegung',`${u.mp/6}`);statusRow(dl,'Gesundheit',u.hp);statusRow(dl,'Erfahrung',u.experience||0);
  statusRow(dl,'Angriff / Verteidigung',`${u.definition?.attack??0} / ${u.definition?.defense??0}`);
  const unloading=globalThis.EpochalonUnload?.remaining(u.id);if(unloading!==null&&unloading!==undefined)statusRow(dl,'Entladen',unloading+' Einheiten in der Auswahl');
  if(u.transit)statusRow(dl,'Fähre','Ankunft Runde '+u.transit.arrivalTurn);
  else if(u.aboard){statusRow(dl,'Status','An Bord');if(globalThis.EpochalonAutoLanding?.shipPassenger(state,u))text('p','Zum Ausschiffen auf ein benachbartes Landfeld klicken, die Figur vom Schiff dorthin ziehen oder eine Richtungstaste drücken. Am Steg: 1 B; sonst Restbewegung.',el).className='unit-landing-hint';}
  if(u.job)statusRow(dl,'Auftrag',`${state.rules[u.job.type]?.name||({clear:'Rodung',survey:'Vermessung'})[u.job.type]||u.job.type} · ${u.job.remaining} Arbeitspunkte`);
  if(u.route?.length)statusRow(dl,'Unterwegs',`${u.route.length} Schritte · Ankunft Runde ${u.arrivalTurn}`);
  if(u.group){const members=state.units.filter(p=>p.owner===0&&p.group===u.group);statusRow(dl,'Kampfverband',u.group+' · '+members.length+' Einheiten · '+Math.min(...members.map(p=>p.mp))/6+' B gemeinsam');}
  const planned=globalThis.EpochalonPlannedUnit?.(u.id);if(planned?.count){statusRow(dl,'Vorgemerkt',planned.count+' Befehle');if(planned.position){text('p','Geplantes Ziel',el);EpochalonPlaces.card(el,planned.position,{title:'Geplantes Ziel'});}}
  if(u.standby)statusRow(dl,'Aktivierung','Bereitschaft · bis Feindkontakt oder eigenem Befehl');
  else if(u.pausedTurn===state.turn)statusRow(dl,'Aktivierung','Bis nächste Runde pausiert');
  else if(u.deferredTurn===state.turn)statusRow(dl,'Aktivierung','Zurückgestellt · kommt nochmals dran');
  unitStatusActions(u,el);
 }else{statusRow(dl,'Bevölkerung',c.population);statusRow(dl,'Nahrung',c.food);statusRow(dl,'Produktion',c.production);statusRow(dl,'Bauauftrag',c.queue?state.rules[c.queue]?.name||c.queue:'Keiner');}
}
function installStatusUI(){
 if(document.body.dataset.graphicsTest==='1')return;
 document.body.classList.add('compact-ui');
 const aside=document.querySelector('aside'),header=document.querySelector('header'),panels=new Map();
 const overlay=document.createElement('dialog');overlay.id='panelDialog';overlay.setAttribute('aria-labelledby','panelTitle');
 const close=btn('Schliessen · Esc',()=>overlay.close(),overlay);close.className='dialog-close';
 const title=text('h1','Spielmenü',overlay);title.id='panelTitle';
 const nav=document.createElement('nav');nav.className='panel-nav';nav.setAttribute('aria-label','Spielmenü');overlay.append(nav);
 const body=document.createElement('div');body.className='panel-body';overlay.append(body);document.body.append(overlay);
 const labels={games:'Partien',new:'Neue Partie',research:'Forschung',economy:'Haushalt',diplomacy:'Diplomatie',victory:'Siegwege',report:'Rundenbericht',display:'Darstellung',account:'Konto',actions:'Aktionen'};
 for(const [id,label] of Object.entries(labels)){const panel=document.createElement('section');panel.id='panel-'+id;panel.hidden=true;panels.set(id,panel);body.append(panel);const button=btn(label,()=>openPanel(id),nav);button.dataset.panel=id;}
 function move(id,panel){const node=$(id);if(node)panels.get(panel).append(node);}
 text('h2','Gespeicherte Partien',panels.get('games'));move('games','games');
 btn('Aktive Partien anzeigen',()=>list().catch(message),panels.get('games'));panels.get('games').append(showArchiveButton,archiveButton);
 const label=text('label','Schwierigkeit',panels.get('new'));label.append(difficulty);EpochalonNations.install(panels.get('new'));panels.get('new').append($('new'));
 text('p','Alle drei Siegwege sind aktiv: Weltherrschaft, Wissenschaftssieg und Diplomatiesieg. Sobald du einen davon erreichst, hast du gewonnen. Danach kannst du freiwillig weiterspielen.',panels.get('new'));
 text('p','Die neue Partie wird automatisch gespeichert. Bestehende Partien bleiben erhalten.',panels.get('new'));
 const researchHint=text('p','Wähle ein Forschungsziel, um die nächste Runde zu beginnen.',panels.get('research'));researchHint.hidden=true;
 const researchAdvice=text('section','',panels.get('research'));researchAdvice.id='researchAdvice';researchAdvice.hidden=true;
 move('research','research');move('report','report');
 panels.get('display').append($('grid').closest('label'),motionLabel,snapshotControls);
 text('p','Bewegung: WASD oder Pfeiltasten. Diagonal: Q/E nach Nordwest/Nordost, Y oder Z nach Südwest, C nach Südost. X stellt zurück; die Einheit kommt vor Rundenende erneut dran. Esc pausiert sie auf der Karte bis zur nächsten Runde. Freie Einheiten werden automatisch nacheinander aktiviert. Nach der letzten freien Einheit beginnt die nächste Runde automatisch. Ohne aktive Einheiten die Runde mit Enter oder der Schaltfläche starten. Mausrad zoomt; Ziehen verschiebt die Karte.',panels.get('display'));
 for(const node of [...header.children])if(node.matches('a:not(.brand),form'))panels.get('account').append(node);
 const actionContent=document.createElement('div');actionContent.id='selectionActions';panels.get('actions').append(actionContent);
 const empire=document.createElement('section');empire.id='empireStatus';aside.prepend(empire);
 const menu=btn('Spielmenü',()=>openPanel('games'),header);menu.id='menuButton';menu.setAttribute('aria-haspopup','dialog');
 const actions=btn('Aktionen',()=>openPanel('actions'),header);actions.id='actionsButton';actions.setAttribute('aria-haspopup','dialog');
 const centerUnit=btn('Zur Einheit · Pos1',()=>globalThis.EpochalonCenterActiveUnit(),header);centerUnit.id='centerUnitButton';centerUnit.setAttribute('aria-keyshortcuts','Home');centerUnit.title='Karte auf die ausgewählte eigene Einheit zentrieren; sonst zur ersten offenen Einheit springen. Zoom bleibt erhalten.';
 const research=btn('Forschung',()=>openPanel('research'),header);research.id='researchButton';research.setAttribute('aria-haspopup','dialog');
 for(const button of [menu,actions,research])button.setAttribute('aria-controls','panelDialog');
 header.append($('turn'),$('help'));
 const backgroundStatus=text('span','',header);backgroundStatus.id='backgroundTurnStatus';backgroundStatus.setAttribute('role','status');backgroundStatus.setAttribute('aria-live','polite');
 globalThis.EpochalonBackgroundStatus=value=>{backgroundStatus.textContent=value;refreshPanels();};
 $('turn').onclick=()=>send(state?.phase==='ai'?'continueTurn':'turn');
 let activePanel=null,lastDecision=null,loadingDecision=0,activationStamp=null,activationRound=null,activationAdvance=null;
 let autoRoundTimer=null,inputEpoch=0,pendingResearch=null;
 const researchSaving=()=>pendingResearch?.game===gameId;
 const productionCategories=new Map(),productionSearches=new Map(),productionFeedback=new Map();let viewedCity=null,productionRequest=null;
 const planningRegion=document.createElement('section');planningRegion.id='plannedOrders';aside.append(planningRegion);
 const planningLabels={move:'Bewegung',route:'Wegziel',embark:'Einschiffen',disembark:'Ausschiffen',wait:'Warten',pauseUnit:'Diese Runde pausieren',standbyUnit:'Bereitschaft',wakeUnit:'Bereitschaft beenden',work:'Arbeit',cancel:'Auftrag abbrechen',found:'Siedlung gründen',upgrade:'Aufwerten',setWorkList:'Arbeitsliste',setObservation:'Beobachtung',stopObservation:'Beobachtung beenden',airRecon:'Aufklärung',disband:'Einheit auflösen'};
 function renderPlans(){
  planningRegion.replaceChildren();const plan=planner?.current;
  if(!state||!plan?.entries.length){planningRegion.hidden=true;return;}planningRegion.hidden=false;
  text('h2','Runde '+plan.turn+' · vorgemerkt',planningRegion);text('p','Lokale Planung. Noch nicht ausgeführt oder gespeichert. Beim Neuladen geht sie verloren.',planningRegion);
  if(plan.reason)text('p',plan.reason,planningRegion);const list=document.createElement('ol');planningRegion.append(list);
  for(const entry of plan.entries){const row=text('li','#'+entry.unit+' · '+(planningLabels[entry.action]||entry.action)+(entry.params.name?' «'+entry.params.name+'»':''),list);if(entry.target)EpochalonPlaces.card(row,entry.target,{title:'Vorgemerktes Ziel'});const remove=btn('Entfernen',()=>planner.remove(entry.id),row);remove.setAttribute('aria-label','Vormerkung '+entry.id+' entfernen');remove.disabled=planner.running&&plan.entries[0]===entry;}
  if(state?.phase==='orders'){const resume=btn('Prüfen und ausführen',()=>planner.drain(true),planningRegion);resume.disabled=planner.running||busy;}
  if(planner.running)btn('Nach diesem Befehl anhalten',()=>planner.pause(),planningRegion);
  btn('Vormerkungen entfernen',()=>planner.clear(),planningRegion);
 }
 const tradeVisits=new Map();let tradeDialog=null,openingTrade=false;
 const tradeStorage='epochalon-trade-visits:'+(globalThis.location?.pathname||'')+':'+(document.body.dataset?.accountId||'');
 try{const saved=JSON.parse(globalThis.sessionStorage?.getItem(tradeStorage)||'[]');if(Array.isArray(saved))for(const pair of saved.slice(-512))if(Array.isArray(pair)&&pair.length===2&&pair.every(v=>typeof v==='string'&&v.length<200))tradeVisits.set(...pair);}catch(e){}
 function saveTradeVisits(){while(tradeVisits.size>512)tradeVisits.delete(tradeVisits.keys().next().value);try{globalThis.sessionStorage?.setItem(tradeStorage,JSON.stringify([...tradeVisits]));}catch(e){}}
 function tradeOffers(){return (state?.units||[]).filter(u=>u.owner===0&&u.arrivalTrade);}
 function tradeVisit(u){return gameId+':'+u.id;}
 function tradeSignature(u){const a=u.arrivalTrade;return a.from+':'+a.to;}
 function observeTradeArrivals(){
  if(!state)return;const offers=new Map(tradeOffers().map(u=>[tradeVisit(u),tradeSignature(u)]));let changed=false;
  for(const key of tradeVisits.keys())if(key.startsWith(gameId+':')&&!offers.has(key)){tradeVisits.delete(key);changed=true;}
  if(changed)saveTradeVisits();
  if(tradeDialog&&!modalSaving()&&(tradeDialog.game!==gameId||!offers.has(tradeDialog.visit)||offers.get(tradeDialog.visit)!==tradeDialog.signature)){
   const old=tradeDialog;tradeDialog=null;if($('dialogContent').children[0]===old.root&&$('dialog').open)$('dialog').close();
  }
 }
 function pendingTradeArrivals(){return tradeOffers().filter(u=>tradeVisits.get(tradeVisit(u))!==tradeSignature(u));}
 function showTradeArrival(id){
  const u=tradeOffers().find(u=>u.id===id);if(!u||state.phase!=='orders'||busy||modalSaving()||researchSaving()||requiredDecision())return false;
  if(overlay.open){if(activePanel!=='actions')return false;openingTrade=true;try{overlay.close();}finally{openingTrade=false;}}
  if(document.querySelector('dialog[open]')&&$('dialogContent').children[0]!==tradeDialog?.root)return false;
  const a=u.arrivalTrade,atGame=gameId,version=state.version,signature=tradeSignature(u),content=$('dialogContent');content.replaceChildren();const root=document.createElement('section');root.id='tradeArrival';content.append(root);
  tradeDialog={game:gameId,visit:tradeVisit(u),signature,root};tradeVisits.set(tradeVisit(u),signature);saveTradeVisits();
  text('h2','Händler in '+a.toName+' angekommen',root);text('p','Handelsroute von '+a.fromName+' nach '+a.toName+' einrichten?',root);
  text('p',a.income+' Geld pro Runde ab der nächsten regulären Abrechnung. Der Händler wird beim Einrichten der Route verbraucht.',root);
  if(!a.canCreate)text('p',a.reason||'Die Voraussetzungen sind noch nicht erfüllt.',root).setAttribute('role','status');
  const confirm=btn('Handelsroute einrichten',()=>{
   const current=tradeOffers().find(v=>v.id===id);if(atGame!==gameId||!current||tradeSignature(current)!==signature)return false;
   return submitModalCommand('trade',{unit:id,from:a.from,to:a.to,arrival:true},{expectedVersion:version,revalidate:()=>showTradeArrival(id)});
  },root);confirm.disabled=!a.canCreate;
  btn('Später',()=>$('dialog').close(),root);$('dialog').showModal();return true;
 }
 function presentTradeArrivals(){
  observeTradeArrivals();if(openingTrade||!state||loadingDecision||busy||researchSaving()||modalSaving()||state.phase!=='orders'||document.hidden||requiredDecision()||pendingCityCompletions().length||document.querySelector('dialog[open]')||globalThis.EpochalonPierTarget?.active())return false;
  const u=pendingTradeArrivals()[0];if(!u)return false;stopAutomaticRound();return showTradeArrival(u.id);
 }
 globalThis.EpochalonTradeArrival={show:showTradeArrival,pending:pendingTradeArrivals,present:presentTradeArrivals};
 const planner=globalThis.EpochalonOrderPlanning?.create({state:()=>state,game:()=>gameId,send:(action,params)=>send(action,params),error:()=>$('message').textContent,message,
  changed:()=>{renderPlans();selection();},
  blocked:manual=>!state||state.phase!=='orders'?'Rundenabschluss abwarten.':busy||researchSaving()||modalSaving()?'Laufenden Befehl abwarten.':requiredDecision()?'Zuerst Forschung oder Siegentscheidung abschliessen.':document.querySelector('dialog[open]')?'Zuerst den geöffneten Dialog abschliessen.':unloadTour?'Zuerst die Entladen-Auswahl beenden.':pendingCityCompletions().length?'Zuerst die Stadtmeldungen prüfen.':pendingTradeArrivals().length?'Zuerst die Händlerankunft prüfen.':!manual&&((state.report||[]).length||nearbyDanger())?'Neue Meldungen oder nahe Gegner: Vorplanung prüfen und ausdrücklich fortsetzen.':document.hidden?'Zur Spielseite zurückkehren.':null,
  completed:completion=>{if(completion)processCommandCompletion(...completion);}
 });
 globalThis.EpochalonPlanMapTarget=(unit,x,y)=>planner?.mapTarget(unit,x,y);
 globalThis.EpochalonPlannedUnit=id=>({count:planner?.current?.entries.filter(e=>e.unit===id).length||0,position:planner?.projected(id)});
 globalThis.EpochalonBackgroundRoundFinished=()=>planner?.drain();
 globalThis.EpochalonEnqueuePlannedModal=(action,params,origin)=>{if(origin.phase==='ai'&&origin.turn+1===state?.turn&&planner?.pending&&params.unit!==undefined)return planner.enqueue(action,params,true)||{blocked:true};};
 let pendingFeedback=null;const feedbackResults=new Map(),lockedButtons=new Map();
 const dialog=$('dialog'),priorShow=dialog.showModal;
 dialog.showModal=function(){const first=$('dialogContent').children[0];if(first&&!modalContexts.has(first))modalContexts.set(first,{game:gameId,phase:state?.phase,turn:state?.turn});return priorShow.call(dialog);};
 const feedbackLabel=action=>({createGroup:'Kampfverband',deployGroup:'Aufstellung',cancelGroup:'Kampfverband',budget:'Haushalt',disembark:'Ausschiffen',embark:'Einschiffen',found:'Siedlung',build:'Bauauftrag',cancelBuild:'Bauauftrag',cancelQueued:'Warteschlange',route:'Wegauftrag',groupRoute:'Verbandsweg',setWorkList:'Arbeitsliste',offerConference:'Konferenzvorschlag',vote:'Schwerpunkt',new:'Neue Partie',archive:'Partie',restoreArchive:'Partie'})[action]||'Änderung';
 function renderCommandFeedback(){
  const current=pendingFeedback?.game===gameId?pendingFeedback:null;
  const regions=[...panels].map(([id,node])=>[id,node]);if($('cityProduction'))regions.push(['city:'+viewedCity?.id,$('cityProduction')]);
  for(const [id,node] of regions){
   const result=feedbackResults.get(gameId+':'+id),pending=current?.region===id;
   let notice=node.querySelector('#commandFeedback-'+id.replace(':','-'));
   if(pending||result){if(!notice){notice=text('p','',node);node.prepend(notice);notice.id='commandFeedback-'+id.replace(':','-');notice.className='command-feedback';notice.setAttribute('role','status');}notice.textContent=pending?'Wird gespeichert …':result;}
   if(pending)for(const control of node.querySelectorAll('button,input,select,textarea')){if(!lockedButtons.has(control))lockedButtons.set(control,control.disabled);control.disabled=true;}
  }
 }
 globalThis.EpochalonBeginCommandFeedback=action=>{
  if(pendingFeedback)return null;
  const region=$('dialog').open&&$('cityProduction')?'city:'+viewedCity?.id:overlay.open?activePanel:null;
  $('message').textContent='';if($('panelMessage'))$('panelMessage').textContent='';
  const request={game:gameId,region,label:feedbackLabel(action),message:''};pendingFeedback=request;refreshPanels();renderCommandFeedback();return request;
 };
 globalThis.EpochalonEndCommandFeedback=(request,success)=>{
  if(!request||pendingFeedback!==request)return;
  pendingFeedback=null;for(const [button,disabled] of lockedButtons)button.disabled=disabled;lockedButtons.clear();
  if(gameId===request.game){if(request.region)feedbackResults.set(gameId+':'+request.region,success==='queued'?'Für die nächste Runde vorgemerkt.':success?'Gespeichert.':$('message').textContent!==request.message?$('message').textContent:'Speichern fehlgeschlagen. Bitte die Eingaben prüfen.');refreshPanels();renderCommandFeedback();}
 };
 globalThis.EpochalonAfterModalCommand=()=>{restoreModalSubmission();promptRequiredDecision();presentCityCompletions();presentTradeArrivals();void planner?.drain();};
 function cityProductionKey(c){return gameId+':'+c.id;}
 function openCitySettings(c){suppressCompletions=true;try{$('dialog').close();selected={city:c.id};openPanel('actions');}finally{suppressCompletions=false;}}
 async function cityProductionCommand(c,action,params){
  if(busy||modalSaving()||productionRequest?.game===gameId)return false;const request={game:gameId,city:c.id};productionRequest=request;productionFeedback.set(cityProductionKey(c),'');
  try{
   if(action==='build')return await submitModalCommand(action,{city:c.id,...params},{expectedVersion:state.version,restore:recovery=>{
    const current=state?.cities.find(city=>city.owner===0&&city.id===c.id);if(!current){message('Der Ort ist nicht mehr für deine Verwaltung verfügbar.');return;}
    productionFeedback.set(cityProductionKey(current),recovery.error);city(current);($('cityProductionSearch')||$('cityProductionCategory'))?.focus();
   }});
   return await send(action,{city:c.id,...params});
  }finally{if(productionRequest===request)productionRequest=null;}
 }
 function cityProductionPanel(c){
  const viewGame=gameId,viewVersion=state.version;
  const command=(action,params)=>{if(viewGame!==gameId||viewVersion!==state.version||viewedCity?.game!==viewGame||viewedCity.id!==c.id)return;return cityProductionCommand(c,action,params);};
  const panel=document.createElement('section');panel.id='cityProduction';panel.className='city-production city-card';panel.tabIndex=-1;panel.setAttribute('aria-label','Bauen und Ausbilden');text('h2','Bauen und Ausbilden',panel);
  const allowed=c.owner===0&&state.phase==='orders'&&!state.victory?.paused;
  const project=state.victory?.project,spaceActive=!!project?.active&&project.city===c.id;
  const waiting=c.pendingBuilds||[],used=(c.queue?1:0)+waiting.length,capacity=c.queueCapacity||1;
  text('p',`Produktion: ${c.production??0}/Runde · Aufträge: ${used}/${capacity}`,panel);
  const orders=document.createElement('div');orders.className='city-order-columns';panel.append(orders);
  const current=document.createElement('section');current.id='cityCurrentOrders';current.className='city-order-card';orders.append(current);text('h3','Aktuelle Aufträge',current);
  const next=document.createElement('section');next.id='cityNextOrders';next.className='city-order-card';orders.append(next);text('h3','Nächste Aufträge',next);
  if(c.queue){const r=state.rules[c.queue];text('h4','Aktuell: '+(r?.name||c.queue),current);
   orderProgress(current,'Fortschritt des aktuellen Bauauftrags',(c.progress??0)+(c.progressFraction??0)/10000,r?.cost);
   if(Number.isFinite(c.remainingTurns)&&!c.queueReason&&!spaceActive)text('p','Ungefähr '+c.remainingTurns+' Runden übrig',current);
   const cancel=btn('Aktuellen Bauauftrag abbrechen',()=>command('cancelBuild',{}),current);cancel.disabled=!allowed;
  }else text('p','Kein aktiver Bauauftrag.',current);
  if(c.queueReason)text('p',c.queueReason,current).className='city-warning';
  const stage=project?.city===c.id?state.victory?.stages?.[project.stage]:null;
  if(stage){text('h4','Forschungsstation im All: '+stage.name,current);orderProgress(current,'Fortschritt der Raumstationsstufe',(project.progress??0)+(project.fraction??0)/10000,stage.cost);text('p',project.reason||(!project.active?'Projekt pausiert':'Stufe '+(project.stage+1)+' von '+state.victory.stages.length),current);}
  if(waiting.length){text('p','Warteschlange · '+waiting.length+' Aufträge',next);const list=document.createElement('ol');next.append(list);waiting.forEach((id,index)=>{const r=state.rules[id],row=text('li',(r?.name||id)+' · Wartet auf Beginn'+(r?.cost?' · '+r.cost+' Produktion':''),list);const remove=btn('Auftrag '+(index+1)+' entfernen',()=>command('cancelQueued',{index}),row);remove.disabled=!allowed;});}else text('p','Keine weiteren Aufträge vorgemerkt.',next);
  if(spaceActive)text('p','Die örtliche Produktion fliesst in das Raumstationsprojekt. Normale Bauaufträge sind währenddessen gesperrt.',panel);
  if(used>=capacity)text('p','Die Warteschlange ist voll. Entferne einen wartenden Auftrag, um einen anderen einzureihen.',panel);
  const options=(c.options||[]).filter(r=>cityProductionCategory(r)!==null&&(r.type!=='B'||(r.id!==c.queue&&!waiting.includes(r.id))));
  const advisor=text('section','',panel);advisor.id='cityAdvisor';const recommendation=EpochalonAdvisors.render(advisor,'city',c,options);
  const groups=cityProductionCategories.filter(([key])=>options.some(r=>cityProductionCategory(r)===key));
  if(groups.length){
   const filters=document.createElement('div');filters.className='city-build-filters';panel.append(filters);
   const label=text('label','Baukategorie',filters),select=document.createElement('select');select.id='cityProductionCategory';label.append(select);
   const all=text('option','Alle Kategorien ('+options.length+')',select);all.value='all';
   for(const family of ['Einheiten','Gebäude']){const group=document.createElement('optgroup');group.label=family;for(const [key,name,parent] of groups)if(parent===family){const n=options.filter(r=>cityProductionCategory(r)===key).length;const option=text('option',name+' ('+n+')',group);option.value=key;}if(group.children.length)select.append(group);}
   const remembered=productionCategories.get(cityProductionKey(c));select.value=remembered==='all'||groups.some(([key])=>key===remembered)?remembered:'all';
   const searchLabel=text('label','Bauauftrag suchen',filters),search=document.createElement('input');search.id='cityProductionSearch';search.type='search';search.placeholder='Gebäude oder Einheit';search.value=productionSearches.get(cityProductionKey(c))||'';searchLabel.append(search);
   const choices=document.createElement('div');choices.id='cityBuildOptions';choices.className='production-options';panel.append(choices);
   const draw=()=>{choices.replaceChildren();productionCategories.set(cityProductionKey(c),select.value);
    for(const family of ['Einheiten','Gebäude']){
     const categories=groups.filter(([, ,parent])=>parent===family).map(([key])=>key);
     const matches=options.filter(r=>categories.includes(cityProductionCategory(r))&&(select.value==='all'||cityProductionCategory(r)===select.value)&&r.name.toLocaleLowerCase('de-CH').includes(search.value.trim().toLocaleLowerCase('de-CH')));
     if(!matches.length)continue;matches.sort((a,b)=>categories.indexOf(cityProductionCategory(a))-categories.indexOf(cityProductionCategory(b))||a.name.localeCompare(b.name,'de-CH'));
     const section=document.createElement('section');section.className='production-category';const label=family==='Gebäude'?'Bauwerke':family;text('h3',label,section);const cards=document.createElement('div');cards.className='production-cards';cards.setAttribute('role','table');cards.setAttribute('aria-label',label);section.append(cards);
     const headings=document.createElement('div');headings.className='production-row-heading';headings.setAttribute('role','row');cards.append(headings);
     for(const [label,description] of [['Name','Name'],['Prod.','Produktionskosten'],['A','Angriff'],['V','Verteidigung'],['B','Bewegung'],['Aktion','Bauaktion']]){const heading=text('span',label,headings);heading.setAttribute('role','columnheader');heading.title=description;heading.setAttribute('aria-label',description);}
     for(const r of matches){const card=document.createElement('article');card.className='production-choice';card.setAttribute('role','row');if(recommendation?.target===r.id){card.classList.add('advisor-recommended');card.title='Empfehlung: '+recommendation.name;card.setAttribute('aria-describedby','cityAdvisor');}
      const nameCell=document.createElement('div');nameCell.className='production-name';nameCell.setAttribute('role','cell');card.append(nameCell);const name=text('h4',r.name,nameCell);name.title=r.name;
      if(r.op==='settler'){const extra=text('small',' · zusätzlich 1 Bevölkerung',nameCell);extra.className='production-extra';nameCell.title=r.name+' · zusätzlich 1 Bevölkerung';}
      if(r.powerDemand){const extra=text('small',` · Energiebedarf: ${r.powerDemand}`,nameCell);extra.className='production-extra';nameCell.title=(nameCell.title||r.name)+extra.textContent;}
      const unit=['Z','M'].includes(r.type);
      for(const [value,label] of [[r.cost,'Produktion'],[unit?(r.attack??0):'—','Angriff'],[unit?(r.defense??0):'—','Verteidigung'],[unit?(r.speed??0)/6:'—','Bewegung']]){const cell=text('span',value,card);cell.className='production-number';cell.setAttribute('role','cell');cell.setAttribute('aria-label',label+': '+value);}
      const action=document.createElement('div');action.className='production-action';action.setAttribute('role','cell');card.append(action);
      const button=btn(used?'Einreihen':'Bauen / ausbilden',()=>command('build',{type:r.id}),action);button.setAttribute('aria-label',r.name+': '+button.textContent);button.disabled=!allowed||spaceActive||used>=capacity;cards.append(card);
     }choices.append(section);
    }
    if(!choices.children.length)text('p','Keine passenden Bauaufträge in dieser Kategorie.',choices);
   };select.onchange=draw;search.oninput=()=>{productionSearches.set(cityProductionKey(c),search.value);draw();};draw();
  }else text('p','Zurzeit sind keine weiteren Bauaufträge verfügbar. Forschung und örtliche Voraussetzungen bestimmen die Auswahl.',panel);
  const feedback=text('p',productionFeedback.get(cityProductionKey(c))||'',panel);feedback.id='cityProductionFeedback';feedback.setAttribute('role','status');
  btn('Weitere Stadteinstellungen',()=>openCitySettings(c),panel);return panel;
 }
 const completionSeen=new Set(),completionEntryCache=new WeakMap();let completionTourGame=null,completionDialogGame=null,suppressCompletions=false;
 const completionStorageKey='epochalon-city-completions:'+(globalThis.location?.pathname||'');
 try{const saved=JSON.parse(globalThis.sessionStorage?.getItem(completionStorageKey)||'[]');if(Array.isArray(saved))for(const key of saved.slice(-512))if(typeof key==='string'&&key.length<200)completionSeen.add(key);}catch(e){}
 function cityCompletionEntries(c){
  if(!state||c.owner!==0)return [];
  const chronicle=Array.isArray(c.chronicle)?c.chronicle:[],cached=completionEntryCache.get(c);
  if(cached&&cached.game===gameId&&cached.turn===state.turn&&cached.id===c.id&&cached.chronicle===chronicle&&cached.length===chronicle.length)return cached.entries;
  const entries=chronicle.flatMap((entry,index)=>entry?.turn===state.turn-1&&typeof entry.id==='string'?[{city:c,id:entry.id,index,turn:entry.turn,key:[gameId,c.id,index,entry.turn,entry.id].join(':')}]:[]);
  completionEntryCache.set(c,{game:gameId,turn:state.turn,id:c.id,chronicle,length:chronicle.length,entries});return entries;
 }
 function pendingCityCompletions(){
  return (state?.cities||[]).flatMap(cityCompletionEntries).filter(e=>!completionSeen.has(e.key)).sort((a,b)=>a.city.id-b.city.id||a.index-b.index);
 }
 function acknowledgeCityCompletions(entries){
  for(const entry of entries)completionSeen.add(entry.key);
  while(completionSeen.size>512)completionSeen.delete(completionSeen.values().next().value);
  try{globalThis.sessionStorage?.setItem(completionStorageKey,JSON.stringify([...completionSeen]));}catch(e){}
 }
 globalThis.EpochalonCityCompletionLabel=c=>cityCompletionEntries(c).map(e=>(state.rules[e.id]?.name||e.id)+' fertig.').join(' · ');
 city=function(c){
  const same=viewedCity?.game===gameId&&viewedCity?.id===c.id&&$('cityDashboard');
  const detailState=same?[...$('dialogContent').querySelectorAll('details')].map(n=>[n.id,n.open]):[];
  const scrollState=same?['cityBuildingInventory','cityBuildOptions'].map(id=>[id,$(id)?.scrollTop||0]):[];
  renderCityDashboard(c);viewedCity={game:gameId,id:c.id,version:state.version};if(c.owner!==0)return;
  const panel=cityProductionPanel(c);$('cityWorkColumn').prepend(panel);
  for(const [id,open] of detailState)if($(id))$(id).open=open;
  for(const [id,scroll] of scrollState)if($(id))$(id).scrollTop=scroll;
  const entries=cityCompletionEntries(c);if(!entries.length)return;
  acknowledgeCityCompletions(entries);completionDialogGame=gameId;
  const notice=document.createElement('section');notice.className='city-completion';notice.setAttribute('role','status');text('h2',entries.length===1?'Bauauftrag abgeschlossen':'Bauaufträge abgeschlossen',notice);
  for(const entry of entries)text('p',(state.rules[entry.id]?.name||entry.id)+' wurde fertiggestellt.',notice);
  btn('Nächsten Bau wählen',()=>{panel.scrollIntoView?.({behavior:reducedMotion?'auto':'smooth',block:'start'});($('cityProductionCategory')||panel).focus();},notice);
  if(pendingCityCompletions().length)btn('Nächste fertige Stadt anzeigen',()=>$('dialog').close(),notice);
  $('cityDashboardHeader').after(notice);
 };
 function presentCityCompletions(){
  if(!state){completionTourGame=null;return false;}
  if(completionTourGame!==null&&completionTourGame!==gameId)completionTourGame=null;
  if(suppressCompletions||loadingDecision||researchSaving()||modalSaving()||state.phase!=='orders'||document.hidden||requiredDecision()||document.querySelector('dialog[open]')||globalThis.EpochalonPierTarget?.active())return false;
  const pending=pendingCityCompletions();
  if(!pending.length){
   if(completionTourGame===gameId){completionTourGame=null;activateNextUnit(true);render();focusMap();}
   return false;
  }
  stopAutomaticRound();completionTourGame=gameId;
  const c=pending[0].city;selected={city:c.id};
  const width=app?.screen?.width||$('map').clientWidth,height=app?.screen?.height||$('map').clientHeight;if(width&&height)origin={x:width/2-(mapFocusX(c.x,width)+.5)*128*zoom,y:height/2-(c.y+.5)*128*zoom};
  city(c);render();return true;
 }
 function stopAutomaticRound(explain=false){
  if(autoRoundTimer===null)return;clearTimeout(autoRoundTimer);autoRoundTimer=null;
  if(explain)message('Automatischer Rundenwechsel angehalten. Mit «Nächste Runde» fortfahren.');
 }
 function nearbyDanger(){
  if(!state)return false;
  const slot=state.civs[0].slot??0;
  return state.units.some(enemy=>enemy.owner!==slot&&enemy.definition?.attack>0&&
   !(state.victory?.community?.members?.includes(slot)&&state.victory.community.members.includes(enemy.owner))&&
   !(state.diplomacy?.embassies||[]).some(e=>e.usable&&[e.a,e.b].includes(slot)&&[e.a,e.b].includes(enemy.owner))&&
   !(state.conferences||[]).some(c=>c.status==='active'&&c.members.includes(slot)&&c.members.includes(enemy.owner))&&
   [...state.units,...state.cities].some(own=>own.owner===slot&&mapDistance(own,enemy)<=1));
 }
 function automaticRoundAllowed(){
  return !!state&&state.phase==='orders'&&!unloadTour&&!busy&&!planner?.pending&&!planner?.running&&!requiredDecision()&&!activationQueue().length&&!pendingCityCompletions().length&&!pendingTradeArrivals().length&&!document.hidden&&!document.querySelector('dialog[open]')&&!(state.report||[]).length&&!nearbyDanger();
 }
 globalThis.EpochalonInputEpoch=()=>inputEpoch;
 function cameraUnit(){const units=state?.units||[],current=units.find(u=>u.owner===0&&u.id===selected?.unit);if(current)return current;const queue=state?.activation?.queue||[];if(!queue.length)return null;const own=new Map(units.filter(u=>u.owner===0).map(u=>[u.id,u]));for(const id of queue)if(own.has(id))return own.get(id);return null;}
 globalThis.EpochalonCenterActiveUnit=()=>{
  if(document.querySelector('dialog[open]'))return false;
  const unit=cameraUnit(),width=app?.screen?.width||$('map').clientWidth,height=app?.screen?.height||$('map').clientHeight;if(!unit||!width||!height)return false;
  inputEpoch++;stopAutomaticRound();selected={unit:unit.id};origin={x:width/2-(mapFocusX(unit.x,width)+.5)*128*zoom,y:height/2-(unit.y+.5)*128*zoom};
  const preserve=globalThis.EpochalonPreserveInspection;globalThis.EpochalonPreserveInspection=true;try{render();}finally{globalThis.EpochalonPreserveInspection=preserve;}focusMap();return true;
 };
 globalThis.EpochalonSelectStack=selection=>{
  if(!state||busy)return false;
  const target=selection.unit?state.units.find(u=>u.id===selection.unit&&u.owner===0):state.cities.find(c=>c.id===selection.city&&c.owner===0);if(!target)return false;
  inputEpoch++;stopAutomaticRound();selected=selection;render();focusMap();return true;
 };
 function processCommandCompletion(action,params,previous){
  stopAutomaticRound();
  const members=state?.groups?.find(g=>g.units.includes(params.unit))?.units||[];const unitAction=previous.queue.some(id=>id===params.unit||(params.units||[]).includes(id)||members.includes(id));
  if(!unitAction||action==='wait'||previous.game!==gameId||previous.turn!==state?.turn||previous.version===state.version||previous.input!==inputEpoch)return;
  if(!automaticRoundAllowed()){
   if(requiredDecision()){promptRequiredDecision(true);return;}
   if(!document.hidden&&!requiredDecision()&&!document.querySelector('dialog[open]')){
    if(state.report?.length)openPanel('report');
    else if(nearbyDanger())message('Automatischer Rundenwechsel wegen naher fremder Kampfeinheiten angehalten. Mit «Nächste Runde» fortfahren.');
   }
   return;
  }
  const next={game:gameId,turn:state.turn,version:state.version,input:inputEpoch};
  message('Einheiten erledigt. Die nächste Runde startet automatisch …');
  autoRoundTimer=setTimeout(async()=>{
   autoRoundTimer=null;
   if(next.game!==gameId||next.turn!==state?.turn||next.version!==state.version||next.input!==inputEpoch||!automaticRoundAllowed()){
    if(next.game===gameId&&state)message('Automatischer Rundenwechsel angehalten. Mit «Nächste Runde» fortfahren.');return;
   }
   await send('turn');
   if(next.game===gameId&&!document.hidden&&state?.report?.length&&!requiredDecision()&&!document.querySelector('dialog[open]'))openPanel('report');
  },350);
 }
 globalThis.EpochalonCommandCompleted=(action,params,previous)=>{presentTradeArrivals();planner?.notify(action,params,previous);if(!planner?.running)processCommandCompletion(action,params,previous);};
 for(const event of ['pointerdown','wheel','keydown'])document.addEventListener(event,()=>{inputEpoch++;stopAutomaticRound(true);},{capture:true,passive:event==='wheel'});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){inputEpoch++;stopAutomaticRound(true);}else presentCityCompletions();presentTradeArrivals();});
 globalThis.addEventListener?.('blur',()=>{inputEpoch++;stopAutomaticRound(true);});
 function activationQueue(){return state?.activation?.queue?.filter(id=>state.units.some(u=>u.owner===0&&u.id===id))||[];}
 let unloadTour=null;
 function unloadCarrier(id){return state?.units.find(u=>u.owner===0&&u.id===id&&!u.aboard&&!u.transit&&['ship','train'].includes(u.definition?.op||state.rules?.[u.type]?.op));}
 function finishUnload(){const carrier=unloadTour&&unloadCarrier(unloadTour.carrier);unloadTour=null;if(carrier)selected={unit:carrier.id};activationStamp=[gameId,state?.turn,state?.version].join(':');activationRound=[gameId,state?.turn].join(':');return carrier;}
 function activateUnload(){
  if(!unloadTour)return null;
  if(unloadTour.game!==gameId||unloadTour.turn!==state?.turn||state?.phase!=='orders'||!unloadCarrier(unloadTour.carrier)){unloadTour=null;return null;}
  if(unloadTour.current!==null&&selected?.unit!==unloadTour.current){unloadTour=null;return null;}
  const advance=activationAdvance,u=state.units.find(u=>u.id===unloadTour.current);
  if(advance?.unit===unloadTour.current&&advance.game===gameId&&advance.version!==state.version&&unloadTour.handled!==state.version&&u){
   if(advance.action==='standbyUnit'&&u.standby||advance.action==='pauseUnit'&&u.pausedTurn===state.turn){unloadTour.ids.shift();unloadTour.handled=state.version;}
   else if(advance.action==='wait'&&u.deferredTurn===state.turn&&u.deferredOrder!==advance.order){unloadTour.ids.push(unloadTour.ids.shift());unloadTour.handled=state.version;}
  }
  unloadTour.ids=unloadTour.ids.filter(id=>state.units.some(u=>u.owner===0&&u.id===id&&u.aboard===unloadTour.carrier&&!u.transit));
  if(!unloadTour.ids.length){const previous=selected?.unit;const carrier=finishUnload();message('Entladen-Auswahl abgeschlossen.');return previous!==carrier?.id;}
  const id=unloadTour.ids[0],changed=selected?.unit!==id;unloadTour.current=id;selected={unit:id};
  if(changed){const carrier=unloadCarrier(unloadTour.carrier),width=app?.screen?.width||$('map').clientWidth,height=app?.screen?.height||$('map').clientHeight;if(width&&height)origin={x:width/2-(mapFocusX(carrier.x,width)+.5)*128*zoom,y:height/2-(carrier.y+.5)*128*zoom};}return changed;
 }
 globalThis.EpochalonUnload={
  start(id,snapshot){
   if(!state||busy||modalSaving()||state.phase!=='orders'||requiredDecision()||state.victory?.paused||snapshot.game!==gameId||snapshot.version!==state.version||selected?.unit!==id||!unloadCarrier(id))return false;
   if(document.querySelector('dialog[open]')&&!(overlay.open&&activePanel==='actions'))return false;
   const ids=state.units.filter(u=>u.owner===0&&u.aboard===id&&!u.transit).map(u=>u.id).sort((a,b)=>a-b);if(!ids.length)return false;
   inputEpoch++;stopAutomaticRound();unloadTour={game:gameId,turn:state.turn,carrier:id,ids,current:null,handled:null};if(overlay.open)overlay.close();render();focusMap();message('Entladen: Ausschiffen wählen oder normal an Land ziehen. «Nächste geladene Einheit» überspringt einen Passagier.');return true;
  },
  controls(u,el){
   const snapshot={game:gameId,version:state.version};
   if(unloadCarrier(u.id)&&state.units.some(p=>p.owner===0&&p.aboard===u.id&&!p.transit)){const b=unitActionButton('shift+t','Entladen',()=>EpochalonUnload.start(u.id,snapshot),el);b.disabled=state.phase!=='orders'||!!state.victory?.paused;b.title='Geladene Einheiten nacheinander zum Aussteigen auswählen.';}
   if(unloadTour?.game===gameId&&unloadTour.current===u.id){
    text('p','Entladen: noch '+unloadTour.ids.length+' geladene Einheiten in der Auswahl.',el);
    const next=unitActionButton(null,'Nächste geladene Einheit',()=>{if(snapshot.game!==gameId||snapshot.version!==state?.version||busy||unloadTour?.current!==u.id)return false;unloadTour.ids.shift();unloadTour.current=null;render();focusMap();},el);next.title='Diese Einheit bleibt an Bord. Die nächste geladene Einheit auswählen.';
    unitActionButton(null,'Entladen beenden',()=>{if(snapshot.game!==gameId||snapshot.version!==state?.version||busy||!unloadTour)return false;finishUnload();render();focusMap();},el);
   }
  },
  remaining(id){return unloadTour?.current===id?unloadTour.ids.length:null;},
  get active(){return !!unloadTour;}
 };
 function focusMap(){if(!document.querySelector('dialog[open]'))app?.canvas?.focus({preventScroll:true});}
 function activateNextUnit(force=false){
  if(!state){unloadTour=null;activationStamp=null;activationRound=null;return false;}
  if(state.phase!=='orders'){unloadTour=null;return false;}if(state.victory?.paused)return false;
  const unloading=activateUnload();if(unloading!==null)return unloading;
  if(!state.activation)return false;
  const stamp=[gameId,state.turn,state.version].join(':'),round=[gameId,state.turn].join(':');
  if(!force&&activationStamp===stamp)return false;
  const newRound=activationRound!==round;activationStamp=stamp;activationRound=round;
  if(!force&&globalThis.EpochalonPreserveInspection)return false;
  const queue=activationQueue(),advance=activationAdvance,target=advance&&state.units.find(u=>u.id===advance.unit);
  const deferred=advance&&advance.game===gameId&&advance.turn===state.turn&&state.version!==advance.version&&target&&(advance.action==='wait'?target.deferredTurn===state.turn&&target.deferredOrder!==advance.order:advance.action==='standbyUnit'?target.standby:advance.action==='wakeUnit'?!target.standby:target.pausedTurn===state.turn);
  if(!force&&!newRound&&!deferred&&(selected?.city||queue.includes(selected?.unit)))return false;
  const id=queue[0],changed=selected?.unit!==id||!!selected?.city;
  selected=id?{unit:id}:null;
  if(changed&&id){const u=state.units.find(u=>u.id===id),width=app?.screen?.width||$('map').clientWidth,height=app?.screen?.height||$('map').clientHeight;if(width&&height)origin={x:width/2-(mapFocusX(u.x,width)+.5)*128*zoom,y:height/2-(u.y+.5)*128*zoom};}
  return changed;
 }
 function requiredDecision(){
  if(!state||state.phase!=='orders')return null;
  if(state.victory?.paused)return {kind:'victory',key:[gameId,'victory',state.victory.result?.turn,state.victory.result?.winner,state.victory.result?.type].join(':')};
  if(researchSaving())return null;
  const c=state.civs[0];
  if(!c.active&&state.choices.length)return {kind:'research',key:[gameId,'research',[...c.done].sort().join(','),state.choices.map(n=>n.id).sort().join(',')].join(':')};
  return null;
 }
 function promptRequiredDecision(force=false){
  if(globalThis.EpochalonPierTarget?.active())return false;
  if(loadingDecision||modalSaving())return false;
  const decision=requiredDecision();
  if(!decision){if(!state||state.civs[0].active||!state.choices.length)lastDecision=null;return false;}
  if(!force&&lastDecision===decision.key)return false;
  // Planungs-/Hilfedialoge erhalten ihre Eingaben. Die Pflichtwahl folgt beim Schliessen.
  if($('dialog').open){if(decision.kind==='victory')lastDecision=decision.key;return false;}
  lastDecision=decision.key;
  if(decision.kind==='research')openPanel('research');
  else{const el=$('dialogContent');el.replaceChildren();victoryDecision(el);$('dialog').showModal();}
  return true;
 }
 function openPanel(id){
  stopAutomaticRound();
  activePanel=id;for(const [key,panel] of panels)panel.hidden=key!==id;
  for(const button of nav.children)button.setAttribute('aria-current',button.dataset.panel===id?'page':'false');
  title.textContent=labels[id];if(id==='new')void EpochalonNations.load();
  if(!overlay.open)overlay.showModal();refreshPanels();close.focus();
 }
 function refreshPanels(){
  EpochalonNations.refresh();
  for(const [id,target] of [['economy','economy'],['diplomacy','diplomacy'],['conferences','diplomacy'],['victory','victory']])move(id,target);
  const hasGame=!!state;
  centerUnit.disabled=!cameraUnit();
  for(const button of nav.children)button.disabled=(!hasGame&&['research','economy','diplomacy','victory','report','actions'].includes(button.dataset.panel))||(researchSaving()&&button.dataset.panel==='research');
  actions.disabled=!hasGame||(!selected&&state.phase!=='ai');actions.textContent=selected?.city?'Ortsverwaltung':'Einheitenaktionen';research.disabled=!hasGame||researchSaving();
  research.textContent=researchSaving()?'Forschung wird gespeichert …':state&&!state.civs[0].active&&state.choices.length?'Forschung wählen':'Forschung';
  research.classList.toggle('needs-attention',!!state&&!researchSaving()&&!state.civs[0].active&&state.choices.length>0);
  researchHint.hidden=researchSaving()||!state||!!state.civs[0].active||!state.choices.length;
  if(overlay.open&&activePanel==='research'&&!researchSaving()){const advice=EpochalonAdvisors.render(researchAdvice,'research');for(const b of $('research').querySelectorAll('button')){const match=state?.choices?.find(n=>n.id===advice?.target&&n.name===b.textContent);b.classList.toggle('advisor-recommended',!!match);if(match)b.setAttribute('aria-describedby','researchAdvice');else b.removeAttribute?.('aria-describedby');}}else researchAdvice.hidden=true;
  const backgroundRunning=typeof completePendingTurn==='function'&&completePendingTurn.task?.game===gameId;
  backgroundStatus.textContent=researchSaving()?'Forschung «'+pendingResearch.name+'» wird gespeichert …':pendingFeedback?.game===gameId?pendingFeedback.label+' wird gespeichert …':backgroundRunning?'Runde läuft im Hintergrund …':'';
  $('turn').disabled=!hasGame||!!state?.victory?.paused||backgroundRunning||researchSaving();
  $('turn').textContent=backgroundRunning?'Runde läuft …':state?.phase==='ai'?'Runde fortsetzen':'Nächste Runde ↵';
  archiveButton.disabled=!hasGame;
  empire.replaceChildren();text('h2','Dein Reich',empire);
  if(!state){text('p','Öffne das Spielmenü, um eine Partie zu laden oder neu zu beginnen.',empire);$('stats').textContent='Epochalon';selection();renderPlans();return;}
  if(state.test?.enabled)text('p','TESTPARTIE · '+state.test.label,empire);
  const c=state.civs[0],cities=state.cities.filter(city=>city.owner===0),dl=document.createElement('dl');empire.append(dl);if(c.nationName)statusRow(dl,'Nation',c.nationName);
  statusRow(dl,'Vermögen',c.money+' Geld');statusRow(dl,'Jahr seit Spielbeginn',state.turn);statusRow(dl,'Runde',state.turn);
  statusRow(dl,'Epoche',state.eras?.[c.era]||'Frühzeit');statusRow(dl,'Bevölkerung',cities.reduce((sum,city)=>sum+city.population,0));statusRow(dl,'Orte',cities.length);
  statusRow(dl,'Wissen',c.knowledge);statusRow(dl,'Kultur',c.culture);
  if(state.activation)statusRow(dl,'Einheiten offen',activationQueue().length);
  statusRow(dl,'Forschung',researchSaving()?pendingResearch.name+' · wird gespeichert':c.active?`${c.active} · ${c.knowledge}/${8+4*(Number(c.active.slice(1))||0)}`:state.choices.length?'Ziel wählen':'Abgeschlossen');
  $('stats').textContent='Runde '+state.turn;
  selection();
  if(activePanel==='actions'&&overlay.open){selectionActions(actionContent);if(!actionContent.children.length)text('p','Die bisherige Auswahl ist nicht mehr vorhanden. Wähle erneut auf der Karte.',actionContent);if(state.phase==='ai')btn('Unterbrochene Runde fortsetzen',()=>send('continueTurn'),actionContent);}
  renderPlans();
 }
 // Die Dialogfelder bleiben an ihrem Platz, auch wenn Karte oder Spielstand neu gezeichnet werden.
 const priorRender=render;render=function(){
  const activationChanged=activateNextUnit();
  const economy=$('economy'),draft=overlay.open&&activePanel==='economy'?[...economy.querySelectorAll('input')].map(input=>input.value):null;
  const editing=draft&&economy.contains(document.activeElement)?[...economy.querySelectorAll('input')].indexOf(document.activeElement):-1;
  globalThis.EpochalonPlaces?.refresh();globalThis.EpochalonDialogs?.refresh();observeTradeArrivals();priorRender();refreshPanels();globalThis.EpochalonPierTarget?.refresh();globalThis.EpochalonMapContext?.refresh();
  if(viewedCity&&$('dialog').open&&!$('testTools')&&viewedCity.game===gameId&&viewedCity.version!==state?.version){
   const c=state?.cities.find(c=>c.id===viewedCity.id&&c.owner===0);
   if(!requiredDecision()){
    if(c){const scroll=$('dialog').scrollTop,editing=$('cityProduction')?.contains(document.activeElement),focus=document.activeElement?.id,caret=document.activeElement?.selectionStart;city(c);$('dialog').scrollTop=scroll;if(editing){const input=$(focus)||$('cityProductionCategory');input?.focus();if(Number.isFinite(caret))input?.setSelectionRange?.(caret,caret);}}
    else{viewedCity=null;$('dialog').close();message('Dieser Ort ist nicht mehr für deine Verwaltung verfügbar.');}
   }
  }
  if(draft){const inputs=[...$('economy').querySelectorAll('input')];inputs.forEach((input,i)=>{if(draft[i]!==undefined)input.value=draft[i];});if(editing>=0)inputs[editing]?.focus();}
  if(activationChanged&&overlay.open&&activePanel==='actions')overlay.close();
  promptRequiredDecision();
  presentCityCompletions();presentTradeArrivals();
  globalThis.EpochalonCityScene?.refresh();
  renderCommandFeedback();if(activationChanged)focusMap();
  globalThis.EpochalonPierTarget?.draw();
 };
 const priorLoad=load;load=async function(id){globalThis.EpochalonPlaces?.cancel();globalThis.EpochalonDialogs?.cancel();unloadTour=null;stopAutomaticRound();let result;loadingDecision++;completionTourGame=null;try{if((completionDialogGame!==null||viewedCity)&&$('dialog').open)$('dialog').close();result=await priorLoad(id);}finally{loadingDecision--;}if(result!==false&&state&&gameId===id){activateNextUnit(true);if(overlay.open)overlay.close();render();promptRequiredDecision(true);}else refreshPanels();return result;};
 const priorList=list;list=async function(){await priorList();refreshPanels();};
 const priorNew=$('new').onclick;$('new').onclick=async()=>{
  if(busy||modalSubmission)return false;if(!EpochalonNations.ready()){message('Bitte zuerst eine Nation wählen.');openPanel('new');return false;}const id=gameId,request={game:id};modalSubmission=request;
  const feedback=globalThis.EpochalonBeginCommandFeedback('new');overlay.close();let success=false;
  try{success=(await priorNew())===true;return success;}finally{
   if(modalSubmission===request)modalSubmission=null;globalThis.EpochalonEndCommandFeedback(feedback,success);refreshPanels();
   if(!success&&gameId===id)openPanel('new');promptRequiredDecision();presentCityCompletions();presentTradeArrivals();
  }
 };
 const priorSend=send;send=async function(action,params={}){
  stopAutomaticRound();
  if(busy||researchSaving())return false;
  if(state?.phase!=='ai'&&globalThis.EpochalonAutoLanding){const mapped=EpochalonAutoLanding.change(action,params,state);action=mapped.action;params=mapped.params;if(action==='chooseEmbark')return EpochalonAutoLanding.choose(params);}
  if(action==='turn'&&state?.phase==='ai')action='continueTurn';
  if(state?.phase==='ai'&&action!=='continueTurn'){
   const queued=planner?.enqueue(action,params)||false;
   if(queued&&['wait','pauseUnit','standbyUnit'].includes(action)){const group=state.units.find(u=>u.id===params.unit)?.group,units=state.units.filter(u=>u.owner===0&&!u.standby&&!u.aboard&&!u.transit&&(!u.group||(state.groups?.find(g=>g.id===u.group)?.units[0]??u.id)===u.id)),index=units.findIndex(u=>u.id===params.unit||group&&u.group===group),next=units[(index+1)%units.length];if(next){selected={unit:next.id};selection();}}
   return queued;
  }
  if(action==='disembark'){const passenger=state?.units.find(u=>u.owner===0&&u.id===params.unit);if(passenger)lastPositions.set(passenger.id,{x:passenger.x*128,y:passenger.y*128});}
  if(['turn','beginTurn'].includes(action)&&requiredDecision()){promptRequiredDecision(true);return;}
  if(['turn','beginTurn'].includes(action)&&unloadTour){message('Zuerst die Entladen-Auswahl abschliessen oder beenden.');return false;}if(['turn','beginTurn'].includes(action)&&planner?.pending){message('Zuerst die vorgemerkten Befehle prüfen und ausführen oder entfernen.');return false;}
  if(['turn','beginTurn'].includes(action)&&activationQueue().length){activateNextUnit(true);if(overlay.open)overlay.close();render();message('Noch nicht alle Einheiten sind bearbeitet. Bewege die aktive Einheit, stelle sie mit X zurück oder pausiere sie mit Esc.');focusMap();return;}
  const id=gameId,version=state?.version,orderBefore=state?.units.find(u=>u.id===params.unit)?.deferredOrder;
  const choice=action==='research'&&state?.choices.find(c=>c.id===params.id);
  const immediate=choice&&activePanel==='research'&&overlay.open?{game:id,name:choice.name,message:$('message').textContent}:null;
  if(immediate){pendingResearch=immediate;refreshPanels();overlay.close();}
  if(['wait','pauseUnit','standbyUnit','wakeUnit'].includes(action))activationAdvance={game:id,turn:state?.turn,version,unit:params.unit,action,order:state?.units.find(u=>u.id===params.unit)?.deferredOrder};
  const feedback=!['research','turn','beginTurn','continueTurn'].includes(action)?globalThis.EpochalonBeginCommandFeedback(action):null;
  let success=false;
  try{success=await priorSend(action,params);}finally{
   globalThis.EpochalonEndCommandFeedback(feedback,success===true);
   activationAdvance=null;
   if(immediate&&pendingResearch===immediate){
    pendingResearch=null;
    if(gameId===id){
     refreshPanels();
     if(state?.civs[0].active!==params.id&&requiredDecision()?.kind==='research'){
      lastDecision=null;if($('message').textContent===immediate.message)message('Das Forschungsziel konnte nicht gespeichert werden. Bitte erneut wählen.');promptRequiredDecision(true);
     }
     presentCityCompletions();presentTradeArrivals();
    }
   }
  }
  if(action==='research'&&gameId===id&&state?.civs[0].active===params.id&&activePanel==='research'&&overlay.open)overlay.close();
  if(action==='wait'&&gameId===id&&state?.version!==version&&state?.units.find(u=>u.id===params.unit)?.deferredTurn===state.turn&&state?.units.find(u=>u.id===params.unit)?.deferredOrder!==orderBefore)message('Einheit zurückgestellt. Sie kommt vor Rundenende erneut an die Reihe.');
  if(['wait','pauseUnit','standbyUnit','wakeUnit'].includes(action)&&gameId===id&&state?.version!==version){if(overlay.open&&activePanel==='actions')overlay.close();focusMap();}
  promptRequiredDecision();
  if(action==='research')void planner?.drain();
  return success;
 };
 // Archivieren muss auch ohne geladenen Spielstand die Statusanzeige leeren.
 const priorArchive=archiveButton.onclick;archiveButton.onclick=async()=>{await priorArchive();refreshPanels();};
 $('report').addEventListener('click',event=>{if(event.target.closest('button')&&overlay.open)overlay.close();});
 const priorMessage=message;message=function(error){priorMessage(error);const note=$('panelMessage')||text('p','',overlay);note.id='panelMessage';note.setAttribute('role','status');note.textContent=$('message').textContent;
  if(productionRequest&&productionRequest.game===gameId&&viewedCity?.id===productionRequest.city){productionFeedback.set(gameId+':'+productionRequest.city,$('message').textContent);if($('cityProductionFeedback'))$('cityProductionFeedback').textContent=$('message').textContent;}
 };
 $('dialog').addEventListener('close',()=>{if($('dialog').open)return;viewedCity=null;completionDialogGame=null;restoreModalSubmission();promptRequiredDecision();presentCityCompletions();presentTradeArrivals();});
 overlay.addEventListener('close',()=>{focusMap();restoreModalSubmission();presentCityCompletions();presentTradeArrivals();});
 refreshPanels();promptRequiredDecision();presentCityCompletions();presentTradeArrivals();
}
installStatusUI();
