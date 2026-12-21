'use strict';
const fs=require('node:fs');function change(file,from,to){const s=fs.readFileSync(file,'utf8');if(!s.includes(from))throw Error('Text fehlt '+file);fs.writeFileSync(file,s.replace(from,to));}
change('tests/http.php',"require __DIR__.'/victory-http.php';","require __DIR__.'/victory-http.php';\n require __DIR__.'/activation-http.php';");
change('tests/recovery-http.php',"resumeRestoredSpaceProject($backup,$csrf,", "checkRestoredActivation($backup,$csrf,'Wiederherstellung derselben Installation');\nresumeRestoredSpaceProject($backup,$csrf,");
change('tests/recovery-http.php'," resumeRestoredSpaceProject($backup,$targetCsrf,", " checkRestoredActivation($backup,$targetCsrf,'Import in separater Installation');\n resumeRestoredSpaceProject($backup,$targetCsrf,");
change('spiel/assets/game.js','assets/interface.js?v=pflicht1','assets/interface.js?v=folge1');
for(const file of ['spiel/index.php','spiel/graphics.php'])change(file,'assets/game.js?v=pflicht1','assets/game.js?v=folge1');
for(const file of ['tools/package.php','tools/manifest.php']){let s=fs.readFileSync(file,'utf8');fs.writeFileSync(file,s.replaceAll('0.12.2-pflichtwahl','0.13.0-einheitenfolge'));}
change('spiel/assets/interface.js','X wartet. Alternativ Ziffernblock. Enter für nächste Runde.','X stellt zurück, Escape pausiert bis nächste Runde. Freie Einheiten werden nacheinander aktiviert. Alternativ Ziffernblock. Enter für nächste Runde.');
change('spiel/assets/interface.js','X wartet. Alternativ Ziffernblock 7/8/9','X stellt die Einheit mit erhaltener Restbewegung zurück; sie kommt vor Rundenende erneut an die Reihe. Escape pausiert die aktive Einheit auf der Karte bis zur nächsten Runde. Freie Einheiten werden nacheinander aktiviert. Alternativ Ziffernblock 7/8/9');
change('tools/status-ui-source.js','X wartet, Enter beendet die Runde.','X stellt zurück; die Einheit kommt vor Rundenende erneut dran. Esc pausiert sie auf der Karte bis zur nächsten Runde. Freie Einheiten werden automatisch nacheinander aktiviert. Enter führt zunächst zu noch offenen Einheiten und beendet anschliessend die Runde.');
