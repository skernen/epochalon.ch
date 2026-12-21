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
