'use strict';
const fs=require('node:fs');
for(const file of ['spiel/private/backup.php','spiel/backup.php']){
 let s=fs.readFileSync(file,'utf8').replaceAll('20*1024*1024','64*1024*1024').replaceAll('20 MiB','64 MiB');
 s=s.replace('Gesamtsicherung überschreitet das derzeitige Formatlimit von 64 MiB. Vor weiteren Partien den Sicherungsumfang erweitern lassen.','Gesamtsicherung überschreitet das Formatlimit von 64 MiB.');
 fs.writeFileSync(file,s);
}
let file='KURZANLEITUNG.md',s=fs.readFileSync(file,'utf8').replace('Das bestehende Sicherungsformat hat weiterhin ein Gesamtlimit von 20 MiB; exportierte Sicherungen rechtzeitig aufbewahren.','Das Sicherungsformat unterstützt neu bis zu 64 MiB. Für den Import grosser Sicherungen müssen upload_max_filesize und post_max_size im Hosting-Panel mindestens die tatsächliche Dateigrösse erlauben. Exportierte Sicherungen rechtzeitig aufbewahren.');fs.writeFileSync(file,s);
if(fs.existsSync('nachweise/zylinder-http.json'))fs.copyFileSync('nachweise/zylinder-http.json','nachweise/zylinder-http-erster-lauf.json');
