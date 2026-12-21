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
