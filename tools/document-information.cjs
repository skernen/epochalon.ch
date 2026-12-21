const fs=require('fs');
const lead=`## Aktuell: 0.7.0-b-information · 2026-12-15

Stufen 13–14 aller acht Zweige sind umgesetzt: 114/130 Entdeckungen, 144/163 Originalfreischaltungen und eine eigene Kohlevariante (145 nutzbare Definitionen). Sieben von acht Epochen sind erreichbar. B und die Auslieferungsabnahme C sind weiterhin unvollständig. Regelversion 6; Datenbankschema bleibt 1.

73 neue Informationszeitalter-Prüfungen sowie 71 Industrie-, 67 Neuzeit-, 69 Mittelalter-, 68 Antike-, 157 Simulations- und 21 Grundprüfungen bestanden. 44 PHP-Dateien, 472 Spielmotive, Logo-/Favicon-Exporte, Kamera, CSP und Asset-Pfade geprüft. 750 zufällige Startplätze bieten Eisen und erreichbare Kohle. Die neue frische Partie verwendet nur normale Spielbefehle mit Seed 2027, Einsteiger und zwei KI-Gegnern; den genauen Endstand und HTTP-Nachweis nennt TESTBERICHT.md.

Neue Systeme: echte Elektrifizierung mit Strombedarf und kompatiblem Dampfverkehr, Prioritäten für Ortsverbraucher, getrennte Datennetze, Container-Seehandel, Flugzeug-/Satellitenaufklärung, sensorbasierte Landwirtschaft, Elektronik/Robotik und spätere Medizin/Verwaltung. Logo, Favicons und die eigenständige öffentliche Startseite mit Q1 2027 bleiben erhalten. Reguläre Konten und gespeicherte Partien wurden nicht bearbeitet. Visuelle und Zielhosting-Abnahme übernimmt der Betreiber manuell. Als Nächstes folgen Stufen 15–16; frühere Abschnitte unten sind Historie.

`;
for(const file of ['ENTWICKLUNGSSTAND.md','TESTBERICHT.md'])fs.writeFileSync(file,lead+fs.readFileSync(file,'utf8'));
fs.writeFileSync('B-FAHRPLAN.md',`# Etappe B · 0.7.0-b-information

F, T und Stufen 1–14 aller acht Zweige: 114/130 Entdeckungen, 144/163 Originalfreischaltungen plus eigene Kohlevariante, sieben von acht Epochen, 472 Spielmotive. Es fehlen 16 Entdeckungen und 19 Originalfreischaltungen. Die vollständige Hilfe kennzeichnet Stufen 15–16 als noch im Ausbau. B und C sind noch nicht abgeschlossen.

## Neuer Umfang

Tropfbewässerung, Agrarsensorzentrale, Elektronikwerk, Roboterfabrik, elektrifizierte Bahnstrecke, Elektrozug, Verkehrszentrale, Containerschiff, Containerterminal, Ozeanscanner, Datenleitung, Datennetzknoten, KI-Rechenzentrum, Handelszentrale, Digitales Rathaus, Aufklärungsflugzeug, Flugplatz, Satellitenzentrum, Universitätsklinik und Genomlabor. Neuer Ortskern mit älterer Architektur; Logo und Favicons bleiben erhalten.

Elektrifizierung beginnt auf vorhandenen eigenen Gleisen mit echtem Stromanschluss und wächst über verbundene Felder. Alte Gleise bleiben erhalten; Dampfzüge nutzen auch elektrifizierte Strecken. Elektrozüge tragen sechs Einheiten und fahren 18 Felder pro Runde. Ein Stromnetz mit elektrischen Gleisen reserviert zwei Energie für Traktion. Bei Strom-/Gleisunterbruch stoppt der Auftrag. Neue Dampfzugaufträge bleiben verfügbar, solange eine vom Ausgangsort erreichbare eigene Bahnhofverbindung nicht elektrisch nutzbar ist. Aufwertung braucht nutzbare elektrische Verbindung und kompatiblen bestehenden Restweg. Verkehrszentrale ersetzt den Bahnhof; beginnt die Runde dort, erhält ein Zug vier zusätzliche Gleisfelder in dieser Runde.

Ortsverbraucher können priorisiert werden, einschliesslich erforschter künftiger Gebäude. Erzeugung und Leitungskapazität bleiben je bisherigem Modell bei acht. Ersatzanlagen derselben Familie werden niemals gleichzeitig versorgt. Bei fehlender Versorgung funktionieren vorhandene Vorgänger wieder; laufende und wartende Aufträge bleiben erhalten. Tropfbewässerung braucht den über Verkehr angeschlossenen zuständigen Ort und verbraucht ein Energie pro Feld. Vorhandene Bewässerung bleibt als Rückfall erhalten. Feldverbrauch folgt nach Ortsverbrauchern.

Datennetze verlaufen über eigene durchgehende Datenleitungen und Netzknoten mit vier Nachbarn; Stromleitungen und Strassen ersetzen sie nicht. Jede weitere verbundene Universität liefert ein Wissen, höchstens fünf. Seehandel braucht zwei eigene Terminals und einen bekannten schiffbaren Wasserweg. Das Containerschiff wird für die Route verbraucht. Einnahme vier Geld, Handelszentrale zusätzlich zwei Routenplätze und 20 Prozent Seehandelsbonus mit Restausgleich. Unterbruch oder Terminalverlust pausiert die Route.

Flugzeuge bleiben am Heimatflugplatz und klären pro Runde ein Zielgebiet im Radius sechs auf; Satellitenzentren wählen frei ein Feld und seine acht Nachbarn. Die Sicht endet mit dem Rundenabschluss, letzter bekannter Stand bleibt gespeichert. Jeder Akteur hat ein eigenes Rundenlimit. Fremde Aufträge werden nicht übertragen. KI nutzt dieselben Befehle für Aufklärung, Seehandel und Stromprioritäten. Strategische Netzausbau- und Transportplanung bleibt auszubauen.

## Betrieb und Prüfungen

Regelversionen 1–5 werden beim nächsten gültigen Befehl deterministisch auf 6 ergänzt, ohne erneute Bewegungsskalierung. Schema 1, keine Neuinstallation. Vor Update Wartung einschalten, Browser-Sicherung und bisheriges Paket aufbewahren, Konfiguration erhalten. Rückkehr zu altem Code benötigt die Sicherung vor dem Update. Keine regulären Konten oder Partien bearbeitet.

73 neue Wirkungs-/Unterbrechungsprüfungen und alle bisherigen Epochen-/Simulationsprüfungen bestanden. Details zu HTTP, Wiederherstellung, frischer Partie und Paket stehen in TESTBERICHT.md. Grafikquelle/Prompt/Export: GRAFIKEN.md; Kontaktbild nachweise/information-kontakt.png. Visuelle Browserprüfung, Zoom-/Leistungsprüfung und Zielhosting-Abnahme bleiben beim Betreiber.

## Nächste Sitzung: Stufen 15–16

1. Originalfolgen aller acht Zweige abgleichen; letzte 16 Entdeckungen und 19 Originalfreischaltungen samt Bedingungen, Grafiken und Tests umsetzen.
2. Restliche Rohstoffförderung und vorgesehene Handelszugänge, spätere Energie-/Daten-/Verkehrsvarianten, Umwelt und Gesundheit/Gesellschaft vervollständigen. Bisherige Nummernwerte und Kapazitäten bleiben dokumentierte Arbeitsvorgaben.
3. Ablösungen, vollständige Streckenversorgung, Aufwertung und Bestand für die letzten Nachfolger prüfen. KI-Netzausbau, strategische Transportplanung und gespeicherte Teilschritte für lange KI-Züge fehlen weiterhin.
4. Nach allen Inhalten die Forschungsgrenze entfernen, acht Epochen und Weiterspielen nach Forschungsende aus frischer Partie nachweisen. Gesamten Grafiksatz und Inhaltsverknüpfungen kontrollieren.
5. Auslieferungsabnahme C mit Betreiberprüfung ergänzen; keine Veröffentlichung ohne eigenen Auftrag. Sicht-/Bedienungs-/Leistungs- und Zielhostingprüfungen liegen weiterhin beim Betreiber.
`);
let s=fs.readFileSync('KURZANLEITUNG.md','utf8').replace('Version 0.6.1-b-industrie: installierbarer Zwischenstand der Etappe B mit 98 Entdeckungen, 124 Originalfreischaltungen und einer zusätzlichen Kohlevariante.','Version 0.7.0-b-information: installierbarer Zwischenstand der Etappe B mit 114 Entdeckungen, 144 Originalfreischaltungen und einer zusätzlichen Kohlevariante.');s+=`
## Update auf 0.7.0-b-information

Wartung einschalten, Browser-Sicherung exportieren und bisheriges Paket aufbewahren. Neues vollständiges Paket hochladen, private/config.php und gegebenenfalls private/mail.php erhalten. Stabiler Einstieg: spiel/admin.php. Paket prüfen und mit Strg+F5 neu laden. Schema bleibt 1, keine Neuinstallation. Zustände/Sicherungen der Regelversionen 1–5 bleiben lesbar, nächste gültige Änderung ergänzt Version 6. Restbewegung wird dabei nicht erneut skaliert. Rückkehr zu älterem Code braucht altes Paket und Sicherung vor dem Update. Stromprioritäten, Seehandelsreste, Aufklärungsrunden und temporäre Sicht werden mitgespeichert.
`;fs.writeFileSync('KURZANLEITUNG.md',s);
fs.appendFileSync('ENTSCHEIDUNGEN.md',`
## Informationszeitalter · Regelversion 6 · 2026-12-15

20 Originalfreischaltungen aus Stufen 13/14 ergänzen den Stand auf 114/144; Kohlevariante bleibt zusätzlich. Originaldateien unverändert. Regelversion 6 ergänzt Aufklärungsliste, Akteursrunden, Seehandelsrest und Stromprioritäten ohne Bewegungsskalierung; Schema 1.

Elektrische Traktion reserviert vor Ortsverbrauchern zwei Energie je versorgtem Gleisnetz. Elektrifizierte Gleise leiten Strom und benötigen einen Anschluss an Kraftwerk/Stromleitung. Jedes befahrene Feld muss elektrisch und tatsächlich versorgt sein. Bestehende normale Gleise bleiben erhalten; Dampfbetrieb bleibt auf allen legalen Gleisen möglich. Elektrozug 18 Felder, sechs Passagiere, Kosten 32, positiver Aufwertungspreis zum Dampfzug acht. Alte Züge und laufende Aufträge bleiben bestehen. Neue Dampfzugaufträge erst unterdrücken, wenn alle vom Ort erreichbaren eigenen Bahnhofverbindungen elektrisch nutzbar sind. Aufwertung erhält Erfahrung und Restweg nur bei vollständiger elektrischer Nutzbarkeit. Verkehrszentrale ersetzt Bahnhof; Reichweitenbonus vier Felder gilt bei Rundenbeginn an der Zentrale, wird nicht durch mehrfaches Anfahren gestapelt.

Stromprioritäten können erforschte künftige Ortsverbraucher vorziehen. Grundwerte je Ortsverbraucher: Physikalisches Institut 1, Rechenzentrum 2, KI-Rechenzentrum 3, Roboterfabrik 2, Elektronikwerk 1, Digitales Rathaus 1, Universitätsklinik 2. Pro Ersatzfamilie genau ein versorgter Vertreter. Reicht der Strom nicht für den Nachfolger, vorhandenen Vorgänger prüfen. Keine Doppelboni oder doppelter Bedarf. Hypothetische Bauprüfung verwendet eigene Datenschnappschüsse und verändert keinen Bestand. Spieleransichten werden von PHP-Referenzen getrennt und projizieren auch gespeichertes fremdes Ortswissen auf öffentliche Felder.

Tropfbewässerung benötigt eine vorhandene Farm, einen eigenen Verkehrsanschluss zum zuständigen eigenen Stromempfänger und ein Energie. Nach Ortsverbrauchern, Vergabe nach Orts-ID und Feldreihenfolge. Sie gibt zwei Nahrung; vorhandene alte Bewässerung bleibt bei Stromausfall wirksam und zählt bei laufender Tropfbewässerung nicht zusätzlich. Agrarsensorzentrale hebt die Zwei-Felder-Grenze des Bodenlabors auf. Elektronikwerk versorgt +3 Wissen/+3 Produktion; Roboterfabrik +10 Produktion und bisheriger Serienbonus 10 Prozent. Digitales Rathaus zwei Handwerkerstellen und sechs Aufträge. Universitätsklinik Gesundheit 8, Hospital-Erholung und Wissen 4; Genomlabor Krankheitsverkürzung 3, mindestens eine Abrechnung, Wissen 3.

Datennetz: eigene durchgehende Leitungen mit vier Nachbarn und Netzknoten; jede weitere verbundene Universität ein Wissen, höchstens fünf. Unabhängig vom Stromnetz. Seehandel: zwei eigene Containerterminals, bekannter schiffbarer Wasserweg, freier ausgehender Handelsplatz und eigenes Containerschiff am Ausgangsterminal. Das Schiff wird in die Route überführt; keine Versicherungszahlung für diesen Verbrauch. Grundwert vier direktes Geld, Handelszentrale zwei zusätzliche Plätze insgesamt drei und Seehandel +20 Prozent mit Hundertstelrest. Ausfall pausiert statt zu löschen. Kein automatischer fremder Hafenzugang und keine See-Blockaderegel in diesem Schritt. Ozeanscanner sechs Felder Sichtweite, also vier mehr als Standard.

Flugzeugaufklärung: eigenes stationäres Flugzeug am eigenen Heimatflugplatz, Ziel im Chebyshev-Radius sechs, Ziel plus acht Nachbarn. Satellit: eigenes Zentrum, beliebiges Ziel plus acht Nachbarn. Ein Befehl je Akteur und Runde, Sicht bis zum nächsten Rundenabschluss; danach Erinnerungsstand. Ziel kann unbekannt sein. Server prüft Besitz, Grenzen und Rundenlimit. Ansicht und Sicherung erhalten Restgültigkeit, eigene Befehle und Kartenwissen. Fremde Aufträge bleiben verborgen. KI verwendet dieselben Befehle und ihren gespeicherten Zufall; strategische Netz-/Transportplanung und lange KI-Teilschritte bleiben Folgearbeiten.
`);
fs.appendFileSync('GRAFIKEN.md',`
## Informationszeitalter · 0.7.0-b-information

Eingebautes Imagegen für 20 neue Freischaltungen und einen Ortskern verwendet. Prompt: tools/information-prompt.txt. Unveränderte Quelle: spiel/assets/information-source.png. Reproduzierbarer Export: tools/information-assets.php; Kontaktansicht: tools/information-contact.php → nachweise/information-kontakt.png. Manifestversion 6, 472 Spielmotive. Bauten/Ortskern 512 × 512, Einheiten/Infrastruktur 256 × 256. Der Generator lieferte sichtbare Zellentrenner und einen hellen Hintergrund: Export erkennt Trennlinien, schneidet innerhalb der Zellen und entfernt randverbundenes Weiss, ohne eingeschlossene helle Bildteile zu löschen. Kontaktbild auf hellem/dunklem Grund lokal angesehen. Quellen/Prompt bleiben im Entwicklungsprojekt, optimierte PNG im FTP-Paket. Logo und Favicons bleiben unverändert. Manuelle Prüfung der zusammengesetzten Ansichten, Perspektive, Zoom und Bewegung bleibt beim Betreiber.
`);
