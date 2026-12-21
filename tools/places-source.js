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
