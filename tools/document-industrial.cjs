const fs=require('fs');
const lead=`## Aktuell: 0.6.0-b-industrie · 2026-12-15

Stufen 11–12 aller acht Zweige sind umgesetzt: 98 von 130 Entdeckungen, 124 von 163 Originalfreischaltungen, dazu eine eigene Kohlebergwerk-Variante (125 nutzbare Definitionen). Sechs Epochen sind erreichbar. B und Auslieferungsabnahme C bleiben unvollständig. Regelversion 5, Datenbankschema weiterhin 1.

Neu sind Kraftwerke und echte Stromnetze, motorisierte Bautrupps und Fernstrassen, Industrieproduktion, Agrarteams, Rechenzentren, multilaterale Konferenzabkommen, Bahnversorgung sowie Krankenhaus und Antibiotika. 70 Industrie-, 67 Neuzeit-, 69 Mittelalter-, 68 Antike-, 157 Simulations- und 21 Grundprüfungen bestanden. 43 PHP-Dateien und 451 Manifestmotive geprüft. 750 Landstartplätze haben erschliessbares Eisen und erreichbare Kohle. Kamera, CSP und relative Asset-Pfade bleiben geprüft.

Frische Partie mit normalen Spielbefehlen, Seed 2027, Einsteiger und zwei KI-Gegnern: Industriezeitalter in Runde 176, alle 98 Entdeckungen sowie Kupfer, Eisen, Kohle, Kraftwerk und Rechenzentrum bis Runde 210. Die Kohleplatzierung sichert einen nahen erschliessbaren Zugang, ohne bestehende Vorkommen zu entfernen. Reguläre Konten, gespeicherte Partien und öffentliche index.html wurden nicht verändert. Visuelle Prüfung und Zielhosting-Tests übernimmt der Betreiber manuell. Nächster Schritt: Stufen 13–14. Die folgenden Abschnitte dokumentieren frühere Stände.

`;
for(const file of ['ENTWICKLUNGSSTAND.md','TESTBERICHT.md'])fs.writeFileSync(file,lead+fs.readFileSync(file,'utf8'));
fs.writeFileSync('B-FAHRPLAN.md',`# Etappe B · 0.6.0-b-industrie

F, T und Stufen 1–12 aller acht Zweige: 98/130 Entdeckungen, 124/163 Originalfreischaltungen und eine eigene Kohlevariante, insgesamt 125 nutzbare Definitionen. Sechs von acht Epochen, 451 Manifestmotive. Es fehlen 32 Entdeckungen und 39 Originalfreischaltungen; die vollständige Hilfe kennzeichnet Stufen 13–16 als noch im Ausbau. B und C sind noch nicht abgeschlossen.

## Neuer Umfang

Düngerwerk, Agrarteam, Maschinenhof, Serienfabrik, Kraftwerk, Motorisierter Bautrupp, Fernstrasse, Stromleitung, Umspannwerk, Motorschiff, Funkstation, Recheninstitut, Rechenzentrum, Sozialkasse, Konferenzzentrum, Versorgungszug, Bahndepot, Motorisierter Versorgungstrupp, Motorisierter Verband, Krankenhaus und Arzneiwerk mit Mobilem Ärzteteam. Dazu Kohlebergwerk und industrieller Ortskern mit älterer Architektur.

Kraftwerke brauchen Wissen, eine entdeckte ausgebaute Kohlequelle und einen eigenen Verkehrsanschluss. Jede Anlage erzeugt acht Energie. Umspannwerke beziehen Strom über durchgehende eigene Leitungen, ohne diagonale Abkürzung; Netzkapazität vorerst acht. Verbraucher werden deterministisch nach Orts-ID versorgt. Physikalisches Institut: Bedarf eins für sechs statt drei Wissen. Rechenzentrum: Bedarf zwei, zehn Wissen. Bei Ausfall wirkt ein vorhandenes Recheninstitut weiter; es gibt keine Doppelboni. Ausfälle und Kapazität stehen in der Ortsauswahl.

Fernstrassen kosten ein Drittel Bewegungspunkt, Wegeplanung verwendet nun ganzzahlige Sechstelpunkte. Alte Restbewegung wird beim Übergang auf Regelversion 5 genau einmal mit drei multipliziert. Motorisierte Versorgungsverbände erhalten einen zusätzlichen Bewegungspunkt, wenn ihre Runde auf einer Strasse beginnt; die Vorschau berücksichtigt spätere Starts im Gelände. Strassen und Schienen bleiben getrennt.

Versorgungszüge verstärken vom eigenen Bahndepot aus angeschlossene eigene Versorgungsposten für genau zwei Runden. Konferenzabkommen brauchen bekannte Zentren von mindestens drei Zivilisationen und ausdrückliche Zustimmung jedes Mitglieds. Erst dann gilt gegenseitiger Nichtangriff; jedes Mitglied kann austreten. Ablauf, Ablehnung und Ortsverlust beenden die Wirkung. Die KI schlägt Abkommen vor, antwortet und nutzt Bahnversorgung über dieselben Befehle.

Serienfabriken geben sieben Produktion und zehn Prozent auf wiederholte gleichartige Aufträge. Agrarteams beschleunigen Pflugfelder, Motorbautrupps den Wegebau. Maschinenhöfe zählen wirklich bewirtschaftete Pflugfelder. Sozialkassen kosten einen Geldbetrag pro Runde. Arzneiwerke halbieren Krankheitsverluste mit gespeichertem Rundungsrest. Mobile Ärzteteams helfen auch auf Nachbarfeldern.

## Prüfungen und Betrieb

70 neue Industrieprüfungen, frühere Epochen und Simulationen bestehen; HTTP- und Paketnachweise in TESTBERICHT.md. Frische Partie nur mit normalen Befehlen: Industrie Runde 176, alle 98 Entdeckungen mit Kohle und betriebenem Kraftwerk/Rechenzentrum bis Runde 210. 43 PHP-Dateien, 451 Motive, 750 Startplätze mit Eisen/Kohle sowie Kamera/CSP/Pfadkorrektur geprüft.

Regelversionen 1–4 bleiben lesbar und werden beim nächsten gültigen Befehl auf 5 ergänzt. Schema bleibt 1, keine Neuinstallation. Vor Update Wartung, Browser-Sicherung und bisheriges Paket aufbewahren. Rückkehr zu altem Code braucht Sicherung vor dem Update. Konfiguration und Konten erhalten. Keine regulären Konten oder Partien bearbeitet. Grafikquelle, Prompt und Export: GRAFIKEN.md; Kontaktbild nachweise/industrie-kontakt.png. Visuelle und Zielhosting-Abnahme bleiben beim Betreiber.

## Nächste Sitzung: Stufen 13–14

1. Elektrische Bahnen und vollständige Elektrifizierung entlang der Strecke, Bahnablösung nach örtlicher Nutzbarkeit, digitale Verkehrslenkung.
2. Präzisionsbewässerung, Sensoranbau, Elektronik, Industrieroboter und benötigte Rohstoffzugänge.
3. Containerverkehr, Satellitennavigation, Informatik, Maschinelles Lernen, globale Handelsnetze und digitale Verwaltung.
4. Luftstreitkräfte, Satellitenaufklärung, Intensiv- und Genommedizin mit echten Wirkungen, Grafiken und Tests.
5. Strom-/Datennetze, KI, Hilfe, Sicherungen und Paket mitziehen; neue frische Partie prüfen.

Danach Stufen 15–16, restliche Rohstoffförderung und vorgesehene Handelswege, späte Gesellschaft, Umwelt/Katastrophen/Reparatur, vollständiger Grafiksatz. Gespeicherte Teilschritte für lange KI-Züge und umfassende strategische Transportplanung fehlen weiterhin. Nach allen Inhalten Forschungsgrenze entfernen, alle acht Epochen und Weiterspielen nach Forschungsende prüfen. Manuelle Browser-, Grafik-, Leistungs- und Zielhosting-Abnahme C bleibt offen.
`);
let s=fs.readFileSync('KURZANLEITUNG.md','utf8').replace('Version 0.5.0-b-neuzeit: installierbarer Zwischenstand der Etappe B mit 82 Entdeckungen und 102 Freischaltungen.','Version 0.6.0-b-industrie: installierbarer Zwischenstand der Etappe B mit 98 Entdeckungen, 124 Originalfreischaltungen und einer zusätzlichen Kohlevariante.');s+=`
## Update auf 0.6.0-b-industrie

Wartung einschalten, Browser-Sicherung exportieren und bisheriges Paket aufbewahren. Neues vollständiges Paket hochladen; private/config.php und gegebenenfalls private/mail.php erhalten. Stabiler Wartungseinstieg: spiel/admin.php. Paket prüfen und mit Strg+F5 neu laden. Kein Schemawechsel, keine Neuinstallation. Alte Zustände und Sicherungen der Regelversionen 1–4 bleiben importierbar. Der nächste gültige Spielbefehl ergänzt Regelversion 5 und rechnet Restbewegung genau einmal von Halb- auf Sechstelpunkte um. Eine Rückkehr zu älterem Code braucht das alte Paket und die Sicherung vor dem Update. Frühere Updateabschnitte sind Versionshistorie.
`;fs.writeFileSync('KURZANLEITUNG.md',s);
fs.appendFileSync('ENTSCHEIDUNGEN.md',`
## Industrie · Regelversion 5 · 2026-12-15

Alle Originale bleiben bytegleich. 22 Originalfreischaltungen aus Stufen 11/12 ergänzen den Stand auf 98/124. Zusätzlich eigene stabile Variante H11-I2-coal, Forschung H11, Förderertrag 3, keine eigene Kohle als Bauvoraussetzung. Sie ist in Regeln, Hilfe, Grafikmanifest und Sicherungsprüfung enthalten, nicht in die Originaldateien geschrieben. Neue Welten und Zustände vor Version 5 erhalten nötigenfalls eine nahe freie Kohlequelle. Bestehende Rohstoffe bleiben erhalten; kein Zufallsverbrauch bei der Ergänzung.

Sechs Teilpunkte pro Bewegungspunkt statt zwei, inklusive Migration alter Restbewegung mit Faktor drei. Standardlandschritt 6, Strasse 3, Fernstrasse 2, schwieriges Gelände 12. Schiffe/Bahn 6 pro Feld. Motorisierte M12-Einheiten erhalten 6 Zusatzteilpunkte, wenn sie die Runde auf einer Strasse beginnen. Die Wegvorschau berücksichtigt die Lage bei späteren Rundenanfängen. Produktions-/Arbeitswerte werden nicht umgerechnet. Agrarteam: Grundleistung 2, Faktor 2 bei Pflugfeldern; Motorbautrupp Faktor 2 bei Strasse, Brücke und Gleis. Sechs Arbeitspunkte bleiben Standard, also zwei statt drei Runden bei entsprechender Spezialisierung.

Kraftwerk: Leistung 8, benötigt angeschlossene Kohle. Stromleitungen verlaufen über eigene Felder und vier Nachbarn. Umspannwerk nötig zum Empfang an anderen Orten. Leitungskomponenten begrenzen gesamte übertragbare Leistung vorerst auf 8; lokale Erzeugung ohne Leitungen 8 je Kraftwerk. Verbraucherauswahl nach Orts-ID, darin zuerst Physikalisches Institut (1) und dann Rechenzentrum (2). Defizit schaltet ganze Verbraucher ab, keine Teilboni. Physikalisches Institut 3 ohne/6 mit Strom. Rechenzentrum 10 mit Strom, vorhandenes Recheninstitut 6 bei Ausfall. Abgeleitete Energiedaten werden nach Bau, Besitz-/Netzänderung und vor der Abrechnung neu berechnet. Leitung unter Überflutung ist unterbrochen. Elektrische Bahnen folgen mit B13; aktuelle Bahnen benötigen keinen Strom.

Serienfabrik 7 Produktion, 10 % Bonus wenn letzter fertiggestellter Auftrag dieselbe ID hat; andere Fertigstellung setzt die Serie zurück. Laufende Vorgängeraufträge dürfen enden. Düngerwerk zählt höchstens drei tatsächlich bewirtschaftete Pflugfelder, Maschinenhof je zwei. Sozialkasse Zufriedenheit +2, Unterhalt 1 Geld. Krankenhaus Gesundheit 6 und Hospital-Erholung. Arzneiwerk halbiert den krankheitsbedingten Verlust mit persistentem Hundertstelrest, Mobiles Ärzteteam mindestens 30 Ruhe-Erholung auch auf benachbarten Feldern. Motorschiff sieben Felder, sechs Passagiere, Funkstation Wasseraufklärung Radius 5.

Versorgungszug nutzt eigene Gleise und Bahnhöfe; am eigenen Bahndepot kann er gegen Restbewegung alle über Verkehr verbundenen eigenen Versorgungsposten für zwei Abrechnungen um 10 Regeneration verstärken. Versorgungsposten bleiben vom Motorisierten Versorgungstrupp baubar. Kein Bonus auf getrennte oder fremde Posten.

Konferenzabkommen: mindestens drei bekannte Zentren verschiedener Zivilisationen. Alle Beteiligten müssen einzeln zustimmen; bis dahin kein Nichtangriff. Beitrittsfrist zehn Runden, Ablehnung beendet den Vorschlag, Austritt jedes Mitglieds beendet das Abkommen. Ortsverlust beendet die Wirkung sofort. Inhalt vorerst gegenseitiger Nichtangriff ohne automatische Geld-/Wissensboni. Fremde Abkommen bleiben verborgen. KI nutzt dieselben Befehle mit Schwierigkeitsprofil-Zustimmungswerten und zehn Runden Vorschlagspause. Strategische KI-Transportplanung und gespeicherte lange KI-Teilschritte bleiben Folgearbeiten.
`);
fs.appendFileSync('GRAFIKEN.md',`
## Industrie · 0.6.0-b-industrie

Eingebautes Imagegen für 22 Originalfreischaltungen, Kohlebergwerk und Ortskern verwendet. Prompt: tools/industrial-prompt.txt. Unveränderte Quelle: spiel/assets/industrial-source.png. Reproduzierbarer Alpha-/PNG-Export: tools/industrial-assets.php, Kontaktbild: tools/industrial-contact.php → nachweise/industrie-kontakt.png. Manifestversion 5, insgesamt 451 Motive. Bauten und Ortskern 512 × 512, Einheiten und Infrastruktur 256 × 256. Der Ortskern erhält das ältere Dorfmotiv als sichtbare ältere Architektur. Kontaktbild auf hellem/dunklem Grund lokal angesehen; geringe Atlasreste werden beim Export entfernt. Quellen und Prompt bleiben im Entwicklungsprojekt, optimierte PNG und Manifest im FTP-Paket. Kein Bilddienst im Betrieb nötig. Endgültige Prüfung der Perspektive, Anschlüsse, Bewegung, Zoomstufen und zusammengesetzten Ansichten übernimmt der Betreiber manuell.
`);
