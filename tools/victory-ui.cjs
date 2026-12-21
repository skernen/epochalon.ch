const fs=require('fs');let p='spiel/assets/interface.js',s=fs.readFileSync(p,'utf8');
s=s.replace('renderDiplomacy();renderConferences();','renderDiplomacy();renderConferences();renderVictory();');
s=s.replace("action:'new',difficulty:difficulty.value", "action:'new',difficulty:difficulty.value,victories:[...victoryOptions.querySelectorAll('input:checked')].map(i=>i.value)");
s=s.replace("$('new').onclick=async()=>", "const victoryOptions=document.createElement('fieldset');victoryOptions.id='victoryOptions';text('legend','Siegwege',victoryOptions);for(const [id,name] of Object.entries({domination:'Weltherrschaft',science:'Wissenschaft',diplomacy:'Diplomatie'})){const label=text('label',name,victoryOptions),input=document.createElement('input');input.type='checkbox';input.value=id;input.checked=true;label.prepend(input);}text('small','Alle aus: freies Spiel ohne Siegwertung.',victoryOptions);$('new').before(victoryOptions);\n$('new').onclick=async()=>");
s+='\n'+fs.readFileSync('tools/victory-ui-source.js','utf8')+"\nconst helpBeforeVictory=help;help=async function(){await helpBeforeVictory();if($('dialog').open)victoryHelp($('dialogContent'));};$('help').onclick=help;\n";
fs.writeFileSync(p,s);
for(const p of ['spiel/index.php','spiel/assets/game.js'])fs.writeFileSync(p,fs.readFileSync(p,'utf8').replaceAll('v=netze1','v=sieg1'));
