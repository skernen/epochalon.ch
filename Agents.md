## 1. Auftrag und Arbeitsweise

Entwickle Epochalon als eigenständiges rundenbasiertes Aufbaustrategiespiel im Browser. Erzeuge Code, Daten, statische Grafiken, Tests und ein unmittelbar hochladbares Paket. Lies zuerst die Projektanweisungen und vorhandenen Dateien. Erhalte fremde Änderungen und die eigenständige öffentliche index.html mit dem geplanten Entwicklungsstart Q1 2027. Lege das Spiel standardmässig in /spiel/ ab. Schreibe Benutzeroberfläche, Hilfe und Betriebsanleitung auf Deutsch mit Schweizer Rechtschreibung, UTF-8 und de-CH.

Der Spieler gründet eine erste Siedlung und erlebt bis in eine plausible Zukunft, wie sich seine Gesellschaft und Landschaft verändern. Civilization I dient als Orientierung für historischen Massstab und den Wechsel zwischen Weltkarte und Ortsansicht. Entwickle eigene Gestaltung, Texte, Karten, Regeln, Grafiken und Bedienung.

Festgelegt sind der technische Kern, FTP und Browser als einziger Betriebsweg, die Runden, Welt- und Ortsansicht, die Forschungsgrenzen, die wirtschaftlichen Grundsätze und die grafische Richtung. Zahlenwerte, die konkreten Inhaltswirkungen, Betriebsdetails, Epochenübergang und offene Regeln sind anpassbare Arbeitsvorgaben. Halte Annahmen in einer Entscheidungsdatei fest. Arbeite in den Etappen aus Abschnitt 10. Beginne unmittelbar mit Implementierung und Tests. Bewahre nach jeder Etappe einen lauffähigen Stand und dokumentiere offene Arbeiten für die nächste Codex-Sitzung.

### Fortlaufende Versionspflege

Ergänze für jede neue ausgelieferte Version einen Eintrag ganz oben in `spiel/private/versions.json` (Version, ISO-Datum, Titel, Änderungen). Diese Datei ist die zentrale Quelle für die öffentliche Seite `spiel/versionen.php`, den Markdown-Download und die Paketversion. `tools/package.php` prüft die Daten und erzeugt `VERSIONSVERLAUF.md` automatisch; keine Versionsnummern mehr separat im Paketwerkzeug festlegen. Öffentliche Einträge enthalten verständliche Änderungen, keine Geheimnisse oder ungeprüften Abnahmebehauptungen. Die eigenständige Startseite mit Entwicklungsstart Q1 2027 bleibt erhalten.

## 2. Hosting, Installation und Aktualisierung

**Der Betreiber braucht nur Dateitransfer und Browser.** Vorausgesetzt werden HTTPS, unterstütztes PHP mit PDO MySQL, eine über das Hosting-Panel bereitgestellte MySQL-Datenbank mit InnoDB und utf8mb4 sowie Zugangsdaten. Dokumentiere getestete Versionen, Erweiterungen, Rechte und Speicherbedarf.

Liefere einen entpackten Upload-Ordner und ein gleichwertiges ZIP. Ermögliche Upload per FTP-Client, vorzugsweise FTPS oder SFTP, oder Dateimanager im Browser. Keine Shell, Paketmanager, manuellen SQL-Importe, Cronjobs, dauerhaften Prozesse oder Build-Schritte auf dem Webspace voraussetzen. Lokale Entwicklungswerkzeuge sind zulässig. Bündle Produktionscode, Abhängigkeiten, Schriften, Grafiken und Lizenzen lokal. Der Betrieb funktioniert ohne CDN und ohne Bildgenerierungsdienst.

Verwende portable Unterverzeichnisse und relative Pfade ohne zwingendes URL-Rewriting, etwa index.php, setup.php und api.php. Verwahre Konfiguration, Daten, Logs und Backups ausserhalb des Webroots oder in einem nachweislich vom Webzugriff ausgeschlossenen Bereich. Prüfe den Schutz vor Speicherung von Geheimnissen mit einer harmlosen Testdatei. Bei fehlendem Schutz konkrete Abhilfe zeigen. Schreibrechte auf nötige Ordner beschränken. Trenne aktualisierbaren Code von dauerhaften Nutzerdaten.

### Browserassistent

1. Verhindere, dass Besucher die Erstinstallation übernehmen. Binde ein zufälliges Einmalgeheimnis an eine Sitzung. Biete dafür eine Bestätigungsdatei an, die der Betreiber per FTP in den geschützten Bereich lädt. Prüfe Besitz, Ablauf und Einmalverwendung. Lösche die Datei nach Prüfung. Vorher keine Datenbankänderung oder öffentliche Systemdiagnose.

2. Prüfe HTTPS, PHP, Erweiterungen, Sitzungen, Rechte, Paketvollständigkeit, Asset-Manifest und Hosting-Limits. Erkläre jede Abhilfe ohne Terminal. Ermögliche wiederholte Prüfung.

3. Erfasse DB-Host, Port, Namen, Benutzer, Passwort und optional ein streng validiertes Tabellenpräfix. Teste Rechte und Verbindung. Bestehende Installationen erkennen, fremde Tabellen schützen, Konfiguration atomar speichern. Geheimnisse aus URLs, Logs und Fehlermeldungen heraushalten.

4. Erstelle Schema und Indizes mit versionierten Migrationen. Validiere und importiere die beiden JSON-Dateien. Richte das erste Administratorkonto mit selbst gewähltem Passwort ein. Keine Standardzugänge.

5. Nutze eine exklusive Sperre und fortsetzbare Schritte für kurze PHP-Laufzeiten. Prüfe vor Abschluss alle Daten. Sperre Setup danach dauerhaft in Konfiguration und Datenbank. Erneuter Upload oder verlorene Konfiguration darf keine Kontoübernahme erlauben. Biete einen geschützten Wiederherstellungsweg.

### Updates und Datensicherung

Erstelle ein Adminmenü für Wartungsmodus, Versionsprüfung, Inhaltsvalidierung, Sicherung und Migrationen. Ablauf für den Betreiber: Wartung einschalten, Daten und bisheriges Paket sichern, neue Dateien hochladen, im Browser prüfen und Migration starten. Erhalte Konfiguration, Konten und Spielstände. Halte den Wartungseinstieg stabil. Sperre parallele Migrationen. Nutze Prüfpunkte und idempotente Schritte wegen impliziter Commits bei MySQL-Schemaänderungen. Bei Fehlern Wartungsmodus behalten und Rückkehr zu vorherigem Paket und Backup ermöglichen.

Biete authentifizierten Export und Wiederherstellung des eigenen versionierten Sicherungsformats an. Prüfe Integrität, Version und Grösse. Verlange erneute Anmeldung und Bestätigung vor dem Überschreiben. Keine Ausführung fremder SQL- oder PHP-Dateien. Erstelle eine kurze KURZANLEITUNG.md mit Zielverzeichnis, Beispiel-URLs, Erstinstallation, Updates, Sicherung und Wiederherstellung über FTP und Browser.

## 3. Benutzerverwaltung

- Rollen Administrator und Spieler. Administratoren können selbst spielen. Standardmässig geschlossene Registrierung mit Benutzeranlage oder zeitlich begrenzter Einladung durch Administratoren. Öffentliche Registrierung optional aktivierbar. Betrieb ohne Mailserver ermöglichen.

- Anmeldung, Abmeldung, Passwortwechsel, Profil, eigene Partien, neue Partie, Fortsetzen und Archivieren. Mehrere Partien je Konto. Konten von Zivilisationen trennen. Administratoren dürfen sperren, entsperren, Sitzungen widerrufen und Rollen ändern. Schütze den letzten aktiven Administrator.

- Einmalige, kurzlebige Passwortreset-Codes nach Identitätsprüfung durch den Administrator, nur als Hash speichern. Dokumentiere eine Wiederherstellung des letzten Administrators mit neuem FTP-Besitznachweis, Protokollierung und Sitzungswiderruf. Setup bleibt gesperrt.

- Nutze password_hash, password_verify und password_needs_rehash, sichere PHP-Sitzungen mit Strict Mode, Secure, HttpOnly und SameSite, neue Sitzungs-ID bei Anmeldung oder Rechtewechsel, Ablauf und wirksame Abmeldung. Begrenze Anmelde- und Resetversuche. Verwende neutrale Fehlermeldungen.

- Prüfe bei jeder Anfrage serverseitig Rolle, Kontostatus, Partiezugehörigkeit und Zugrecht. Schütze Änderungen mit CSRF-Token. GET bleibt lesend. Nutze parametrisierte DB-Abfragen, erlaubte Werte für dynamische Bezeichner, kontextgerechte Ausgabekodierung und restriktive Content Security Policy. Protokolliere administrative Aktionen ohne Geheimnisse. Adminrechte gewähren kein Zugrecht in fremden Partien.

## 4. Verbindlicher Spielzustand

PHP berechnet Regeln, Wege, Zufall, KI und Runden. MySQL speichert den verbindlichen Spielstand. HTML, CSS und JavaScript übernehmen Darstellung, Eingaben, Vorschauen und Animationen. Übertrage nur für den jeweiligen Spieler sichtbare Daten.

Modelliere Konten, Partien, Teilnehmerplätze für Mensch oder KI, Zivilisationen, Welt, Sichtbarkeit, Orte, Bevölkerung, Bauten, Feldverbesserungen, Einheiten, Aufträge, Forschung, Wirtschaft, Infrastruktur und Zugprotokoll. Trenne Inhaltsdefinitionen von Spielständen. Speichere Seed, Zufallszustand, Regelversion, Runde, Phase und Zustandsversion. Gleicher Ausgangszustand und gleiche Befehle müssen dasselbe Resultat liefern.

Befehle enthalten Partie-ID, eindeutige Befehls-ID, erwartete Zustandsversion, Aktion und Parameter. Ermittle Spieler aus der Sitzung. Sperre den Partiedatensatz in einer Transaktion, erkenne Wiederholungen vor dem Versionsvergleich und speichere Zustand und Quittung zusammen. Doppelklick, Wiederholung nach Netzabbruch oder zwei Tabs dürfen keine Aktion doppelt buchen. Bei Konflikten sichtbaren Stand aktualisieren.

Automatisch nach gültigen Änderungen speichern. Erhalte Restbewegung, laufende Forschung, Baufortschritt, Kartenwissen und Aufträge. Lange KI-Züge in gespeicherte, wiederholbare Teilschritte zerlegen. Einzelspieler mit zwei oder drei Computergegnern zuerst. Verwende für Menschen und KI dieselben Befehle. Bereite weitere menschliche Plätze für späteren Multiplayer vor.

## 5. Welt, Steuerung und Runden

1. Erzeuge zu Spielbeginn die ganze Welt aus einem Seed. Quadratraster mit acht Nachbarn. Kalte Pole oben und unten, wärmere und tendenziell feuchtere Mitte, Wüsten, Meere und Flüsse. Prüfe zusammenhängende Landmassen. Bevorzuge mittlere bis grosse Inseln, erlaube selten kleine. Platziere alle Zivilisationen zufällig mit Mindestabstand, Nahrung und Bewegungsraum.

2. Trenne Boden, Relief, Vegetation, Wasser, Rohstoffe, Nutzung, Verkehrsnetze und Sicht. Erträge, Bewegungskosten und Baubedingungen sind Daten. Zeige unerforschte Gebiete verdeckt und erkundete als letzten bekannten Stand.

3. Ziffernblock 7/8/9, 4/6, 1/2/3 für acht Richtungen. 8 ist Norden, 9 Nordosten. Taste 5 vorläufig für Warten. Biete Maussteuerung. Tastenkürzel respektieren Dialoge und Textfelder.

4. Optimiere Wege nach Ankunftsrunde und Restbewegung. Berücksichtige Gelände, Diagonalen, Strassen, Brücken, Bahn, Fähren und Ein-/Ausstieg. Nutze ganzzahlige Teilpunkte. Verhindere illegale Abkürzungen durch Ecken. Zeige Ziel, Strecke und Ankunftsrunde. Plane bei Änderungen neu oder erkläre die Unterbrechung.

5. Bewegung und Infrastrukturbau über mehrere Runden mit Fortschritt, Abbruch und neuen Aufträgen. Spielzeit schreitet ausschliesslich in Runden voran. Enter oder Schaltfläche als Standard. Optionales automatisches Weiterschalten nur ohne nötige Eingaben. Vor jeder Runde prüfen und bei Gefahr, neuen Ereignissen, fertigen Aufträgen, Forschungsauswahl oder Benutzereingriff anhalten.

6. Dokumentiere die Reihenfolge von Spielerbefehlen, KI, Aufträgen, Versorgung, Erträgen, Wachstum, Produktion, Forschung, Ereignissen und Auffrischung. Jede Wirkung einmal pro Runde buchen. Zeige einen kurzen Rundenbericht mit anklickbaren Orten.

7. Einheiten erhalten Angriff, Verteidigung und Geschwindigkeit. Gewichte zufällige Kampfergebnisse nach Angriff A und Verteidigung D. Startvorschlag A/(A+D) bei positiven Werten. Definiere zivile Sonderfälle. Die KI wählt gewichtet zufällig zwischen sinnvollen Entwicklungen. Einsteiger senkt KI-Chancen und Entwicklungstempo, Normal nutzt gleiche Grundwerte, Herausforderung begünstigt KI. Speichere die drei erweiterbaren Profile als Daten.

## 6. Orte und Wirtschaft

Öffne Siedlungen, Dörfer und Städte von der Karte. Zeige die tatsächlichen Gebäude als Illustration an definierten Bildplätzen, bewirtschaftete Felder, Erträge, Versorgung, Vorräte und Bauaufträge mit Restdauer. Pro abstrakter Bevölkerungseinheit höchstens ein verfügbares Feld oder eine Spezialistenstelle. Ein Feld liefert seinen Ertrag nur einmal.

| Grösse | Abrechnung |
| - | - |
| Nahrung | Lokal. Ernte plus Import minus Export und Verbrauch. Überschüsse speichern, bei Nahrung und Wohnraum wachsen. Bei Mangel Vorrat verbrauchen, dann Bevölkerungsverlust ankündigen. |
| Produktion | Lokal für Bauten und Einheiten. Infrastruktur benötigt Arbeitsrunden. Siedler kosten zusätzlich Bevölkerung. |
| Geld | Landesweit für Handel, Unterhalt, Modernisierung und Baubeschleunigung. Zeige Kosten vor Bestätigung. |
| Wissen | Landesweit in eine aktive Forschung investieren. |
| Kultur | Ortsbeiträge und Gesamtwert für Zufriedenheit und Einfluss. |
| Energie | Versorgung je Netz aus Erzeugung, Bedarf und Anschlüssen. Ausfälle bei Anlagen anzeigen. |

Der Spieler verteilt Wirtschaftserträge auf Geld, Wissen und Kultur. Summe 100 %, Startvorschlag 40/40/20. Runde deterministisch mit Restausgleich. Direkterträge und Unterhalt separat buchen. Sichere Grundwissen, Nahrung und Produktion ab Gründung.

Berechne Vernetzung aus realen Verbindungen. Trenne Verkehr, Güter, Strom und Daten. Versorge Defizitorte weitgehend automatisch mit Nahrung aus Überschüssen. Begrenze durch Vorrat und Kapazität, vermeide Mehrfachtransfers. Berechne nach Bau, Unterbruch oder Eigentümerwechsel die betroffenen Netze neu. Zeige die Ursachen für Veränderungen von Gesundheit, Zufriedenheit, Handel, Stabilität und Umwelt.

Rohstoffzugang setzt Wissen, entdecktes Vorkommen, passende Förderanlage und Anschluss an das Netz des Verbrauchers voraus. Plane Holzfällerlager für Holz, Steinbruch für Stein, Gestüt für Pferde, Kupfer-, Eisen-, Kohle-, Lithium- und Spezialminen für die entsprechenden Erze und Seltenen Erden sowie Öl- und Gasförderanlagen. Definiere Varianten der JSON-Grundtypen Erzgrube und Bergwerk mit stabilen IDs. Die erste Mine muss ohne ihren eigenen Ertrag baubar sein. Bei Wegfall der letzten Quelle abhängige Aufträge nachvollziehbar pausieren. Vorerst zählt Zugang pro Netz. Mengen, Lager und Erschöpfung bleiben erweiterbar.

## 7. Forschung und automatisch erzeugte Spielhilfe

Lies die zwei bereitgestellten Originaldateien vollständig und übernimm sie beim Paketbau in den geschützten Inhaltsbereich. Fehlt eine, benenne sie und bearbeite parallel mögliche Aufgaben. Bewahre die Originale.

- Epochalon-Entdeckungsbaum.json v0.2 enthält nodes mit id, name, branch, era, needs sowie branches, eras, maxChoices, maxActivePerCivilization und examples.

- Epochalon-Forschungsfolgen.json v0.1 verweist über researchVersion auf 0.2. effects[].id verbindet die Forschung, unlocks enthält je Objekt id, name, type, researchId, replaces und condition. description beschreibt den Effekt.

- Importkontrolle der Erstfassung: 130 Entdeckungen, acht Epochen, acht Zweige, 31 zivile (Z) und 13 militärische Einheiten (M), 95 Ortsbauten (B), 24 Infrastrukturtypen (I), somit 163 Freischaltungen und 60 Ablösungen. Erlaube Erweiterungen ohne fest kodierte Gesamtzahlen.

- Prüfe eindeutige IDs, Versionsbezug, gültige Referenzen, Zyklen, Erreichbarkeit und Ablösungsketten. Alle needs gelten gemeinsam. Zu Beginn stehen nur F und T zur Wahl. Pro Zivilisation höchstens eine aktive Forschung. Zeige in der Auswahl ausschliesslich verfügbare Entdeckungen, höchstens acht. Importe mit mehr als acht möglichen Alternativen zurückweisen. Prüfe dafür die maximale Breite des Abhängigkeitsgraphen über transitive Abhängigkeiten und maximales bipartites Matching. Übernimm alle examples als Tests.

- Generiere die vollständige Hilfe aus aktiven Daten. Verlinke Voraussetzungen und Folgen in beide Richtungen. Zeige Kosten, Wirkungen, Ablösungen, Status mit Symbol und Text, grün für erforscht, gelb für verfügbar, grau für gesperrt sowie Fortschritt für laufende Forschung. Nach Abschluss aller Entdeckungen entfällt die Auswahlpflicht.

- Übersetze description und condition in maschinenlesbare Regeln mit erlaubten Operationen, Werten, Einheiten, Geltungsbereich und Bedingungen. Kein Ausführen von Freitext. Ordne jeder Freischaltung Regel, Bild und Test zu.

- replaces enthält eine Objekt-ID. Sperre neue Aufträge für den Vorgänger erst, wenn der Nachfolger vor Ort für denselben Zweck nutzbar ist. Prüfe etwa die vollständige Elektrifizierung einer Bahnverbindung. Bestand bleibt, laufende Aufträge dürfen fertig werden, wartende veraltete Aufträge pausieren. Freiwillige Aufwertung zur positiven Kostendifferenz erhält Erfahrung und kompatible Aufträge. Keine Doppelboni. Strassen und Schienen dürfen koexistieren.

- Konfiguriere Kosten und offene Werte separat. Vorläufiger Epochenwechsel bei Erreichen der nächsten Epoche in vier Zweigen. Zeige den Übergang und verändere Ortsgrafiken unter Erhalt älterer Bauten. Epochen je Zivilisation berechnen, ohne zusätzliche Forschungssperren. Nach der letzten Epoche weiterspielen. Siegbedingungen sind offen.

## 8. Grafiken erstellen und ausliefern

**Erzeuge die statischen Grafiken als echte Dateien im Projekt.** Nutze die Bildgenerierung in Codex für eigenständige Illustrationen, sofern verfügbar. Nutze lokale Grafikwerkzeuge für Raster, technische Formen, Varianten, Freistellung und Export. Fehlt ein Bildgenerator, zeichne eigene nutzbare Assets lokal und kennzeichne Abweichungen von der angestrebten Malqualität. Prompts, leere Platzhalter und generische Farbrechtecke erfüllen die Abnahme nicht.

### Verbindliche Gestaltung

Wenn vorhanden, verwende das freigegebene Bild der Variante A mit transparenten Einheitenkreisen als Stilreferenz. Folgender Stilbrief funktioniert auch eigenständig.

> Realistisch gemalte historische Landkarte in Gouache und Tempera. Natürliche Wiesen in warmem Grün, goldene Äcker, tiefblauer Ozean, türkisfarbene Ufer, felsige schneebedeckte Berge. Klare Silhouetten, feine Textur. Licht von links oben, weiche kurze Schatten. Landschaft in annähernder Draufsicht, Gebäude, Bäume und Figuren leicht von vorne. Norden oben. Quadratische horizontal und vertikal ausgerichtete Felder. Einheitliche Perspektive und Grösse. Einzelmotive freigestellt mit sauberem Alphakanal. Schrift, Rasterlinien, Sockel, Einheitenkreise und Bedienelemente aus den Motiven heraushalten.

Baue eine Referenzszene aus 12 × 8 Feldern mit denselben modularen Assets wie die Zufallswelt. Westlich Küste, Anleger und Segelboot. Ein Fluss fliesst aus dem nördlichen Gebirge unter einer Holzbrücke nach Südwesten. Östlich der Brücke ein Dorf mit roten Dächern, Äcker und eine Mine. Ein Reisender und ein Feldarbeiter tragen dynamische Markierungen. Die Szene dient als Grafiktest. Das eigentliche Spiel nutzt den Weltgenerator.

### Statischer Grafiksatz der Gesamtfassung

- Terrain mit nahtlosen Varianten für Grasland, Steppe, Wüste, Tundra, Schnee, Eis, Sumpf, Flach- und Tiefwasser.

- Übergänge mit Innen- und Aussenecken, Küsten, Stränden, Flüssen, Mündungen, Seen, Schnee-, Sand- und Vegetationsrändern.

- Hügel, Felsen, Gebirge mit und ohne Schnee, Laub-, Nadel- und Regenwald, Palmen und Baumgruppen.

- Alle zehn Vorkommen und Förderanlagen, Äcker, Bewässerung und weitere Verbesserungen.

- Endstücke, Kurven, Diagonalen, Kreuzungen, Abzweigungen, Brücken und Fähranleger für Verkehrswege, Strom- und Datenleitungen sowie Bewässerung.

- Siedlung, Dorf und Stadt in Epochenvarianten. Illustrierte Ortsansicht mit Hintergrund und kombinierbaren Bauten. Erhalte ältere Architektur sichtbar.

- Sämtliche zivilen und militärischen Einheiten mit passender Blickrichtung, Silhouette und Anker für Füsse oder Wasserlinie.

- Eigene skalierbare SVG-Symbole für Ressourcen, Aktionen, Forschung, Status, Hilfe und Kartenlegende.

Führe ein versioniertes Asset-Manifest mit Schlüssel, Inhalts-ID, Quelle, Datei, Atlas, Ausschnitt, Abmessungen, Anker, Ebene, Variante und Herkunft/Lizenz. Erlaube gemeinsam genutzte Basismotive mit unterscheidbaren Aufsätzen. Behalte editierbare Quellen im Entwicklungsprojekt und packe optimierte Webdateien in das Upload-Paket.

Starte bei 256 × 256 px für Landschaft und Einheiten, 128 × 128 für Rohstoffsymbole und 512 × 512 für Orte. Exportiere transparente PNG oder verlustfreie WebP. Packe Texturatlanten mit Randwiederholung gegen Nähte. Prüfe Motive auf hellem und dunklem Grund, abgeschnittene Schatten und weisse Ränder.

Zeichne unter jeder beweglichen Einheit einschliesslich Schiffen eine leicht abgeflachte Ellipse in Zivilisationsfarbe. Starte mit 18 % Deckkraft für die Füllung und 75 % für die Kontur. Heller Rand für die Auswahl. Biete zusätzliche Kennzeichen für Farbsehschwächen und eine Option für reduzierte Bewegung. Überragende Grafiken dürfen die Bedienung benachbarter Felder nicht blockieren.

Erzeuge eine Kontaktansicht aller Motive mit IDs. Prüfe Dateien, Dekodierung, Atlasgrenzen und vollständige Verknüpfung automatisch. Kontrolliere die zusammengesetzte Karte und Ortsansicht im Browser. Liefere Screenshots von Referenzszene und Zufallswelt in drei Zoomstufen.

## 9. Grafiktechnik und Bedienung

Bündle PixiJS lokal mit WebGL für die Karte. HTML, CSS und SVG für Menüs, Hilfe und Ortsaktionen. Erkläre fehlende Grafikunterstützung verständlich. Die Weltkarte ist die Hauptansicht. Kopfbereich mit Runde, Ressourcen und aktiver Forschung. Kontextaktionen bei Auswahl. Escape schliesst Hilfe und Ortsansicht. Unterstütze Tastaturfokus und verständliche Tooltips.

- Zeichne Boden, Übergänge, Gewässer, Gelände, Pflanzen, Rohstoffe, Nutzung, Infrastruktur, Orte, Markierungen, Einheiten, Grenzen, Routen und Sichtmaske in passender Reihenfolge. Raster ein- und ausschaltbar.

- Verwende für Anschlüsse N=1, NO=2, O=4, SO=8, S=16, SW=32, W=64, NW=128. Prüfe Gegenseitigkeit und erlaubte Kreuzungen. Aktualisiere betroffene Nachbarn auch über Blockgrenzen.

- Zoome stufenlos mit Mausrad zum Mauszeiger. Verschiebe die Karte per Ziehen. Anfangswert 128 CSS-Pixel je Feld, Bereich 16 bis 256. Vereinfache bei grosser Übersicht und verwende Symbole für Orte und Einheiten. Zeichne sichtbare Blöcke mit Reserve, zunächst 16 × 16 Felder. Begrenze Textur- und Cachebedarf. Keine Serveranfrage bei Kamerabewegung innerhalb geladener Gebiete.

- Animiere bestätigte Bewegungen in etwa 200 ms pro Schritt, beschleunigbar und überspringbar. Bei Wiederaufnahme mit dem Serverstand synchronisieren. Ziel 60 Bilder pro Sekunde. Miss die Bildzeiten beim Zoomen und Verschieben einer Welt von 200 × 120 Feldern. Dokumentiere Gerät, Auflösung, langsame Frames und Speicherbedarf.

## 10. Etappen und Abnahme

### A – Spielbarer erster Stand

Liefere FTP-Paket, Browserinstallation, Administration, Anmeldung, Speichern und Laden. Erzeuge eine kleine Zufallswelt mit zwei KI-Zivilisationen und je einem Siedler pro Teilnehmer. Ermögliche Gründung, Ortsansicht, Feldarbeit, Wachstum, Produktion, Forschung, Wegebau über mehrere Runden, eine Mine, eine militärische Einheit und den ersten Epochenwechsel.

Importiere und prüfe beide vollständigen Dateien. Implementiere als erstes Test-Szenario F, T und die Stufen 1 bis 4 aller acht Zweige samt ihren Voraussetzungen, nötigen Grafiken und Wirkungen. Kennzeichne spätere Inhalte in der vollständigen Hilfe. Entferne die Szenariogrenze in der Gesamtfassung. Zeige keine wirkungslosen Aufträge an. Prüfe den ersten Epochenwechsel aus einer frischen Partie und spiele danach weiter. Liefere die Referenzszene als Grafiktest.

### B – Vollständige Spielinhalte

Ergänze alle 130 Entdeckungen, 163 Freischaltungen, 60 Ablösungen, acht Epochen und benötigten Grafiken. Implementiere Versorgung, Handel, Militär, Diplomatie, Gesundheit und Gesellschaft gemäss Daten. Erweitere KI und Schwierigkeitsprofile. Kontrolliere, ob alle Voraussetzungen aus eigener Kraft oder über die vorgesehenen Handelswege erfüllbar sind.

### C – Auslieferung prüfen

| Test | Erwartetes Ergebnis |
| - | - |
| Leerer Webspace und anderer Unterordner | Upload und Browser reichen aus. Keine versteckte Abhängigkeit von der Entwicklungsumgebung. |
| Abbruch während Setup oder Update | Sichere Fortsetzung, genau ein erster Administrator, keine doppelten Daten. |
| Zweites Konto | Fremde Partien und Adminfunktionen bleiben geschützt. Sperrung und Reset entziehen Sitzungen. |
| Rundenbefehl zweimal senden | Genau ein Abschluss und identische Quittung. |
| Laden mitten im Auftrag | Restweg, Baufortschritt, Forschung, Sicht und Zufall bleiben erhalten. |
| Umweg mit Strasse und Brücke | Schnellste zulässige Route gewinnt. Bei Sperrung umplanen oder begründet pausieren. |
| Forschung | Alle JSON-Beispiele bestehen, F und T am Start, höchstens acht Optionen, vollständige Hilfe, korrekte Ablösungen. |
| Wirtschaft | Haushalt 100 %, keine Doppelbuchungen. Mine benötigt Erschliessung und Anschluss. Zweite Quelle hält Versorgung aufrecht. |
| Darstellung | Keine fehlenden Motive oder Kachelnähte. Prüfe Anker, Farben, Maus, Zehnertastatur, Zoom und Ortswechsel. |
| Wiederherstellung | Backup in separater Testinstallation laden und Partie im selben Zustand fortsetzen. |

Teste automatisiert und über die normale Browseroberfläche. Simuliere das Hosting mit einem sauberen Upload-Ordner. Eine Veröffentlichung oder Änderungen an realen Konten brauchen einen eigenen Auftrag. Nenne im Abschlussbericht die getestete Umgebung, erreichte Etappe, Testresultate, fehlende Inhalte und den genauen Einstieg nach dem Upload. Führe ungeprüfte Eigenschaften des Zielhostings ausdrücklich auf.

### Technische Referenzen

[PHP-Passwörter](https://www.php.net/manual/en/function.password-hash.php) · [PHP-Sitzungen](https://www.php.net/manual/en/session.security.ini.php) · [PDO](https://www.php.net/manual/en/pdo.prepared-statements.php) · [CSRF-Schutz](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html) · [MySQL-Migrationen](https://dev.mysql.com/doc/refman/8.4/en/implicit-commit.html) · [PixiJS](https://pixijs.com/8.x/guides/components/renderers)
