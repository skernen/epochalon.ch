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
