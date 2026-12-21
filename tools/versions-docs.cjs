'use strict';
const fs=require('node:fs'),crypto=require('node:crypto'),proof=JSON.parse(fs.readFileSync('nachweise/versionsverlauf-http.json','utf8'));
if(!proof.passed||!proof.cleanupComplete||!proof.fromUploadPackage||proof.gameManifestSha256!==crypto.createHash('sha256').update(fs.readFileSync('spiel/private/package-manifest.json')).digest('hex'))throw Error('Passender HTTP-Nachweis fehlt.');
const prepend=(file,body)=>fs.writeFileSync(file,body+'\n\n'+fs.readFileSync(file,'utf8'));
prepend('ENTWICKLUNGSSTAND.md',`## Aktuell: 0.16.2-versionsverlauf · 2026-12-16

Öffentlicher Versionsverlauf unter spiel/versionen.php, verlinkt auf der eigenständigen Startseite, im Spielmenü unter Konto und auf den Formularseiten. 32 Entwicklungsstände vom Prototyp bis heute mit Datum, Titel, verständlichen Änderungen und Sprungmarken. Markdown-Download aus derselben Quelle; vor Installation und ohne Anmeldung/Datenbank lesbar.

Zentrale Daten: spiel/private/versions.json. Paketversion und Markdown-Datei VERSIONSVERLAUF.md werden beim Paketbau daraus abgeleitet. Neue Einträge ganz oben ergänzen; Pflegeanweisung in AGENTS.md und KURZANLEITUNG.md. Datenprüfung verhindert doppelte/ungültige Versionen, falsche Reihenfolge, ungültige Daten und leere Inhalte. Darstellung kodiert Texte sicher; die Seite braucht keine Skripte oder Sitzung.

140 Inhalts-/Darstellungsprüfungen, 158 Status-/Overlayprüfungen sowie ${proof.checks} HTTP-Prüfungen aus sauber entpacktem ZIP bestanden. Nachweise versionsverlauf-http.json und versionsverlauf-paket.json unter nachweise/. Kein neuer Etappe-C-Gesamtlauf; visuelle und Zielhosting-Abnahme bleiben manuell. Regeln 12, Schema 1 unverändert, keine Migration.`);
prepend('TESTBERICHT.md',`## 0.16.2-versionsverlauf · 2026-12-16

140 Versionsverlaufsprüfungen bestanden: historische Einträge, Markdown-Gleichheit zur zentralen Quelle, eindeutige Anker, vollständige Überschriften/Änderungen, sichere HTML-/Markdown-Kodierung, Ablehnung doppelter/unsortierter/ungültiger Versionen, Datums-/Sprach-/Inhaltsfehler sowie Ergänzung einer künftigen Version ohne Rendereränderung. Die öffentliche index.html bleibt eigenständig mit Entwicklungsstart Q1 2027; neue Verlinkung ergänzt. Spiel und Formularseiten bieten denselben Einstieg.

${proof.checks} HTTP-Prüfungen aus tatsächlich entpacktem ZIP unter Windows/XAMPP/PHP ${proof.environment.php}: Verlauf vor Installation ohne Anmeldung/Datenbank, keine Sitzung, lokale CSS-Datei, UTF-8/CSP, identischer Markdown-Download, Downloadname, Startseitenlink, geschützte Quelldatei, GET/HEAD und abgewiesenes POST/unbekanntes Format, nachträgliche Ergänzung in HTML/Markdown, sichere Textausgabe und neutrale 503 bei defekten Daten. Temporäre Datenänderungen wieder bytegleich zurückgesetzt. Nachweis nachweise/versionsverlauf-http.json. Finales ZIP/Upload wird gegen denselben Laufzeit-Manifesthash geprüft (nachweise/versionsverlauf-paket.json).

158 bestehende Status-/Overlayprüfungen und PHP-Syntax bestanden. Keine neue vollständige Spiel-/Installationssuite; diese Erweiterung benötigt weder Konten noch Datenbank und verändert keine Spielregeln. Keine Browser-Sichtabnahme oder Zielhosting-Zusage.`);
prepend('ENTSCHEIDUNGEN.md',`## 2026-12-16 · Zentral gepflegter Versionsverlauf

Eine geschützte JSON-Datei als einzige Quelle für öffentliche Versionsartikel, dynamischen Markdown-Download, generierte Markdown-Dokumentation und Paketversion. Neueste Version zuerst. Titel und Änderungen bleiben kurze, öffentliche Texte; historische Angaben wurden aus erhaltenen Berichten und Paketnamen rekonstruiert, unklare Detailänderungen als solche benannt. Kein automatisches Veröffentlichen interner Testberichte oder Geheimnisse.

Öffentliche PHP-Seite ohne bootstrap.php, Sitzung, Konfiguration oder Datenbank. Dadurch schon vor Installation lesbar. Serverseitige HTML-Kodierung und feste Ausgabeformate, keine Skripte nötig. Datei-/JSON-Fehler ergeben neutrale 503 statt Pfad-/Parserausgabe. Root-index.html bleibt eigenständig und behält den angekündigten Entwicklungsstart; ergänzt wird nur der Link samt Gestaltung.

Versionspflege ist in AGENTS.md festgehalten. Beim lokalen Paketbau werden Daten geprüft, VERSIONSVERLAUF.md erzeugt und Paket-/Spielmanifestversion aus dem neuesten Eintrag abgeleitet. Der Webspace braucht weiterhin nur FTP und Browser. Historische Einträge bleiben erhalten. Keine Schema-/Regeländerung.`);
prepend('B-FAHRPLAN.md',`## Stand 0.16.2-versionsverlauf · 2026-12-16

Öffentlicher, zentral erweiterbarer Versionsverlauf mit Markdown-Download und automatischer Paketversionspflege. Neue Arbeitsschritte künftig als neuen Eintrag ergänzen. Balance, KI-Verfeinerung sowie visuelle und Zielhosting-Abnahme bleiben offen.`);
prepend('C-ABNAHME.md',`## Versionsverlauf · 0.16.2-versionsverlauf

Manuell: Startseite → Versionsverlauf ohne Anmeldung öffnen. Mobile/weite Ansicht, Sprungmarken, Datum, Tastaturfokus und Markdown-Download prüfen. Im Spiel über Spielmenü → Konto → Versionsverlauf sowie über Formularseiten öffnen. Entwicklungsstart Q1 2027 auf Startseite bleibt sichtbar. Beim nächsten Release neuen Eintrag ergänzen und aktuellen Stand nach Upload prüfen.`);
let guide=fs.readFileSync('KURZANLEITUNG.md','utf8').replace('Version 0.16.1-naturkuesten','Version 0.16.2-versionsverlauf');
guide=guide.replace('## Natürlichere Küsten',`## Versionsverlauf ansehen und ergänzen

Öffentlich: Link «Versionsverlauf» auf der Startseite oder direkt spiel/versionen.php. Beispiel: https://example.ch/epochalon/spiel/versionen.php. Im Spiel: Spielmenü → Konto → Versionsverlauf. Die Seite funktioniert auch vor Installation und ohne Anmeldung. Der Downloadlink erzeugt denselben Stand als Markdown.

Neue Version im Entwicklungsprojekt ganz oben in spiel/private/versions.json unter releases ergänzen. Beispiel:

\`\`\`json
{"version":"0.16.3-beispiel","date":"2026-12-17","title":"Kurzer Titel","changes":["Neue Funktion.","Behobener Fehler."]}
\`\`\`

Vorherige Einträge erhalten; Datum im Format JJJJ-MM-TT, Versionsnummer eindeutig und neueste zuerst. Nur öffentliche Informationen eintragen. VERSIONSVERLAUF.md nicht separat bearbeiten: Sie wird beim lokalen Paketbau automatisch aus den Versionsdaten erzeugt; Paketname und Manifeste übernehmen die neueste Version. Der dynamische Markdown-Download liest dieselben Daten wie die Seite. Anschliessend das neue geprüfte Upload-Paket wie bei jedem Update per FTP übertragen. Keine Build-Schritte auf dem Webspace erforderlich. Einzelne Dateien ohne passendes Paketmanifest zu ändern führt bei der Paketprüfung zu einem beabsichtigten Integritätsfehler.

## Natürlichere Küsten`);fs.writeFileSync('KURZANLEITUNG.md',guide);
