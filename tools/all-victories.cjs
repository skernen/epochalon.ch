'use strict';
const fs=require('node:fs');function change(file,from,to){const old=fs.readFileSync(file,'utf8');if(!old.includes(from))throw Error('Fehlt in '+file+': '+from.slice(0,80));fs.writeFileSync(file,old.replace(from,to));}
change('spiel/private/simulation.php',"function createGame(int $seed,string $difficulty='normal',?array $victories=null)","function createGame(int $seed,string $difficulty='normal')");
change('spiel/private/simulation.php',"'ruleVersion'=>9","'ruleVersion'=>10");
change('spiel/private/simulation.php',"victoryDefaults($victories)","victoryDefaults()");
change('spiel/private/simulation.php',"[1,2,3,4,5,6,7,8,9]","[1,2,3,4,5,6,7,8,9,10]");
change('spiel/private/simulation.php',"$s['victory']??=victoryDefaults();","$s['victory']??=victoryDefaults();\n    if($s['ruleVersion']===9){$s['previousRuleVersion']??=9;$s['ruleVersion']=10;$s['victory']['enabled']=array_keys(victoryTypes());}");
change('spiel/api.php',"$p['difficulty']??'normal',$p['victories']??null","$p['difficulty']??'normal'");
// Alte Clients dürfen die nun wirkungslose Auswahl weiter mitsenden; sie wird nicht übernommen.
change('spiel/private/victory-validation.php',"victoryDefaults($v['enabled']);","victoryDefaults($v['enabled']);\n    if(($s['ruleVersion']??0)>=10&&$v['enabled']!==array_keys(victoryTypes()))throw new RuntimeException('Alle Siegwege müssen aktiv sein.');");
for(const file of ['spiel/private/state-validation.php','spiel/private/backup.php']){let s=fs.readFileSync(file,'utf8');s=s.replaceAll('[1,2,3,4,5,6,7,8,9]','[1,2,3,4,5,6,7,8,9,10]');if(file.endsWith('backup.php'))s=s.replace("'ruleVersion'=>9","'ruleVersion'=>10");fs.writeFileSync(file,s);}
const ui='spiel/assets/interface.js';let s=fs.readFileSync(ui,'utf8');s=s.split('\n').filter(l=>!l.startsWith('const victoryOptions=')).join('\n');s=s.replace(",victories:[...victoryOptions.querySelectorAll('input:checked')].map(i=>i.value)",'');fs.writeFileSync(ui,s);
change('tools/status-ui-source.js',"panels.get('new').append(victoryOptions,$('new'));","panels.get('new').append($('new'));\n text('p','Alle drei Siegwege sind aktiv: Weltherrschaft, Wissenschaftssieg und Diplomatiesieg. Sobald du einen davon erreichst, hast du gewonnen. Danach kannst du freiwillig weiterspielen.',panels.get('new'));");
const old='Siegwege werden bei der Gründung einer Partie gewählt; standardmässig sind alle drei aktiv.';
const revised='Weltherrschaft, Wissenschaftssieg und Diplomatiesieg sind in jeder Partie aktiv. Sobald eine dieser Bedingungen erfüllt ist, gewinnt die betreffende Zivilisation. Danach ist freiwilliges Weiterspielen möglich.';
for(const file of [ui,'tools/victory-ui-source.js']){change(file,old,revised);change(file," if(!v.enabled.length){text('small','Freies Spiel ohne Siegwertung.',el);return;}\n", " text('p','Alle drei Siegwege sind aktiv. Einer davon genügt zum Sieg; danach kannst du freiwillig weiterspielen.',el);\n");}
change('spiel/assets/game.js','assets/interface.js?v=panels1','assets/interface.js?v=siege1');
for(const file of ['spiel/index.php','spiel/graphics.php'])change(file,'assets/game.js?v=panels1','assets/game.js?v=siege1');
for(const file of ['tools/package.php','tools/manifest.php']){let s=fs.readFileSync(file,'utf8');fs.writeFileSync(file,s.replaceAll('0.12.0-dialoge','0.12.1-siegwege'));}
