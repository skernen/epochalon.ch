'use strict';
const fs=require('node:fs'),crypto=require('node:crypto'),proof=JSON.parse(fs.readFileSync('nachweise/zylinder-http.json','utf8'));
const hash=crypto.createHash('sha256').update(fs.readFileSync('spiel/private/package-manifest.json')).digest('hex');
if(!proof.passed||!proof.cleanupComplete||!proof.fromUploadPackage||proof.gameManifestSha256!==hash)throw Error('Erfolgreicher Paket-/HTTP-Nachweis für diesen Laufzeitstand fehlt.');
for(const file of ['ENTWICKLUNGSSTAND.md','TESTBERICHT.md']){
 let s=fs.readFileSync(file,'utf8'),at=s.indexOf('\n\n');
 const paragraph=`${proof.checks} HTTP-Prüfungen des korrigierten, tatsächlich entpackten ZIPs bestanden (PHP ${proof.environment.php} unter Windows/XAMPP; nachweise/zylinder-http.json). Neue Standardwelt, Sicht/Wege/Bewegung über die Naht, idempotente Wiederholung sowie Setup, Update, Kontenschutz, Siege und Wiederherstellung geprüft. Import derselben Sicherung in die eigene und eine separate Testinstallation erhält grosse Welt, Topologie und Randposition. Eigene Testdaten vollständig bereinigt. Der endgültige Upload/ZIP wird gegen den identischen Laufzeit-Manifesthash geprüft (nachweise/zylinder-paket.json). Visuelle Browser- und Zielhosting-Abnahme bleiben offen.`;
 fs.writeFileSync(file,s.slice(0,at)+'\n\n'+paragraph+s.slice(at));
}
console.log(proof.checks+' HTTP-Prüfungen mit identischem Laufzeitstand dokumentiert.');
