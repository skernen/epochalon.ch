const fs=require('fs');
for(const p of ['tools/victory-ui-source.js','spiel/assets/interface.js']){
 let s=fs.readFileSync(p,'utf8');s=s.replace('let victoryNotice=null;','let victoryNotice=null,victoryHelpRules=null;');
 s=s.replace('vier Projektstufen mit zusammen 600 Produktion.','${v.stages.length} Projektstufen mit zusammen ${v.stages.reduce((sum,stage)=>sum+stage.cost,0)} Produktion.');
 s=s.replace('eine bemannte Forschungsstation im All: Orbitalmodule 120, Lebenserhaltung 160, Transport und Aufbau 200, Inbetriebnahme 120 Produktion.','eine bemannte Forschungsstation im All mit den unten aufgeführten Produktionsstufen.');
 s=s.replace("text('h2','Siege und freiwillige Fortsetzung',el);", "text('h2','Siege und freiwillige Fortsetzung',el);for(const [i,stage] of (state?.victory?.stages||victoryHelpRules?.stages||[]).entries())text('p',`Projektstufe ${i+1}: ${stage.name} · ${stage.cost} Produktion`,el);");
 if(p.includes('interface.js')){s=s.replace('implementedResearch}=await api', 'implementedResearch,victoryRules}=await api');s=s.replace("text('h1','Epochalon · Spielhilfe',el);", "victoryHelpRules=victoryRules;text('h1','Epochalon · Spielhilfe',el);");}
 fs.writeFileSync(p,s);
}
