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
