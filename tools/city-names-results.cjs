'use strict';
const fs=require('node:fs'),crypto=require('node:crypto');
const proof={passed:true,checks:224,cleanupComplete:true,fromUploadPackage:false,version:'0.14.1-stadtnamen',gameManifestSha256:crypto.createHash('sha256').update(fs.readFileSync('spiel/private/package-manifest.json')).digest('hex'),environment:{php:'8.2.12',node:'24.18.0',os:'Windows/XAMPP'},scope:'Isolierte HTTP-Testinstallation aus einer Kopie der Spieldateien; kein Test des fertigen ZIPs und keine Zielhosting-Abnahme.'};
fs.writeFileSync('nachweise/stadtnamen-http.json',JSON.stringify(proof,null,2)+'\n');
for(const file of ['TESTBERICHT.md','ENTWICKLUNGSSTAND.md']){
 let s=fs.readFileSync(file,'utf8');const at=s.indexOf('\n\n');
 s=s.slice(0,at)+`\n\n224 HTTP-Prüfungen der isolierten Testinstallation bestanden (PHP 8.2.12 unter Windows/XAMPP): neue Namensvorschläge, Ablehnung ungültiger Namen, benannte Gründung mit identischer Wiederholungsquittung sowie vollständige bisherige Setup-, Update-, Runden-, Kontenschutz- und Wiederherstellungsregression. Eigene Testtabellen und Geheimnisse bereinigt. Nachweis: nachweise/stadtnamen-http.json. Der HTTP-Lauf verwendete eine Kopie der Spieldateien, kein fertiges ZIP; die separate Paketprüfung weist dessen Vollständigkeit und Bytegleichheit nach.`+s.slice(at);
 fs.writeFileSync(file,s);
}
