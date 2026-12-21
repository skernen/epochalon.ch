## Nationen und Namensstile · 0.51.0-nationen

Manuell: Neue Partie öffnen, ohne Nation kein Start. Jede der sechs Nationen wählen, Namensstil/Beispiele lesen, Schwierigkeit unabhängig setzen, starten. Reichsstatus zeigt richtige Nation; Gründungsvorschläge passen zum Stil, erneuter Vorschlag und eigener Name funktionieren. Neue Partie mit anderer Nation verändert vorhandene Partie nicht. Laden/Wechsel erhält Identität und Namen, KI-Städte verwenden andere passende Namenspools. Bekannte Nationen in Diplomatie/Ortsansicht/Siegdarstellung, unbekannte Gegner weiterhin generisch. Normale Sichtregeln und Spielwerte bleiben erhalten.

Alte Partie laden: bisherige Städte unverändert, weiterer Generator im bisherigen Stil. Netzwerkfehler beim Katalog/Start erhält Auswahl und bietet Wiederholung. Testwerkzeuge: Nation bei neuer Testpartie wählen, Kopie einer alten/neuen Partie behält ursprüngliches Profil. API darf fehlende/ungültige Nation sowie Vorschläge zu fremden/archivierten Partien verweigern. Visuelle Browser-/Zielhostingprüfung manuell.

## Grafische Ortswahl · 0.50.0-kartenwahl

Manuell prüfen: Keine Koordinaten in linker Einheitenleiste, Aktionsmenü, Stadtuntertitel/Feldliste, Beobachtung, Kampfverbandsauswahl, Kontextmenü, Stegwahl, Vormerkungen oder Rundenmeldungen. Landschaftskarten öffnen die grössere Karte mit Zielrahmen. Aufklärung/Beobachtung, jede Arbeitslistenposition und Testwerkzeuge nutzen Kartenwahl statt X/Y. Ziehen, Plus/Minus, Pfeile, Tab-Fokus und Esc prüfen, ebenso mobiles Layout, lange Ortsnamen und grosse Welt. Verdecktes Gebiet bleibt verdeckt, bekannte Städte/Sicht werden nicht erweitert. Ausschiffen zeigt passende Zielfelder und Bewegungskosten, Reparaturen/Schleusen/Brücken mit mehreren Zielen beschränken die Wahl auf angebotene Plätze.

Abbrechen ohne Befehle/Spielmutation. Bestätigung überträgt richtiges Feld, Rundenmeldungen springen weiterhin zum Ziel. Hintergrundänderung sperrt veraltete Übernahme, Laden/Partiewechsel verwirft sie. Unterliegende Formulare bleiben erhalten; Aufklärungs-/Arbeitslistenfehler und abgewiesene Testeingriffe behalten ihre Ziele. Alte Meldungen aus geladenen Partien ohne sichtbare Koordinaten. Visuelle Browser-/Zielhostingprüfung manuell.

## Kampfverbände in 3×3-Formation · 0.49.0-kampfverbaende

Manuell: Zwei bis vier Landeinheiten im 3×3-Bereich versammeln, gewünschtes Zentrum auswählen, G/Kampfverband bilden. Aufgestapelte Mitglieder benötigen Restbewegung für erreichbare freie Nachbarpositionen. Mit Stab neun Mitglieder auf neun Feldern prüfen. G zeigt tatsächliche Aufstellung, Klick wählt Mitglied. Markierung/Karteneinheiten bei verschiedenen Zooms und Weltnaht prüfen. Richtungstasten/Diagonalen und «Hierhin ziehen» über versetztes Mitglied müssen feste Abstände erhalten; Wegziel gilt für dieses Mitglied. Hügel, Küste, Engstelle, Polrand und Straßenkosten aller besetzten Plätze prüfen. Kein Teilzug bei gesperrtem Feld. Laden über mehr­rundigen Weg, KI-Vormerkung über verschiedene Mitglieder.

Ausdrücklicher Angriffsschritt mit militärischen Positionen, zivile Position am Feind, Friedenspartner, mehrere Verteidiger, Verluste inklusive ursprünglichem Zentrum und letzter Überlebender prüfen. Nach Verlusten/verbleibenden Verteidigern Überlebende an alten Positionen; sonst gemeinsam einrücken und gegebenenfalls Stadt erobern. Wegauftrag muss vor Feinden stoppen. Bereitschaft, Warten/Esc gemeinsam; nur ein Vertreter automatisch aktiv. Bestehendes altes Kommando laden, über G «In 3×3 auffächern» umwandeln; bei fehlendem Platz/MP keine Änderung. Auflösen/Transport weiter möglich. Visuelle Browser-/Zielhostingprüfung manuell.

## Bereitschaft · 0.48.0-bereitschaft

Manuell: Einheit wählen, «In Bereitschaft versetzen» oder Umschalt+B, automatische Auswahl der nächsten freien Einheit prüfen. Mehrere Runden beenden, neu laden: schlafende Einheit soll übersprungen werden. Auswahl allein darf sie nicht wecken; Status/Miniatur nennt Bereitschaft. Über denselben Knopf oder neuen Bewegungsbefehl wecken. Arbeit/Route werden beim Eintritt beendet. Kommando über beliebiges Mitglied gemeinsam schlafen/wecken; beladene Schiffe und Passagiere ebenfalls prüfen. Sichtbarer bewaffneter Gegner im Sichtradius (inklusive Weltnaht) muss wecken und Meldung erzeugen, auch nach KI-Hintergrundrunde; ohne MP erst nächste Runde ziehen. Direkter Angriff mit gescheitertem Angreifer weckt Verteidiger. Kein Wecken durch ferne/unsichtbare zivile Einheiten oder Friedenspartner. Botschaft beenden bei nahem Gegner prüfen. Aufwecken gibt keinen Bonus. Vorplanung und Bereitschaft eines Passagiers während Entladefolge prüfen. X und Esc behalten bisherige Bedeutung. Visuelle Browser-/Zielhostingprüfung manuell.

## Ingame-Dialoge · 0.47.0-ingame-dialoge

Manuell: Auflösen/Entf, Aufwerten/U, Archivieren, Botschaft auflösen, Raumstationsprojekt starten/wechseln und Weltgemeinschaft beantragen/zustimmen öffnen. Gestaltung, Lesbarkeit, Kosten/Folgen, mobile Breite und Tab-Fokus prüfen. Abbrechen/Esc darf keinen Befehl senden; Enter auf anfänglich fokussiertem Abbrechen ebenfalls nicht. Positives Bestätigen genau einmal. Bestätigung über Menüdialog darf diesen nach Abbruch erhalten. Während offenem Fenster keine Karten-/Einheitenkürzel. Zustands-/Auswahländerung sperrt Zustimmung, Laden beendet sie. Anschliessend erneute Aktion möglich. Visuelle Browser-/Zielhostingprüfung manuell.

## Gemeinsame Kommandos · 0.46.0-kommandos

Manuell: 2–4 eigene Landeinheiten auf einem Feld/Stadt sammeln, eine auswählen, Kommando bilden/G, Mitglieder bestätigen. Ohne M10 möglich; mit Stab bis acht. Nach Gründung keine Bewegung, gemeinsame MP auf Minimum, nur einmal automatisch aktiv. Richtungstasten, diagonale Züge, normaler Zielklick und Kontext-Hierhin-ziehen bewegen alle zusammen, auch Weltnaht. Weg über Runden verfolgen, Laden/Umsteuern am Ziel ohne Verlust der Mitgliedschaft. Esc und Warten gelten gemeinsam. Verwaltung zeigt Mitglieder, Auflösen trennt ohne Positionswechsel. Gelände-/MP-/Gegnersperren verhindern Teilbewegung. Vor Angriff oder Einschiffen auflösen. KI-Vormerkung mit Befehlen über verschiedene Mitglieder und veränderten Standorten prüfen. Alte Gruppen und Stabsverlust erhalten. Browser/Zielhosting manuell.

## Esc-Pause · 0.45.1-escape

Manuell: Eigene Einheit aktivieren, Einheitenknopf/Link per Tab fokussieren und Esc drücken. Einheit soll für diese Runde pausieren, nächste aktiv werden; Restbewegung erhalten. Mehrere einzelne Tastendrücke nach Bestätigung, Gedrückthalten, langsame Antwort und Fehler prüfen. In Entladefolge auch Passagier mit null MP per Esc pausieren/weiterschalten, ohne Ausschiffen. Offenes Kontextmenü oder Bauplatzwahl zuerst abbrechen, Dialog/Input darf keine Einheit pausieren. Nach letzter Einheit normaler automatischer Rundenwechsel, soweit keine Pflichtwahl/Gefahr/Meldung blockiert; danach Einheiten wieder aktiv. Enter bleibt manueller Rundenwechsel. Browser-/Zielhostingprüfung manuell.

## Entladefolge · 0.45.0-entladen

Manuell: Schiff mit mehreren Einheiten auswählen, Entladen/Umschalt+T starten. Passagiere müssen einzeln angezeigt/aktiviert werden; nach tatsächlichem Ausschiffen nächster Passagier, auch wenn vorige Einheit noch MP hat. Warten ans Ende, Esc Pause, lokal überspringen und Ende prüfen. Einheit ohne MP sowie Schiff ohne erreichbares Land müssen ohne irrtümliches Ausschiffen überspringbar sein. Nach Ende Träger auswählen. Zug ebenso mit normalem Bahnhofsausstieg. Start selbst keine Kosten/Befehle. Runde und Vorplanung bis Ende anhalten; andere manuelle Einheit, Laden, verlorener Träger und externe neue Runde beenden alte Folge. Passagierdarstellung oben, normale Maus/Tastatur-Auswahl, Stegkosten und Weltnaht prüfen. Browser/Zielhosting manuell.

## Passagier über Transporter · 0.44.0-passagier-anzeige

Manuell: Zwei verschiedene Passagiere einschiffen, links jeweils auswählen. Nur ausgewählter Passagier soll auf Schiff oben liegen, korrekte eigene Figur mit Auswahlring; Schiffsauswahl zeigt wieder Schiff. Ebenso im Zug, bei Übersicht und über Weltnaht prüfen. Schiff weiterfahren, danach Passagier auswählen: sofort an aktueller Schiffsposition ohne Flug aus altem Standort. Bei kontinuierlicher Passagierauswahl bestätigter Fahrt folgen. Bordstatus/MP und Kapazität unverändert, keine Auswahl löst Ausschiffen aus. Normales Ausschiffen per Ziehen/Klick/Taste weiter möglich. Fährtransit und nicht ausgewählte Passagiere bleiben verborgen. Visuelle Browser-/Zielhostingprüfung manuell.

## Aktive Einheit im Stapel · 0.43.0-aktive-einheit

Manuell: Drei unterschiedlich aussehende Einheiten auf einem Feld beziehungsweise in einer Stadt sammeln. Über linke Miniaturen nacheinander auswählen: aktive Einheit samt Auswahlring soll zuoberst liegen und eigenes Motiv zeigen. Automatischen Einheitenwechsel nach Bewegung/Warten/Pause prüfen. Auf Karte, in Übersicht und über Weltnahtkopien bei drei Zoomstufen testen. Bewegung einer Einheit darf keine Animation eines ruhenden Nachbarn auslösen. Transportminiaturen/Passagiere, reduzierte Bewegung und Stadtfarben bleiben bedienbar. Visuelle Browser-/Zielhostingprüfung manuell.

## Reichsfarben der Städte · 0.42.0-reichsfarben

Manuell: Städte aller drei Reiche auf Gras/Wüste/Schnee ansehen. Fahne oben rechts, Sockel und Namensschild sollen Besitzerfarbe klar zeigen; I blau, II rot, III gold entsprechend Einheiten. Nummer auch ohne Farberkennung erkennbar. Bei drei Zoomstufen inklusive Übersicht prüfen, weissen Auswahlrand, Einheiten über Städten, lange Namen/Fertigmeldungen und kleine Bildschirme beachten. Eroberte Stadt erhält neue Farbe. Aus Sicht geratene Stadt zeigt letzten bekannten Besitzer mit Fragezeichen. Weltnahtkopien, Klick/Doppelklick, Angriffskontextmenü und Kartenverschiebung bleiben bedienbar. Visuelle Browser-/Zielhostingprüfung manuell.

## KI-Stadtnamen · 0.41.0-ki-stadtnamen

Manuell: Neue Partie beziehungsweise Testkopie starten, KI-Städte gründen lassen und erkunden. Neue Computerstädte sollen Kunstnamen aus Silben statt Felsenried/Sonnenfurt mit Nummer tragen. Nach Laden Namen unverändert, weitere KI-Städte mit freien Namen. Vorhandene Stadtnamen und manuell benannte Spielerorte bleiben erhalten. Browser-/Zielhostingprüfung manuell.

## Angreifen und erobern · 0.40.0-angriff

Manuell: Kampffähige Einheit neben fremde Stadt stellen, links und per Rechtsklick «Stadt angreifen» bei Verteidigern beziehungsweise «Stadt erobern» ohne Verteidiger wählen. Kein Angriff beim blossen Öffnen. Angriff direkt mit einem Befehl; mehrere Verteidiger nacheinander besiegen, Scheitern/Verlust der eigenen Einheit prüfen. Erfolgreich übernommene Stadt öffnen: eigene Verwaltung, Gebäude erhalten, fremde Produktion/Warteschlange beendet und Stadtfeld eigene Farbe. Ziele ausserhalb Heimatstadt und über Weltnaht testen. Zivil, Bewegung aufgebraucht, Frieden, Wasser, Bordstatus, Gruppe, laufende KI und verdeckte/entfernte Ziele mit Hinweis behandeln. «Hierhin ziehen» weiter zur Annäherung nutzen, vor fremden Verteidigern anhalten. Kontextmenü per Tab/Pfeilen bedienen. Browser-/Zielhostingprüfung manuell.

## Freie Einheiten · 0.39.0-freie-einheiten

Manuell: Bestehende Partie laden, Ortswache und Garnison über Heimatbereich hinaus bewegen, «Hierhin ziehen» auf entfernten Ort und gemischte Gruppe beauftragen. Weltnaht, längeren gespeicherten Weg, Heimatverlust, automatische Aktivierung der Ortswache und Stadteroberung prüfen. Garnison behält +25 Prozent Verteidigung in Orten. In Testkopie Garnison frei ausserhalb einer Stadt erzeugen und marschieren lassen. Keine Änderungen an Terrain-/Transport-/Gleisbedingungen oder gesonderten Flugaufklärungsmissionen erwarten. Browser/Zielhosting manuell.

## Befehlsname · 0.38.1-hierhin-ziehen

Manuell: Rechtsklick auf Feld/Stadt zeigt «Hierhin ziehen», gegebenenfalls mit Stadtnamen. Direkter Wegauftrag, Transport und Spielhilfe mit neuer Beschriftung prüfen. Historische Versionsnotizen behalten den früheren Namen.

## Stadt nach Bauwahl schliessen · 0.38.0-bauwahl

Manuell: In eigener Stadt Gebäude oder Einheit bauen/ausbilden beziehungsweise einreihen. Stadt soll sofort schliessen und Speichern anzeigen; nach Bestätigung bleibt sie geschlossen. Erneutes Öffnen zeigt Auftrag/Warteschlange. Doppelklick darf nicht doppelt buchen. Bei Konflikt oder fehlenden Voraussetzungen aktuelle Stadt mit Fehlermeldung erneut öffnen, Suchtext/Kategorie behalten und erneute Auswahl ermöglichen. Bei Partiewechsel, inzwischen fremder/gelöschter Stadt oder anderem geöffnetem Dialog keine alte Ansicht darüberlegen. Abbrechen/Entfernen bestehender Aufträge bleibt offen. Nach fertiggestelltem Bau Stadt öffnen lassen, neuen Auftrag wählen und Tour zu weiteren fertigen Städten prüfen. Browser-/Zielhostingprüfung manuell.

## Direktes Gehe zu · 0.37.0-direkte-wege

Manuell: Einheit wählen, eigene Stadt/Feld rechts anklicken, «Gehe zu» bestätigen. Einheit soll sofort mit Wegauftrag losziehen; kein zweites Wegvorschaufenster. Dasselbe mit entferntem normalem Zielklick, Weltnaht und Bahnziel prüfen. Laufender Weg und Ankunft bleiben über Karte/Einheitenstatus einsehbar. Unbekannte/unerreichbare Ziele, veralteter Stand und Serverfehler müssen ohne ungewollte Bewegung oder automatische Wiederholung behandelt werden. Während KI «Gehe zu» vormerken, nach Rundenabschluss ohne zweite Bestätigung ausführen lassen. Bei mehr­rundigem Weg müssen Folgeabsichten angehalten bleiben. Ein-/Ausschiffen, Auswahl mehrerer Schiffe und separate Gruppenplanung weiter prüfen. Reale Browser-/Zielhostingprüfung manuell.

## Landdiagonalen · 0.36.0-landdiagonalen

Manuell: Landeinheit diagonal zwischen zwei Landfeldern über eine und über zwei Wasserecken bewegen, mit Maus und diagonalen Tastenkürzeln. Zielposition und normale Zielkosten prüfen, auch Hügel/Fluss, Weltnaht und Gruppen. Wegvorschau soll direkte Diagonale zeigen und bestätigter Auftrag dieselbe Strecke verwenden. Gespeicherten Weg nach Laden/Rundenwechsel fortsetzen. Wasser als direktes Ziel erfordert weiter Schiff/Transport; Zug darf keine fehlende Gleisverbindung überspringen. Über Wasserlücke kein Strassenbonus, auf normaler Landdiagonale weiterhin Bonus. Ortswache und Garnison behalten Heimatbeschränkung. Vorherige Schiffdiagonalen, Ein-/Ausschiffen sowie reale Anzeige/Küstengeometrie prüfen. Zielhosting manuell.

## Miliz und Händlerankunft · 0.35.0-miliz-handel

Manuell: Miliz aus Heimatbereich führen, langen Weg inklusive Weltnaht beauftragen, laden und als Gruppe weiterziehen. Ortswache bleibt ortsgebunden, Garnison Radius eins. Händler in Heimatstadt ausbilden und in andere eigene Stadt führen: nach Ankunft soll Rückfrage mit Heimat→Ziel, Einkommen und Verbrauch erscheinen. Ohne Bestätigung kein Handel. «Später» und Esc behalten Händler; beim Stehenbleiben, Rundenwechsel und Neuladen keine Wiederholung. Über Einheitenaktionen erneut öffnen; nach Verlassen/Rückkehr erneut fragen. Zwei Märkte, durchgehender Verkehrsweg und freier ausgehender Handelsplatz der Heimatstadt nötig. Fehlende Bedingungen sollen erklärt und Bestätigung deaktiviert sein. Verbindung nach Vorschau unterbrechen: Fehler muss sicher behandelt werden. Nach Bestätigung Händler weg, Route vorhanden und Geld erst regulär pro Runde. Karawane vier/früher Händler zwei Geld. Forschung und fertige Stadt zuerst bearbeiten, mehrere Ankünfte nacheinander. Routen-Durchquerung, Anlandung, KI-Ende, kleiner Bildschirm und Dialogfokus prüfen. Browser-/Zielhostingprüfung manuell; automatisierte Ergebnisse TESTBERICHT.md.

## Normal einschiffen · 0.34.0-einschiffen

Manuell: Landeinheit wählen und per Klick, Pfeil/WASD/Diagonalzug, Ziehen und Kontext-Gehe-zu auf eigenes Nachbarschiff bewegen. Schiff soll Einheit aufnehmen statt nur selbst ausgewählt zu werden. Mehrere Schiffe am gleichen Feld erfordern Auswahl mit korrekter ID; Abbruch darf nicht buchen. Freie Plätze, volles Schiff, nicht transportfähiges Schiff, fremdes Schiff und Stegpflicht bei Ruderboot/Küstensegler testen. Feld-/Ortssteg: 1 B, sonst Restbewegung nach bisheriger Schiffregel. Gleicher Standort, Weltnaht, Hintergrund-Pan und Touch prüfen. Während KI Boarding vormerken, dann Schiff bewegen, später ausschiffen/weitergehen; belegte Plätze dürfen nicht mehrfach verplant werden. Reale Browser-/Zielhostingprüfung manuell.

## Direkt ausschiffen · 0.33.0-ausschiffen

Manuell: Passagier über linke Miniaturen wählen, normales Landfeld anklicken, per Richtungstaste und diagonal bewegen. Schiffsfeld mit ausgewähltem Passagier anfassen und auf Land ziehen; Bildkopie soll folgen, Karte bleibt stehen. Hintergrund weiter normal schieben können. Ablegen auf Wasser/Unbekannt oder Abbruch darf nicht bewegen. Eigene Stadt/Einheit am Landeplatz, Weltnaht, Steg und kein Steg prüfen: 1 B am Steg, sonst Restbewegung; mindestens 1 B nötig, besetzte fremde Landeplätze bleiben gesperrt. Kontext-Gehe-zu auf benachbartes Land ebenfalls testen. Während KI Schiffsfahrt, Landung und Landzug vormerken; Projektion und spätere servergeprüfte Folge kontrollieren. Zugpassagier muss Bahnhofsausgang verwenden. Reale Browser-/Touchdarstellung und Zielhosting manuell.

## Gehe zu im Kontextmenü · 0.32.0-kontextwege

Manuell: eigene Einheit wählen, entfernte eigene Stadt rechts anklicken, «Gehe zu» und Weg bestätigen. Einheit am Ziel darf die Auswahl nicht übernehmen. Dasselbe mit besetzter eigener Stadt und bekanntem fremdem Ort im Rahmen der normalen Regeln testen. Rechte Pointergesten dürfen weder auswählen noch bewegen. Wegvorschau abbrechen, Menü mit Esc/Aussenklick schliessen: keine Bewegung/Pause/Runde. Zahlenblock/Kartensteuerung danach normal. Menü an Bildschirmrändern/kleinem Gerät, gegebenenfalls Longpress, prüfen. Bekannte Stadtnamen und unbekannte Felder beachten. Busy, Passagier, Fährtransit, Gruppe und Gesandtenangebot mit gesperrtem Eintrag prüfen. Während KI Weg vormerken und später Vorschau bestätigen. Browser-/Zielhostingprüfung manuell.

## Stegbauplatz wählen · 0.31.0-stegauswahl

Manuell: Einheit mit mehreren Stegzielen auswählen. Links und im Auftragsdialog muss «Bootssteg errichten» genau einmal erscheinen. Klick/P schliesst Auftragsdialog und markiert alle zulässigen Küstenfelder mit Ziffern. Kein Feld darf durch die Anleitung verdeckt werden. Markiertes Feld wählen: richtiger Ort, keine zusätzliche Bewegung, ein Auftrag. Doppelklick testen. Unmarkiertes Feld darf nicht bewegen oder auswählen. Ziffern/Zahlenblock, Esc/Abbrechen, Tab und Pos1 testen. Einzelnes Ziel erfordert ebenfalls Feldwahl. Kamera ziehen/zoomen, Weltnaht/mehrere Kopien, andere Einheiten im Zielfeld und kleiner Bildschirm prüfen. Neue Serverversion oder Einheitenwechsel entfernt alte Marker. Während KI Ziel wählen und Vormerkung prüfen. Echte Darstellung/Zielhosting manuell.

## Schiffe über Landecken · 0.30.1-schiffsecken

Manuell: zwei diagonal benachbarte Wasserfelder mit einem und zwei dazwischenliegenden Landnachbarn vorbereiten. Schiff mit Maus und Diagonaltaste direkt bewegen, anschliessend entfernten Weg planen. 1 Bewegungspunkt pro Schritt und synchron mitfahrende Passagiere prüfen. Weltnaht, Fluss/See und Küsten-/Hochseeschiff testen. Land-/Eisziel, unzulässiger Wasserhöhenwechsel und Ozean mit nicht geeignetem Schiff bleiben gesperrt. Landfigur darf weiterhin keine Wasserecke schneiden. Speichern/Laden mitten im Wegauftrag und danach Rundenwechsel prüfen. Browser-/Zielhostingprüfung manuell.

## Grosse Stadtansicht · 0.30.0-stadtansicht

Manuell: unter «Gebaute Gebäude» öffnen, Platz/Strassen/Wohnhäuser und tatsächliche Bauten prüfen. Vollbildnähe bei Desktop und kleinem Bildschirm, leere Siedlung, Stadt mit allen Gebäuden, jede Epoche sowie Küsten-/Flussort ansehen. Hafenpositionen, Bildanker, Schatten, Namenslesbarkeit, Zoom/Fit und Maus-/Touch-Ziehen (auch auf Gebäuden) prüfen. Klick nach Drag darf kein Gebäude öffnen; normaler Klick und Tastaturfokus müssen Details zeigen. Vorgänger/Nachfolger, gehostete Botschaften und Stromausfälle kontrollieren. Hintergrundupdate mit neuem Gebäude muss Ansicht/Ausschnitt erhalten. Escape schliesst zuerst grosse Ansicht, dann Ortsübersicht; Rückknopf erhält Bau-/Suchfilter. Partiewechsel/verlorener Ort schliesst Szene. Browserdarstellung/Zielhosting manuell, lokale Modell-/UI-Prüfungen automatisiert.

## Zur Einheit springen · 0.29.1-einheitenfokus

Manuell: aktive Einheit aus dem Bild schieben, Pos1 und Kopf-Schaltfläche «Zur Einheit» testen. Bei drei Zoomstufen bleibt Zoom erhalten, Einheit liegt in Kartenmitte. Weltnaht von beiden Seiten und mehrere Weltkopien prüfen. Aus Ortsauswahl zur offenen Einheit springen. Bewusst pausierte/transportierte Einheit auswählen und zentrieren. Während KI zentrieren: Inspektion darf bei Abschluss nicht verloren gehen. Ohne aktive Einheit Knopf deaktiviert. Dialoge/Textfelder und Num 7 ohne NumLock dürfen nicht zentrieren. Keine Spielbefehle oder Bewegung auslösen. Zielhosting/Darstellung manuell.

## Einheitenaktionen per Tastatur · 0.29.0-tasten

Manuell: eigene Einheit auf Karte auswählen, Tastenbadges links prüfen und B/R/F/I/M/H/V/P/L/G/K/O/U/T/J/N ausprobieren, soweit angeboten. Leertaste öffnen, alle Aktionsseiten mit Bild auf/ab prüfen, per Ziffer und Tab/Enter auswählen. Bei Stegen/mehreren Booten exakt das gewählte Ziel verwenden. Esc aus Palette schliesst nur das Modal. Entf muss bestätigen und beladene Transporter weiterhin schützen; U zeigt bestehende Kostenbestätigung. In Textfeldern/anderen Dialogen dürfen keine Kartenaktionen entstehen; Ctrl/Alt/Meta und gehaltene Tasten prüfen. Während KI einen Arbeitsauftrag vormerken und danach normale Serverprüfung abwarten. QWERTZ/QWERTY, Zahlenblock mit/ohne NumLock und Seitenleiste bei kleinem Bildschirm testen. Echte Darstellung und Zielhosting manuell.

## Beraterrat · 0.28.0-berater

Manuell: Forschungsauswahl und eigene Stadt öffnen, Sprecher, verständliche Begründung und Markierung prüfen. «Weitere Stimmen» öffnen, Bildschirm verkleinern, Filter wechseln. Gleiche Entscheidung erneut öffnen/Kamera bewegen: Sprecher soll bleiben. Neue Bau-/Forschungsentscheidungen über mehrere Runden: wechselnde Fachrichtungen. Nahrungsdefizit, Krankheit, Stromausfall, wenig Geld und sichtbare bewaffnete Nachbarn testen. Bestehende Bauaufträge dürfen sich durch Tipps nicht ändern; Forschung erst durch explizite Wahl auslösen. Seite aktualisieren: gleiche Entscheidung und Redeverteilung im selben Browser erhalten. Bei gesperrtem Speicher muss Beratung weiter funktionieren. Zielhosting- und visuelle Prüfung manuell.

## Spielhilfe · 0.27.0-spielhilfe

Manuell: Hilfe mit und ohne Partie öffnen, sieben Reiter per Maus und Pfeiltasten wechseln. Baum in beide Richtungen scrollen; alle Zweige, kleine Knoten und Verbindungspfeile prüfen. Entdeckung anklicken: Vorgänger/Nachfolger und Statusfarben, Fortschritt, Kosten und Freischaltungen kontrollieren. Links zwischen Forschung, Bauwerk, Einheit, Rohstoff und Infrastruktur verfolgen. Suchtreffer ausserhalb des sichtbaren Baumbereichs sowie leere Suche prüfen. Kleine Bildschirmbreite: Details unter Baum/Liste und weiterhin erreichbare Reiter. Orts-/Forschungsmodal danach normal verwenden. Visuelle Browser- und Zielhostingprüfung manuell durch Betreiber; automatisierte Daten-/Navigationstests lokal bestanden.

## Einheitenminiaturen · 0.26.0-einheitenauswahl

Manuell: mehrere eigene Einheiten auf einem Feld und in einer Stadt auswählen, über Miniaturen wechseln und passenden Status/Aktionen prüfen. Namen, Nummern und Auswahlhäkchen auch auf kleinem Bildschirm prüfen. Passagier im Schiff/Zug und pausierte Einheit auswählen. Zur Ortsauswahl zurückkehren. Während KI auswählen, danach darf die Inspektion nicht ungefragt wechseln. Kamera bewegen: unveränderte Miniatur-Bilder sollen nicht neu geladen werden. Aufgelöste oder weggezogene Einheiten müssen nach aktualisiertem Stand verschwinden.

## Küstenstege · 0.25.0-kuestenstege

Manuell: nach V3 eine Landeinheit auf Insel ohne Ort ausschiffen, Bootssteg aus ihren Aktionen beginnen, eine Runde abschliessen, wieder einschiffen. Schiff vom benachbarten Wasserfeld einen Steg bauen lassen. Militär/Heiler/andere Typen testen. Steggrafik, Zielkoordinaten, diagonale Küste und Kartennaht kontrollieren. Fremde Küste muss ihren Besitzer behalten, Binnenland/Wasserfelder dürfen kein Bauziel sein. Vorhandene Ortsstege weiterverwenden. Auftrag speichern/laden und eigene Sicherung wiederherstellen. Automatisierte Regel-/UI-/HTTP-Prüfungen vorhanden; tatsächliche Browser-/Zielhostingdarstellung manuell.

## Einheiten auflösen · 0.24.0-einheiten

Manuell: eigene Einheit auswählen, «Einheit auflösen» abbrechen (muss erhalten bleiben), erneut bestätigen (verschwindet, nächste freie Einheit wird aktiv). Beladenes Schiff und Zug müssen blockieren; Passagier separat auflösen und danach leeren Transporter. Gruppenmitglied und Gesandten mit offenem Angebot prüfen. Im Hintergrund nur bestätigte Vormerkung, tatsächliche Entfernung nach Rundenabschluss. Neu laden: Einheit bleibt entfernt. Fremde Einheit darf keine Auflösungsaktion erhalten. Automatisierte Regel-/UI-/HTTP-Prüfungen vorhanden; visuelle Zielhosting-Abnahme manuell.

## Ortsdashboard · 0.23.0-ortsdashboard

Manuell: eigenen Ort doppelklicken, Dashboard auf breitem und schmalem Bildschirm prüfen. Gebäude mit kleinen Bildern, Stromausfälle, Rohstoffe und Kennzahlen müssen lesbar sein. Aktuelle und nächste Aufträge getrennt, Fortschrittsbalken und Restdauer korrekt. Kategorien und Textsuche benutzen, bauen/einreihen/abbrechen, Einstellungen öffnen und zurückkehren. Während KI lesend inspizieren; Bauänderungen bleiben gesperrt. Neue Serverantwort darf Suche, Fokus und offene Details nicht zurücksetzen. Lange Gebäude-/Baulisten und Ortsnamen, leere Siedlung, Baumeldungstour und Raumstationsprojekt prüfen. Andere Modals dürfen die Dashboard-Grösse nicht übernehmen.

## Passworthilfe · 0.22.0-passworthilfe

Manuell auf Zielhosting: «Passwort vergessen?» öffnen, bestätigte eigene Adresse eingeben, echte Mailzustellung und Epochalon-Darstellung prüfen. Mail-Link öffnen, starkes Passwort zweimal eingeben, bestätigen und neu anmelden. Zweite alte Sitzung muss abgemeldet sein. Link nochmals öffnen: darf kein zweites Setzen erlauben. Unbekannte Adresse und gesperrtes Testkonto dürfen keinen Zugang erhalten. Bei Konten ohne bestätigte Adresse bleibt der Administratorcode verfügbar. E-Mail-Clients und Browserdarstellung werden manuell geprüft; automatisierte SMTP-Tests verwenden lokale MIME-Erfassung.

## Vorplanung · 0.20.0-vorausplanung

Manuell auf Zielhosting: Runde starten und während der Hintergrundanzeige eigene Einheiten auswählen. Mehrere Schritte per Tastatur und Maus über Kartennaht vormerken; tatsächliche Position bleibt stehen, geplantes Ziel/Befehlsliste links prüfen. Warten/Pause, Arbeitsauftrag und Namensdialog testen. Einzelne Vormerkungen und ganze Liste entfernen. Nach Rundenabschluss bestätigte Ausführung verfolgen, nach laufendem Befehl anhalten.

Pflichtforschung, fertiger Stadtbau, Kampf, naher Gegner, zerstörte/versetzte Einheit und Verbindungsfehler müssen Vorplanung anhalten. Nach Prüfung ausdrücklich fortsetzen; Wegziel nur über frische Vorschau bestätigen. Partiewechsel und Versuch einer weiteren Runde mit offenen Vormerkungen prüfen. Vorplanung ist nur lokal und geht beim Seitenneuladen verloren; gespeicherte reguläre Aufträge bleiben erhalten. Konkrete Rechen-/Netzwerkzeit separat vom Bediengewinn messen.

## Dialogrückmeldungen · 0.19.0-dialoge

Manuell mit gedrosseltem Netzwerk: Gründung, Weg/Gruppenweg, Aufklärung, Arbeitsliste, Konferenzvorschlag und Schwerpunkt bestätigen. Sofortiges Schliessen und Speicherhinweis prüfen. Fehler auslösen: Namen, Koordinaten, Checkboxen und Listen müssen erhalten bleiben. Bei geänderter Version neue Vorschau prüfen. Währenddessen einen anderen Dialog öffnen: Fehler darf dessen Eingaben nicht überschreiben; vorherige Eingaben müssen anschliessend wieder zugänglich werden. Partiewechsel darf keine alten Formulare öffnen.

Haushalt und Stadtproduktion speichern: Dialog bleibt offen, Hinweis sofort sichtbar, betroffene Felder/Knöpfe gesperrt, anschliessend Erfolg/Fehler und Freigabe. Schwierigkeit bei fehlgeschlagener Neuanlage erhalten. Testeingriff ablehnen lassen und eingegebene Werte prüfen. Freiwillige Siegfortsetzung und Archivabschluss separat kontrollieren. Tastaturfokus, Escape und schmale Ansicht prüfen.

## Forschungswahl · 0.18.1-forschungswahl

Manuell bei langsamer Verbindung: Forschung auswählen. Modal muss sofort schliessen und ausstehende Speicherung anzeigen. Karte verschieben/zoomen und Neuzeichnen auslösen; kein erneutes Pflichtmodal. Doppelwahl und Runde bleiben bis Antwort gesperrt. Erfolg entfernt Hinweis, abgewiesene Wahl/Verbindungsfehler zeigen die nötige Auswahl wieder. Detaildialog während des Speicherns darf bei Fehler nicht überschrieben werden. Anschliessende Stadtbaumeldungen und Partiewechsel prüfen.

## Hintergrundrunden · 0.18.0-hintergrund

Manuell auf Zielhosting: Runde starten, während kleiner Hintergrundanzeige Karte verschieben/zoomen, Einheiten auswählen, Menü und eigene Ortsansicht per Doppelklick öffnen. Ortsansicht bleibt während Berechnung lesend; neue Befehle erst nach Abschluss. Abschluss darf eine währenddessen betrachtete Ansicht nicht wegzentrieren. Forschungs-/Siegentscheidungen und Baumeldungen weiter prüfen. Gespeicherte KI-Phase laden; automatische Fortsetzung ohne Bedienungssperre. Verbindung abbrechen und erneut fortsetzen: keine doppelte Runde. Partiewechsel während Berechnung darf neue Partie nicht überschreiben. Konkrete Antwortzeiten auf Zielhosting messen; bei PHP-Abbruch bleibt letzter bestätigter Prüfpunkt erhalten.

## Ortsansicht und Aufträge · 0.17.2-ortsauftraege

Manuell: Dorf/Stadt doppelklicken, auch bei stationierter Einheit, über Zylindernaht und in mehreren Zoomstufen. Einzelklick wählt weiterhin Einheit/Ort. Ziehen darf keinen Dialog öffnen. In der Ortsansicht Bau/Ausbildung starten und nach Rundenwechsel Fortschrittsbalken, Produktionsstand, Prozent und Restdauer prüfen. Warteschlange, Auftragsunterbruch, Fertigstellung, Stadtwechsel und Raumstationsprojekt am richtigen Ort kontrollieren. Dialog per Escape schliessen; Tastatur und schmale Ansicht prüfen.

## Einheitenaktionen · 0.17.1-einheitenaktionen

Manuell: eigene Einheit auswählen und ihre Aktionen unter den Details links prüfen. Siedler gründet über Namensdialog, Arbeiter zeigt passende Bauaktionen. Warten/Pause und verbrauchte Bewegung müssen die Liste auf die nächste Einheit umstellen. Bei Ortsauswahl und Computerzug verschwinden die Einheitenaktionen. Schmale Ansicht, Scrollen, Tastaturfokus und Rückkehr zur Karte prüfen. Allgemeine Einstellungen bleiben in Dialogen.

## Versionsverlauf · 0.16.2-versionsverlauf

Manuell: Startseite → Versionsverlauf ohne Anmeldung öffnen. Mobile/weite Ansicht, Sprungmarken, Datum, Tastaturfokus und Markdown-Download prüfen. Im Spiel über Spielmenü → Konto → Versionsverlauf sowie über Formularseiten öffnen. Entwicklungsstart Q1 2027 auf Startseite bleibt sichtbar. Beim nächsten Release neuen Eintrag ergänzen und aktuellen Stand nach Upload prüfen.

## Naturküsten und Wüsten · 0.16.1-naturkuesten

Manuell: Nach Upload Browser neu laden, bei alten Texturen Strg+F5. Wüste direkt an Tief-/Flachwasser sowie Wüstenbuchten ansehen: kein abgesetzter Sandstreifen auf Wasserfeldern. Übergänge zwischen Wüste und anderem Land bleiben. Lange Küsten, Inseln und Buchten bei mehreren Zoomstufen prüfen: kleine Einbuchtungen, erhaltene Rundungen, wechselnde freie Abschnitte/Felsgruppen. Felsen müssen an Land-/Wassergrenze zusammenpassen, auch über die Zylindernaht; keine hellen Alpharänder oder Klickblockierung. Neue Darstellung in bereits gespeicherter Partie prüfen.

## Cheat-Engine · 0.16.0-testwerkzeuge

Manuell als Administrator im Spiel «Testwerkzeuge» öffnen. Kleinen Test mit Seed 2027 und einer späten Epoche starten; Status/Karten-/Ortsgrafik prüfen. Reguläre Partie kopieren und Original vergleichen. Prüfpunkte vor/nach Versuchen anlegen, Werte ändern und zurückkehren. Einheit erzeugen/versetzen, Stadtbau vorbereiten, Infrastruktur beschädigen/reparieren/entfernen. Rundenlauf mit/ohne automatische Forschung und Meldungsstopp, manuelles Anhalten und Escape prüfen. Werkzeuge müssen im Overlay bleiben; linke Statusanzeige bleibt einfach. Spieleransicht darf keine Werkzeuge anzeigen. Testpartie mit Prüfpunkten sichern und im Zielhosting wiederherstellen. Grössere Prüfpunkte benötigen entsprechend Speicher, Sicherungsvolumen und Datenbank-Paketlimit.

## Grosse Zylinderwelt · 0.15.0-zylinderwelt

Grosse Gesamtsicherung exportieren und separat importieren. Formatgrenze 64 MiB; tatsächliches Dateivolumen muss unter upload_max_filesize/post_max_size des Hostings liegen, nötigenfalls im Hosting-Panel anpassen. PHP-Speicherbedarf für die gesamte Sicherung prüfen.

Manuell: Neue Partie anlegen und 160 × 100 Felder prüfen. Kamera weit nach links/rechts ziehen: Welt muss wiederholt durchgehend erscheinen. Einheit über Ost-/Westrand per Tastatur und Maus bewegen, auswählen, Wegvorschau/Animation ansehen und neu laden. Küsten, Strassen/Schienen, Strom/Daten, Staatsgrenzen und Nebel an der Naht bei mehreren Zoomstufen prüfen. Keine doppelt ausgewählten/gebuchten Objekte. Nord/Süd bleibt begrenzt. Alten Spielstand öffnen: bisherige Grösse und Begrenzung bleiben erhalten. Browser-Bildzeiten, Speicherbedarf und Zielhosting-Limits separat prüfen.

## Gerundete Küsten · 0.14.2-kuesten

Manuell: Inseln, Landvorsprünge, Buchten, diagonale Küsten und Meerengen bei 32/128/256 Pixeln je Feld ansehen. Ecken sollen leicht gerundet und die Strandstreifen an Nachbarfeldern durchgehend sein. Auf Kachelnähte, helle Alpharänder und Überlagerungen mit Flussmündungen, Sand/Schnee und Infrastruktur achten. Zoomübersicht und Referenzszene ebenfalls prüfen.

## Stadtnamen · 0.14.1-stadtnamen

Manuell: Mit einem Siedler «Siedlung gründen» öffnen. Kunstnamen neu erzeugen, eigenen Namen mit Umlaut eingeben und bestätigen. Namen auf Karte, in Stadtansicht und nach erneutem Laden prüfen. Abbrechen/Escape darf keinen Siedler verbrauchen. Eingaben im Namensfeld dürfen keine Kartenbewegung auslösen. Lesbarkeit und Tastaturfokus auf dem Zielgerät prüfen.

## Integrierte Stadtproduktion · 0.14.0-stadtproduktion

Manuell: Stadt öffnen → Bauauswahl im selben Modal. Kategorien für zivile/militärische Einheiten, Schiffe, Bahn/Luft sowie die Gebäudebereiche prüfen. Nur örtlich freigegebene Optionen sichtbar. Auftrag starten, weitere Einheiten einreihen, wartenden Auftrag entfernen und aktuellen abbrechen; Anzeige/Kategorie/Fokus müssen aktuell bleiben. Volle Warteschlange und Raumstationsprojekt dürfen keine weiteren normalen Aufträge buchen. Fehlversuch direkt im Modal sichtbar. Neue Fertigmeldung → «Nächsten Bau wählen» ohne Dialogwechsel. Bei schmalem Fenster Kosten, Schaltflächen, Fortschritt und Auswahl auf Lesbarkeit prüfen.

## Baumeldungen · 0.13.2-baumeldungen

Manuell: Gebäude und Einheit in verschiedenen Städten fertigstellen lassen → passende Stadtansicht mit hervorgehobener Meldung. Mehrere Orte nacheinander mit Schliessen/Esc durchgehen; über die Meldung direkt nächste Produktion wählen, dabei keine andere Stadt dazwischenschieben. Nach letzter Meldung Einheitensteuerung fortsetzen. Karte bei normalem Zoom mit Text und Übersicht mit Häkchen prüfen; Beschriftung darf benachbarte Felder nicht unbedienbar machen. Bereits gezeigte Meldung darf bei Zoom/Neuzeichnen nicht erneut öffnen. Gleiche Einheit in späterer Runde wieder produzieren → neue Meldung. Forschung und Siegentscheidung zuerst, Baumeldung anschliessend.

## Automatische Runde · 0.13.1-autorunden

Manuell: letzte freie Einheit bewegen oder mit Esc pausieren → genau eine nächste Runde und erneute Einheitenaktivierung. X stellt zurück und beendet nicht die Runde. Ohne aktive Einheiten muss Enter/Rundenknopf verwendet werden; keine selbstlaufenden Leerrunden. Neue Forschung/Siegentscheidung, Ereignisse, nahe Gegner und offene Dialoge halten an. Geplanten Wechsel mit Zoom, neuer Eingabe, Menü oder Tab-/Fensterwechsel abbrechen. Manueller Rundenklick während Verzögerung darf keine doppelte Runde erzeugen. Partie während Anfrage wechseln: neue Partie darf nicht durch alte Antworten überschrieben oder weitergeschaltet werden.

## Einheitenfolge · 0.13.0-einheitenfolge

Manuell in einer Partie mit mehreren freien Einheiten prüfen: erste automatisch aktiv; Teilbewegung behält Auswahl, verbrauchte Bewegung aktiviert und zentriert nächste. X stellt ohne Bewegungskosten zurück; wartende Einheit kommt nach anderen wieder. Letzte wartende Einheit bleibt aktiv, Rundenknopf überspringt sie nicht. Esc auf der Karte pausiert bis nächste Runde, danach reaktiviert. Aktionsdialog bietet dieselben Mausaktionen. Esc in einem Dialog schliesst nur diesen. Manuelles Auswählen und Kartenzoom/-verschieben dürfen nicht unerwartet zurückspringen. Speichern/Laden und Browser-Sicherung mit wartender und pausierter Einheit testen. Visuelle und Zielhosting-Abnahme weiterhin offen.

## Automatische Pflichtwahl · 0.12.2-pflichtwahl

Manuell: Neue Partie starten oder Partie ohne Forschungsziel laden → Forschungsmodal direkt sichtbar. Eine Entdeckung wählen → Dialog schliesst. Nach ihrem Abschluss → nächste Wahl direkt sichtbar. Dialog ohne Wahl schliessen und Karte bewegen → keine Popup-Schleife; nächste Runde versuchen → Wahl erscheint wieder. Bei noch offenem Detaildialog Eingaben erhalten und nach Schliessen zur nötigen Forschung wechseln. Nach Sieg zuerst Fortsetzen/Archivieren; bei Fortsetzung gegebenenfalls Forschung. Nach allen Entdeckungen keine weitere Forschungswahl.

## Feste Siegwege · 0.12.1-siegwege

Manuell prüfen: Der Dialog «Neue Partie» bietet keine Auswahl von Siegwegen. Er erklärt Weltherrschaft, Wissenschaft und Diplomatie als gleichzeitig aktive Wege. Die Hilfe und Siegübersicht müssen ebenfalls «einer genügt» erklären. Eine alte Partie mit früher eingeschränkter Auswahl laden: alle drei Wege sichtbar, vorhandenes Ergebnis und Raumstationsfortschritt erhalten. Nach einem Sieg freiwillig fortsetzen; das erste Ergebnis bleibt sichtbar. Visuelle und Zielhosting-Abnahme weiterhin offen.

## Ergänzende Bedienprüfung · 0.12.0-dialoge

Manuell im normalen Browser prüfen: links nur Reichs- und Einheiten-/Ortsstatus, keine Einstellungslisten; Kopfzeile und Karte auch bei schmalem Fenster nutzbar. Spielmenü öffnen, neue Partie wählen oder gespeicherte Partie laden; Forschung, Haushalt, Diplomatie, Siegwege und Darstellung einzeln öffnen. Einheit auswählen → Einheitenaktionen → Auftrag; Ort auswählen → Ortsverwaltung → Ortsansicht. Escape schliesst eine Ebene und gibt den Fokus zurück. In geöffneten Overlays lösen WASD/Q/E/Y/Z/C/X und Enter keine Kartenbefehle aus. Rundenbericht muss Orte auf der Karte anspringen. Haushaltsentwurf während einer Kartenaktualisierung prüfen. Archivieren und erneutes Laden prüfen. Visuelle Abnahme weiterhin offen.

# Epochalon · Abnahme C

Stand 0.11.0-c-pruefung. Spielregeln 9, Datenbankschema 1. Dies ist die Checkliste für die noch ausstehende manuelle Sicht- und Zielhosting-Abnahme. Automatische Resultate und deren genaue Umgebung stehen in TESTBERICHT.md. Eine bestandene lokale Prüfung bedeutet keine Freigabe des Zielhostings.

## Testziel erfassen

- Datum, Paketversion und Ziel-URL:
- PHP-/MySQL-Version laut Hosting-Panel:
- HTTPS, privater Verzeichnisschutz und Schreibrechte geprüft:
- Gerät, Grafikchip, Browser und Auflösung:
- Ergebnis und auffällige Stellen:

## Installation, Update und Wiederherstellung

1. Das vollständige Upload-Paket in einem eigenen leeren Testordner bereitstellen. Eigene Datenbank oder freies Tabellenpräfix wählen. Beispiel: https://example.ch/test/spiel/setup.php. Keine Programmierwerkzeuge auf dem Hosting nötig.
2. Vor der Konfiguration private/protection-test.txt aufrufen: HTTP 403. Den sitzungsgebundenen FTP-Besitznachweis durchführen und die Umgebungsprüfung starten. Hinweise zu Rechten und PHP-Limits im Hosting-Panel umsetzen.
3. Setup nach einem Zwischenschritt verlassen und im Browser fortsetzen. Genau ein erster Administrator, kein Standardpasswort. Danach bleibt setup.php gesperrt.
4. Ein zweites Testkonto erstellen. Anmeldung, Profil, eigene Partien, Sperren, Entsperren, Reset und Sitzungswiderruf über die normale Oberfläche prüfen. Fremde Partien und Verwaltung bleiben geschützt.
5. Eine Testpartie mit laufendem Weg/Bauauftrag/Forschung speichern, neu laden und weiterführen. Doppelklick und zwei Tabs ausprobieren: kein doppelter Rundenabschluss; veraltete Ansicht wird erkennbar aktualisiert.
6. Unter Verwaltung Wartung ausdrücklich einschalten. Browser-Sicherung und bisherige Programmdateien lokal aufbewahren. Neue Dateien ohne private Konfiguration oder Prüfpunkte hochladen. Unter spiel/maintenance.php prüfen. Bei unvollständigem Paket oder unbekanntem Schema darf «Wartung geprüft ausschalten» nicht freigeben.
7. Einen unterbrochenen Upload vervollständigen und Prüfung erneut starten. Aktuell gibt es keine Schemaänderung. Bei einem Fehlschlag bleibt Wartung aktiv; bisheriges Paket und Sicherung bilden den Rückweg.
8. Die eigene Sicherung ausschliesslich in einer getrennten Testinstallation importieren. Erneute Anmeldung und Überschreibbestätigung sind erforderlich. Partie, Aufträge, Stimmen, Raumstation und Siegergebnis im gleichen Stand fortsetzen. Danach Wartung geprüft ausschalten.

## Spiel und Grafik

- [ ] Weltkarte, Ortsansicht und Hilfe öffnen; Gebäude stimmen mit dem tatsächlichen Bestand überein.
- [ ] Nahrung, Produktion, Haushalt 100 %, Unterhalt, Rohstoffquelle und echter Anschluss sind nachvollziehbar. Eine zweite Quelle erhält die Versorgung bei Ausfall der ersten.
- [ ] Strasse/Brücke/Umweg, Wegvorschau, Unterbrechung und Fortsetzung prüfen.
- [ ] Forschung startet mit F und T, höchstens acht Möglichkeiten; Voraussetzungen, Folgen, Ablösungen und Zustandsfarben mit Symbol/Text sind verständlich.
- [ ] Maus, Ziffernblock, Warten, Enter, Escape und Tastaturfokus funktionieren; Eingaben in Dialogen/Textfeldern bewegen keine Einheit.
- [ ] Zoom zum Mauszeiger, Verschieben, Raster und Ortswechsel prüfen. Überragende Bilder blockieren keine Nachbarfelder.
- [ ] Motive auf hellem/dunklem Grund unter spiel/kontakt.php prüfen: Anker, Schatten, Alpharänder, Kachelnähte und Anschlussvarianten.
- [ ] Unter spiel/referenz.html Fluss, Holzbrücke, Dorf, Äcker, Mine, Anleger sowie Reisenden, Feldarbeiter und Segelboot prüfen. Küsten, Flüsse und Strassen verwenden dieselben Anschlussmotive wie die Spielkarte.
- [ ] Weltherrschaft, Raumstationsprojekt und Weltabstimmung in der Siegübersicht nachvollziehen. Nach Ergebnis freiwillig weiterspielen oder archivieren; Ergebnis bleibt gespeichert.

## Sechs Zoomaufnahmen

In der Referenzszene 32, 128 und 256 Pixel je Feld wählen, Bildausschnitt mit der Maus verschieben und «Ansicht als PNG speichern». Danach in einer tatsächlichen eigenen Testpartie dieselben drei Stufen unter «Kartenaufnahme» wählen und exportieren. Gespeichert wird der sichtbare Kartenausschnitt, keine verborgenen Felder und keine komplette riesige Welt.

| Ansicht | 32 Pixel/Feld | 128 Pixel/Feld | 256 Pixel/Feld |
| --- | --- | --- | --- |
| Referenzszene | offen | offen | offen |
| Tatsächliche Zufallswelt | offen | offen | offen |

Dateien beziehungsweise Befunde hier ergänzen. Es wurden keine noch fehlenden Browseraufnahmen durch synthetische Bilder ersetzt.

## Bildzeiten und Speicher

Als Administrator Verwaltung → Grafik- und Leistungstest beziehungsweise spiel/graphics.php öffnen. Die Testwelt ist eine vollständig sichtbare, wiederholte Generatorlandschaft mit 200 × 120 Feldern und beispielhaften Ortsbauten. Sie wird nicht gespeichert und verschickt keine Spielbefehle. Sie ersetzt keine typische grosse Partie mit vielen Einheiten und keine KI-Leistungsmessung.

Gerät/Grafikchip eintragen, Tab im Vordergrund halten und «Bildzeiten messen» starten. Pro Zoomstufe werden nach 30 Aufwärmframes 180 Frameabstände bei Fahrt und Zoom erfasst. JSON-Bericht herunterladen. Erfasst werden Browser, Grafikchip soweit freigegeben, Auflösung, Pixelverhältnis, Mittelwert/Median/95. Perzentil/Maximum, Frames über 33 beziehungsweise 50 ms und Speicherwerte soweit verfügbar. Ziel: etwa 16,7 ms pro Frame; fehlende Heapwerte sind keine Nullmessung.

Die RGBA-Texturschätzung enthält keinen vollständigen Treiber-/Mipmapspeicher. PHP-Speicher und Erzeugungsdauer betreffen nur die Testdaten. Die Testwelt benötigt für diesen Diagnoseweg mindestens 128M PHP-memory_limit; bei kleinerem Limit erscheint eine konkrete Abhilfe ohne Aufbau der grossen Welt. Lokal wurde sie mit 128M geprüft. Das ist keine pauschale Speicherzusage für alle späteren Spielstände.

- [ ] JSON-Messbericht gespeichert und Paket-/Spielmanifestzuordnung erfasst.
- [ ] Langsame Frames, fehlende Werte und Auffälligkeiten dokumentiert.
- [ ] Tatsächliche Spielpartie zusätzlich auf flüssige Bedienung geprüft.

## Abschluss

- [ ] Zielhosting: HTTPS, Zertifikat, Verzeichnisschutz, PDO MySQL/InnoDB/utf8mb4, Sperren und Sitzungen geprüft.
- [ ] PHP-Laufzeit-, Speicher-, post_max_size- und upload_max_filesize-Limits genügen. Für volle 20-MiB-Sicherungen braucht post_max_size zusätzliche Reserve über der Dateigrösse.
- [ ] Speicherplatz für aktuelles und vorheriges Paket, Daten und eigene Sicherungen eingeplant.
- [ ] Offene Grafik-/Bedienungsbefunde und deren Wiederholung nach Korrektur dokumentiert.
- [ ] Veröffentlichung separat beauftragt, falls gewünscht.

Erst nach diesen Nachweisen ist C vollständig abgenommen. Veröffentlichung und Änderungen an realen Konten gehören nicht zu den lokalen automatisierten Tests.
## Geschwindigkeit · 0.17.0-performance

Manuell nach Dateiupdate dieselbe gespeicherte Partie vor/nach Update vergleichen: mehrere Einzelbewegungen und Warten, Rundenwechsel mit mehreren KI-Einheiten, Laden während gespeicherter KI-Phase und Fortsetzen. Frühe und späte Epoche sowie grosse Übersicht prüfen. Lokale Rechenzeitmessungen stehen in TESTBERICHT.md; tatsächliche Antwortzeiten hängen zusätzlich von Hosting, Datenbank, Verbindung und Kartendarstellung ab. Bei weiterhin langsamen Aktionen konkrete Partie, Runde und Aktion zur weiteren Messung festhalten. Regeln 12/Schema 1 unverändert, kein Setup erforderlich.

