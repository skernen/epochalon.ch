'use strict';
const $=id=>document.getElementById(id), csrf=document.querySelector('meta[name=csrf]').content;
let gameId=null,state=null,selected=null,app,world,zoom=1,origin={x:0,y:0},textures={},busy=false;
let drawnBounds=null,drawnDetail=null,cameraFrame=null;
let autoResumePending=true;
function cameraBounds(){return EpochalonCamera.bounds(origin,zoom,app.screen.width,app.screen.height,state.w,state.h,state.wrapX);}
function cameraDetail(){return zoom>.3;}
function cameraChanged(){
 if(!state||!world)return;
 world.position.set(origin.x,origin.y);world.scale.set(zoom);
 if(cameraFrame!==null)return;
 cameraFrame=requestAnimationFrame(()=>{cameraFrame=null;if(state&&(!EpochalonCamera.same(drawnBounds,cameraBounds())||drawnDetail!==cameraDetail()))render();});
}
const text=(tag,value,parent)=>{const e=document.createElement(tag);e.textContent=value;parent.append(e);return e;};
const btn=(value,fn,parent)=>{const b=text('button',value,parent);b.onclick=fn;return b;};
async function api(url='',data){if(document.body.dataset.graphicsTest==='1'){if(data||url)throw Error('Spielbefehle sind im Grafiktest gesperrt.');return [];}const r=await fetch('api.php'+url,data?{method:'POST',headers:{'Content-Type':'application/json','X-CSRF-Token':csrf},body:JSON.stringify(data)}:{});const j=await r.json();if(!r.ok){const error=Error(j.error||'Anfrage fehlgeschlagen');error.status=r.status;throw error;}return j;}
function message(e){$('message').textContent=globalThis.EpochalonPlaces?EpochalonPlaces.describe(e.message||e):e.message||e;}
async function send(action,params={}){
 if(busy||!state)return false;
 if(state.phase==='ai'){if(action==='continueTurn'){void completePendingTurn();return true;}message('Die Runde läuft im Hintergrund. Änderungen sind nach ihrem Abschluss wieder möglich.');return false;}
 const previous={game:gameId,turn:state.turn,version:state.version,queue:[...(state.activation?.queue||[])],input:globalThis.EpochalonInputEpoch?.()};
 let succeeded=false;busy=true;
 try{if(action==='turn')action='beginTurn';const response=await api('',{game:previous.game,commandId:crypto.randomUUID(),version:state.version,action,params,...(action==='beginTurn'?{background:true}:{})});if(gameId!==previous.game)return false;state=response.background?{...state,...response,report:[]}:response;render();succeeded=true;}
 catch(e){if(gameId!==previous.game)return false;message(e);if(gameId){const fresh=await api('?game='+previous.game);if(gameId!==previous.game)return false;state=fresh;render();}}
 finally{busy=false;}
 if(succeeded)globalThis.EpochalonCommandCompleted?.(action,params,previous);
 if(succeeded&&state?.phase==='ai')void completePendingTurn();
 return succeeded;
}
async function list(){const resume=autoResumePending;if(!textures['coast-1-v1']){const coastSheet=await PIXI.Assets.load('assets/coastal-details.json');Object.assign(textures,coastSheet.textures);}if(!textures['net-rail-0']){const sheets=await Promise.all([0,1,2].map(i=>PIXI.Assets.load('assets/connections-'+i+'.json')));for(const sheet of sheets)Object.assign(textures,sheet.textures);}if(!textures['road-0']){const sheet=await PIXI.Assets.load('assets/networks.json');Object.assign(textures,sheet.textures);}await Promise.all(['wood','stone','horses','copper','iron','coal','lithium','rare-earths','oil','gas'].filter(k=>!textures['resource-'+k]).map(async k=>{textures['resource-'+k]=await PIXI.Assets.load('assets/resource-'+k+'.svg');}));const games=await api();$('games').replaceChildren();for(const g of games)btn((g.testLabel?'TEST · '+g.testLabel+' · #':'Partie ')+g.id,()=>load(g.id),$('games'));
 if(resume&&autoResumePending){autoResumePending=false;if(!state&&gameId===null){const id=lastActiveGame();if(id!==null){if(games.some(g=>Number(g.id)===id))await load(id);else rememberActiveGame(null);}}}return games;
}
async function load(id){autoResumePending=false;try{gameId=id;const loaded=await api('?game='+id);if(gameId!==id)return false;state=loaded;selected=null;const u=state.units.find(u=>u.owner===0)||state.cities.find(c=>c.owner===0);origin={x:$('map').clientWidth/2-(u?.x||5)*128,y:$('map').clientHeight/2-(u?.y||10)*128};zoom=1;render();rememberActiveGame(id);if(state.phase==='ai')void completePendingTurn();return true;}catch(e){message(e);return false;}}
function activeGameStorageKey(){
 const account=document.body.dataset.accountId;if(document.body.dataset.graphicsTest==='1'||!/^\d+$/.test(account||''))return null;
 return 'epochalon:last-game:'+globalThis.location.pathname.replace(/\/[^/]*$/,'/')+':'+account;
}
function lastActiveGame(){
 try{const key=activeGameStorageKey();if(!key)return null;const value=globalThis.localStorage.getItem(key);if(!/^[1-9]\d*$/.test(value||''))return null;const id=Number(value);return Number.isSafeInteger(id)?id:null;}catch{return null;}
}
function rememberActiveGame(id){
 try{const key=activeGameStorageKey();if(!key)return;if(id===null)globalThis.localStorage.removeItem(key);else if(Number.isSafeInteger(Number(id))&&Number(id)>0)globalThis.localStorage.setItem(key,String(id));}catch{} // Gesperrter Browserspeicher verhindert das Spielen nicht.
}
function sprite(key,x,y,size=128,drawnUnit=null){if(['settler','worker','warrior'].includes(key)){const u=drawnUnit||state?.units.find(u=>u.x===EpochalonCamera.x(x/128,state.w,state.wrapX)&&u.y*128===y&&(!selected?.unit||u.id===selected.unit))||state?.units.find(u=>u.x*128===x&&u.y*128===y);if(u?.definition?.asset)key=u.definition.asset;}if(!textures[key]){globalThis.epochalonPending??=new Set();if(!epochalonPending.has(key)){epochalonPending.add(key);PIXI.Assets.load('assets/'+key+'.png').then(t=>{textures[key]=t;render();}).catch(()=>{});}return;}const s=new PIXI.Sprite(textures[key]);s.position.set(x,y);s.width=size;s.height=size;world.addChild(s);}
function connections(t,kind){return EpochalonNetworks.surfaceMask(t,kind,state.tiles,state.w,state.h,state.wrapX);}

function render(){if(!app||!state)return;world.removeChildren().forEach(c=>c.destroy());world.position.set(origin.x,origin.y);world.scale.set(zoom);drawnBounds=cameraBounds();drawnDetail=cameraDetail();const colors={grass:0x7e9855,steppe:0xb4aa65,water:0x23596e,shallow:0x519ba4,tundra:0xa5afa2,sand:0xc5ae71,snow:0xe7ecea,ice:0xc1dce6,marsh:0x657e55,unknown:0x14212b};
 for(let ty=drawnBounds.top;ty<drawnBounds.bottom;ty++)for(let tx=drawnBounds.left;tx<drawnBounds.right;tx++){const t=state.tiles[ty*state.w+EpochalonCamera.x(tx,state.w,state.wrapX)],x=tx*128,y=ty*128;const g=new PIXI.Graphics().rect(x,y,128,128).fill(colors[t.ground]??0x7e9855);world.addChild(g);if(t.ground==='unknown')continue;sprite('terrain-'+t.ground,x,y);
 // Small deterministic texture marks avoid changing the visual world on reload.
 if(drawnDetail){const grain=new PIXI.Graphics();for(let n=0;n<22;n++){const a=(t.x*173+t.y*97+n*41)%126,b=(t.y*131+t.x*79+n*67)%126;grain.ellipse(x+a,y+b,2+n%3,1).fill({color:0xf2e0a4,alpha:.13});}world.addChild(grain);}
 {const edge=EpochalonNetworks.edges(t,state.tiles,state.w,state.h,state.wrapX);if(drawnDetail){if(edge.sand)sprite('edge-sand-'+edge.sand,x,y);if(edge.snow)sprite('edge-snow-'+edge.snow,x,y);}if(!['water','shallow','ice'].includes(t.ground)){const coast=connections(t,'coast')&85;if(coast)sprite(EpochalonNetworks.coastKey(t,coast),x,y);if(edge.corner)sprite(EpochalonNetworks.coastKey(t,edge.corner,true),x,y);}}for(const key of EpochalonNetworks.coastRocks(t,state.tiles,state.w,state.h,state.wrapX))sprite(key,x,y);if(t.river)sprite('river-'+(connections(t,'river')&85),x,y);
 if(t.farm){const a=new PIXI.Graphics();for(let i=10;i<120;i+=12)a.moveTo(x+i,y+10).lineTo(x+i,y+118).stroke({color:0xd4b653,width:7});world.addChild(a);}
 if(t.road)sprite('road-'+connections(t,'road'),x,y);
 const landscape=EpochalonNetworks.landscape(t,state.h);if(landscape.relief)sprite(landscape.relief,x,y);if(landscape.vegetation)sprite(landscape.vegetation,x,y);if(t.resource&&drawnDetail)sprite('resource-'+t.resource,x+88,y+88,32);if(t.mine){const source=(t.improvements||[]).map(id=>state.rules[id]).find(r=>r?.op==='mine'&&r.resources?.includes(t.resource));sprite(source?.asset||(t.improvements.includes('H5-I1')?'content-H5-I1':'content-H3-I1'),x,y);}if(t.damaged)world.addChild(new PIXI.Graphics().moveTo(x+40,y+40).lineTo(x+88,y+88).moveTo(x+88,y+40).lineTo(x+40,y+88).stroke({color:0xff7055,width:7}));
 if(drawnDetail)for(const kind of ['canal','irrigation','rail','electric','power','data'])if(EpochalonNetworks.present(t,kind,state.cities)){if(kind==='rail'&&t.improvements.includes('B13-I1'))continue;sprite('net-'+kind+'-'+EpochalonNetworks.mask(t,kind,state.tiles,state.w,state.h,state.cities,state.wrapX),x,y);}
 for(const id of t.improvements||[])if(['L6-I1','B5-I1','B6-I1','M6-I2','B8-I1','K8-I1','M11-I2','V3-I1',].includes(id))sprite(id==='V3-I1'?'content-V3-B2':'content-'+id,x,y);
 if(!state.civs[0].visible[t.y*state.w+t.x])world.addChild(new PIXI.Graphics().rect(x,y,128,128).fill({color:0x15202c,alpha:.5}));
 if($('grid').checked)world.addChild(new PIXI.Graphics().rect(x,y,128,128).stroke({color:0xffffff,alpha:.14,width:1}));
 }
 for(const c of EpochalonCamera.copies(state.cities,drawnBounds,state.w,state.wrapX)){if(!EpochalonCamera.contains(drawnBounds,c.x,c.y))continue;
  const notice=globalThis.EpochalonCityCompletionLabel?.(c)||'',col=[0x4cb5e6,0xdd7659,0xd2bf62][c.owner]??0xbfa9dc,realm=(['I','II','III'][c.owner]||String((c.owner??0)+1))+(c.lastKnown?'?':''),chosen=selected?.city===c.id;
  if(!drawnDetail){
   world.addChild(new PIXI.Graphics().rect(c.x*128+28,c.y*128+28,72,72).fill(col).stroke({color:chosen?0xffffff:0x14212b,width:8}));
   const badge=new PIXI.Text({text:realm,style:{fontSize:32,fill:0x14212b,fontFamily:'Georgia',fontWeight:'bold'}});badge.anchor?.set(.5);badge.position.set(c.x*128+64,c.y*128+64);badge.eventMode='none';world.addChild(badge);
   if(notice){const mark=new PIXI.Text({text:'✓',style:{fontSize:48,fill:0xffd878,fontFamily:'Georgia'}});mark.position.set(c.x*128+76,c.y*128+10);mark.eventMode='none';world.addChild(mark);}continue;
  }
  world.addChild(new PIXI.Graphics().ellipse(c.x*128+64,c.y*128+103,52,21).fill({color:col,alpha:c.lastKnown ? .12 : .24}).stroke({color:chosen?0xffffff:col,alpha:c.lastKnown ? .6 : .95,width:4}));
  sprite('village',c.x*128,c.y*128);
  world.addChild(new PIXI.Graphics().moveTo(c.x*128+78,c.y*128+8).lineTo(c.x*128+78,c.y*128+60).stroke({color:0xf6e7bf,width:3}).rect(c.x*128+78,c.y*128+8,44,28).fill({color:col,alpha:c.lastKnown ? .65 : 1}).stroke({color:0x14212b,width:2}));
  const badge=new PIXI.Text({text:realm,style:{fontSize:18,fill:0x14212b,fontFamily:'Georgia',fontWeight:'bold'}});badge.anchor?.set(.5);badge.position.set(c.x*128+100,c.y*128+22);badge.eventMode='none';world.addChild(badge);
  const label=new PIXI.Text({text:c.name+' · '+c.population+(notice?'\n✓ '+notice:''),style:{fontSize:14,fill:col,fontFamily:'Georgia',wordWrap:true,wordWrapWidth:224}});label.position.set(c.x*128,c.y*128+115);label.eventMode='none';
  world.addChild(new PIXI.Graphics().rect(c.x*128-4,c.y*128+111,Math.max(80,Math.min(232,(label.width||224)+8)),Math.max(24,(label.height||20)+8)).fill({color:0x14212b,alpha:.9}).stroke({color:col,alpha:.85,width:1}));world.addChild(label);
 }
 for(const u of [...EpochalonCamera.copies(state.units,drawnBounds,state.w,state.wrapX)].sort((a,b)=>Number(a.id===selected?.unit)-Number(b.id===selected?.unit))){if(!EpochalonCamera.contains(drawnBounds,u.x,u.y))continue;const col=[0x4cb5e6,0xdd7659,0xd2bf62][u.owner];const g=new PIXI.Graphics().ellipse(u.x*128+64,u.y*128+106,40,15).fill({color:col,alpha:.18}).stroke({color:selected?.unit===u.id?0xffffff:col,alpha:.75,width:3});world.addChild(g);if(drawnDetail)sprite(u.type==='settler'?'settler':u.type==='worker'?'worker':'warrior',u.x*128,u.y*128,128,u);else world.addChild(new PIXI.Graphics().poly([u.x*128+64,u.y*128+20,u.x*128+100,u.y*128+64,u.x*128+64,u.y*128+100,u.x*128+28,u.y*128+64]).fill(col).stroke({color:0xffffff,width:6}));const lab=new PIXI.Text({text:['I','II','III'][u.owner],style:{fontSize:drawnDetail?16:32,fill:drawnDetail?col:0x14212b}});lab.position.set(u.x*128+5,u.y*128+5);world.addChild(lab);}
 const c=state.civs[0];$('stats').textContent=`Runde ${state.turn} · ${c.era?'Altertum':'Frühzeit'} · Geld ${c.money} · Kultur ${c.culture}`;$('research').replaceChildren();if(c.active)text('p',`${c.active} · ${c.knowledge}/${8+4*(Number(c.active.slice(1))||0)} Wissen`,$('research'));else for(const n of state.choices)btn(n.name,()=>send('research',{id:n.id}),$('research'));
 $('report').replaceChildren();for(const r of state.report)text('p',r,$('report'));selection();
}
function selection(){const el=$('selection');el.replaceChildren();if(!selected){text('p','Wähle deinen Siedler und gründe einen Ort.',el);return;}const u=state.units.find(u=>u.id===selected.unit&&u.owner===0),c=state.cities.find(c=>c.id===selected.city&&c.owner===0);
 if(u){text('h3',({settler:'Siedler',worker:'Arbeitstrupp',warrior:'Ortswache'})[u.type],el);text('p',`${u.mp/2} Bewegung`,el);const home=state.cities.find(c=>c.owner===0&&c.x===u.x&&c.y===u.y);if(home)btn(home.name+' verwalten',()=>{selected={city:home.id};render();},el);if(u.job)text('p',`${u.job.type}: noch ${u.job.remaining} Runden`,el);if(u.type==='settler')btn('Siedlung gründen',()=>typeof openFoundingDialog==='function'?openFoundingDialog(u):message('Die Spieloberfläche wird noch geladen.'),el);if(u.type==='worker')for(const [job,id,name] of [['road','B3','Strasse'],['farm','L2','Acker'],['mine','H3','Erzgrube']])if(state.civs[0].done.includes(id))btn(name+' bauen (3 Runden)',()=>send('work',{unit:u.id,job}),el);}
 if(c){text('h3',c.name,el);text('p',`${c.population} Bevölkerung · ${c.food} Nahrung`,el);if(c.queue)text('p',`${c.queue}: ${c.progress} Produktion`,el);btn('Ortsansicht',()=>city(c),el);if(!c.queue)for(const [type,id,name] of [['worker','T','Arbeitstrupp · 12'],['warrior','M1','Ortswache · 16'],['settler','L2','Siedler · 24 + 1 Bevölkerung'],['workshop','H1','Werkplatz · 12'],['housing','B1','Hüttensiedlung · 12']])if(state.civs[0].done.includes(id)&&!c.buildings.includes(type))btn(name,()=>send('build',{city:c.id,type}),el);}
}
function city(c){$('dialogContent').replaceChildren();text('h1',c.name,$('dialogContent'));const art=document.createElement('div');art.className='city-art';for(const key of ['village',...c.buildings.map(b=>b==='workshop'?'mine':'village')]){const img=document.createElement('img');img.src='assets/'+key+'.png';img.alt=key;$('dialogContent').append(art);art.append(img);}text('p',`${c.population} Bevölkerung. ${c.food} Nahrung. Bewirtschaftung automatisch bis zur Bevölkerungszahl.`, $('dialogContent'));$('dialog').showModal();}
async function help(){try{const {catalog,effects}=await api('?catalog=1');const el=$('dialogContent');el.replaceChildren();text('h1','Entdeckungen und Spielhilfe',el);text('p','Gründe zuerst einen Ort. Wähle eine Forschung und beende Runden. Ab Werkzeuge können Orte Arbeitstrupps ausbilden. Unbekannte Welt wird erst beim Erkunden aufgedeckt. Entwicklungsfassung: Nur ausgewählte Aufträge sind bereits spielbar.',el);for(const n of catalog.nodes){const a=document.createElement('article');a.id='help-'+n.id;const done=state?.civs[0].done||[];a.className=done.includes(n.id)?'done':n.needs.every(p=>done.includes(p))?'available':'locked';text('h3',`${done.includes(n.id)?'✓':a.className==='available'?'◇':'🔒'} ${n.id} · ${n.name}`,a);text('p',`${n.era||'Grundwissen'} · Kosten ${8+4*(Number(n.id.slice(1))||0)} Wissen${Number(n.id.slice(1))>4?' · Spätere Etappe':''}`,a);for(const id of n.needs){const link=text('a',id+' ',a);link.href='#help-'+id;}const e=effects.effects.find(e=>e.id===n.id);text('p',e.description,a);for(const u of e.unlocks)text('p',`${u.id}: ${u.name}${u.replaces?' · löst '+u.replaces+' ab':''}${u.condition?' · '+u.condition:''}`,a);el.append(a);}$('dialog').showModal();}catch(e){message(e);}}
async function init(){try{app=new PIXI.Application();await app.init({resizeTo:$('map'),background:0x111d23,preference:'webgl',antialias:true});$('map').append(app.canvas);world=new PIXI.Container();app.stage.addChild(world);for(const key of ['forest','mountain','village','mine','settler','worker','warrior','boat',...['grass','steppe','sand','tundra','snow','ice','marsh','shallow','water'].map(k=>'terrain-'+k)])textures[key]=await PIXI.Assets.load('assets/'+key+'.png');
 let drag=null,lastTap=null;
 const tileAt=e=>{const r=app.canvas.getBoundingClientRect();return {x:EpochalonCamera.x(Math.floor((e.clientX-r.left-origin.x)/zoom/128),state.w,state.wrapX),y:Math.floor((e.clientY-r.top-origin.y)/zoom/128)};};
 app.canvas.addEventListener('pointerdown',e=>{if(e.button>0)return;const point=state?tileAt(e):null;drag={x:e.clientX,y:e.clientY,ox:origin.x,oy:origin.y,landing:point?globalThis.EpochalonAutoLanding?.beginDrag(point.x,point.y):null};app.canvas.setPointerCapture(e.pointerId);});
 app.canvas.addEventListener('pointermove',e=>{if(drag?.landing){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5)globalThis.EpochalonAutoLanding?.dragTo(e.clientX,e.clientY);return;}if(drag){origin.x=drag.ox+e.clientX-drag.x;origin.y=drag.oy+e.clientY-drag.y;cameraChanged();}});
 app.canvas.addEventListener('pointercancel',()=>{drag=null;lastTap=null;globalThis.EpochalonAutoLanding?.cancelDrag();});
 app.canvas.addEventListener('pointerup',e=>{
  if(e.button>0){drag=null;lastTap=null;globalThis.EpochalonAutoLanding?.cancelDrag();return;}
  if(!drag)return;const gesture=drag,moved=Math.hypot(e.clientX-drag.x,e.clientY-drag.y);drag=null;lastTap=null;globalThis.EpochalonAutoLanding?.cancelDrag();if(!state)return;if(moved>5){if(gesture.landing){const {x,y}=tileAt(e);globalThis.EpochalonAutoLanding?.drop(gesture.landing,x,y);}return;}
  const {x,y}=tileAt(e);if(globalThis.EpochalonPierTarget?.pick(x,y)||globalThis.EpochalonAutoLanding?.mapTarget(x,y)){lastTap=null;return;}lastTap={x,y,game:gameId};
  const u=state.units.find(u=>u.owner===0&&!u.transit&&u.x===x&&u.y===y),c=state.cities.find(c=>c.owner===0&&c.x===x&&c.y===y);
  if(u)selected={unit:u.id};else if(c)selected={city:c.id};else if(selected?.unit){const a=state.units.find(u=>u.id===selected.unit);if(a){if(state.phase==='ai'&&globalThis.EpochalonPlanMapTarget)globalThis.EpochalonPlanMapTarget(a.id,x,y);else send('move',{unit:a.id,dx:EpochalonCamera.deltaX(a.x,x,state.w,state.wrapX),dy:y-a.y});}}render();
 });
 app.canvas.addEventListener('dblclick',e=>{
  if(e.button>0||!state||busy||state.victory?.paused||!lastTap||lastTap.game!==gameId||document.querySelector('dialog[open]'))return;
  const {x,y}=tileAt(e);if(x!==lastTap.x||y!==lastTap.y)return;
  const c=state.cities.find(c=>c.owner===0&&c.x===x&&c.y===y);if(!c)return;
  e.preventDefault();lastTap=null;selected={city:c.id};city(c);render();
 });
 app.canvas.addEventListener('contextmenu',e=>{if(!state||document.querySelector('dialog[open]'))return;e.preventDefault();drag=null;lastTap=null;globalThis.EpochalonAutoLanding?.cancelDrag();if(globalThis.EpochalonPierTarget?.active())return;const {x,y}=tileAt(e);globalThis.EpochalonMapContext?.open(x,y,e.clientX,e.clientY);});
 app.canvas.addEventListener('wheel',e=>{e.preventDefault();const r=app.canvas.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top,z=Math.max(.125,Math.min(2,zoom*Math.exp(-e.deltaY*.001)));origin.x=px-(px-origin.x)*z/zoom;origin.y=py-(py-origin.y)*z/zoom;zoom=z;cameraChanged();},{passive:false});new ResizeObserver(cameraChanged).observe($('map'));await list();
 }catch(e){message('Grafikstart fehlgeschlagen. Bei einer Meldung zu unsafe-eval das vollständige aktuelle Paket hochladen und die Seite mit Strg+F5 neu laden. Bei einem WebGL-Fehler die Grafikunterstützung im Browser prüfen. Technische Meldung: '+e.message);}}
$('new').onclick=async()=>{autoResumePending=false;try{const g=await api('',{action:'new'});await list();await load(g.id);}catch(e){message(e);}};$('turn').onclick=()=>send('turn');$('help').onclick=help;$('close').onclick=()=>$('dialog').close();$('grid').onchange=render;
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.isComposing||e.repeat||e.ctrlKey||e.altKey||e.metaKey||document.querySelector('dialog[open]')||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.target.isContentEditable)return;
 if(e.key==='Escape'&&globalThis.EpochalonPierTarget?.active()){globalThis.EpochalonPierTarget.handleKey(e);return;}
 if(e.key==='Escape'&&globalThis.EpochalonMapContext?.escape?.()){e.preventDefault();return;}
 if(e.key==='Escape'&&selected?.unit){e.preventDefault();send('pauseUnit',{unit:selected.unit});return;}
 if(e.target.closest('button,a,[contenteditable]:not([contenteditable="false"])'))return;
 if(globalThis.EpochalonPierTarget?.handleKey(e))return;
 if(e.key==='Enter'){e.preventDefault();send('turn');return;}
 const key=(e.key||'').toLowerCase();
 const dir={Numpad7:[-1,-1],Numpad8:[0,-1],Numpad9:[1,-1],Numpad4:[-1,0],Numpad6:[1,0],Numpad1:[-1,1],Numpad2:[0,1],Numpad3:[1,1]}[e.code]||{w:[0,-1],a:[-1,0],s:[0,1],d:[1,0],q:[-1,-1],e:[1,-1],y:[-1,1],z:[-1,1],c:[1,1],ArrowUp:[0,-1],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowRight:[1,0]}[e.key?.startsWith('Arrow')?e.key:key];
 if(e.key==='Home'&&!e.code?.startsWith('Numpad')){if(globalThis.EpochalonCenterActiveUnit?.())e.preventDefault();return;}
 if(!selected?.unit)return;
 if(dir){e.preventDefault();send('move',{unit:selected.unit,dx:dir[0],dy:dir[1]});}
 else if(e.code==='Numpad5'||key==='x'){e.preventDefault();send('wait',{unit:selected.unit});}
 else globalThis.EpochalonUnitKeys?.handle(e);
});const uiScript=document.createElement('script');uiScript.src='assets/interface.js?v=0.51.0-nationen';uiScript.onload=()=>init();uiScript.onerror=()=>message('Die Spieloberfläche konnte nicht geladen werden. Bitte die Seite erneut laden.');document.body.append(uiScript);

function completePendingTurn(){
 if(!state||state.phase!=='ai')return Promise.resolve(false);
 if(completePendingTurn.task?.game===gameId)return completePendingTurn.task.promise;
 const job={game:gameId,input:globalThis.EpochalonInputEpoch?.(),payload:{game:gameId,commandId:crypto.randomUUID(),version:state.version,action:'processTurn',params:{}}};
 completePendingTurn.task=job;globalThis.EpochalonBackgroundStatus?.('Runde läuft im Hintergrund …');
 job.promise=(async()=>{
  try{
   let result;for(let attempt=0;attempt<2;attempt++){try{result=await api('',job.payload);break;}catch(e){if(attempt||e.status&&e.status!==0)throw e;}}
   if(gameId!==job.game||!state||completePendingTurn.task!==job)return false;
   if(result.version<state.version)return false;
   state=result;
   globalThis.EpochalonPreserveInspection=job.input!==globalThis.EpochalonInputEpoch?.()||!!globalThis.document?.querySelector('dialog[open]');
   try{render();}finally{globalThis.EpochalonPreserveInspection=false;}
   return true;
  }catch(e){
   if(gameId!==job.game||completePendingTurn.task!==job)return false;
   try{const fresh=await api('?game='+job.game);if(gameId===job.game&&completePendingTurn.task===job){state=fresh;render();if(fresh.phase!=='ai')return true;}}catch{}
   if(gameId===job.game)message('Rundenverarbeitung unterbrochen. Der letzte gespeicherte Stand bleibt erhalten. Mit «Runde fortsetzen» erneut starten.');
   return false;
  }finally{
   if(completePendingTurn.task===job){completePendingTurn.task=null;if(gameId===job.game){globalThis.EpochalonBackgroundStatus?.('');render();if(state?.phase==='orders')void globalThis.EpochalonBackgroundRoundFinished?.();}}
  }
 })();return job.promise;
}
