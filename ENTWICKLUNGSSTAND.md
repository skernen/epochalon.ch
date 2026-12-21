## Aktuell: 0.51.0-nationen · 2026-12-21

Sechs fiktive Nationen mit getrennten Namensregeln: Steinmark (germanisch), Nordbund (nordisch), Aurelien (romanisch), Dravien (slawisch), Kaledon (keltisch), Helion (hellenisch), jeweils sprachlich angelehnt. Definitionen in spiel/private/nations.php: stabile IDs, Stil, Beschreibung, echte Beispiele und mehrere kombinierbare Stamm-/Verbindungs-/Endungsblöcke. Spieler wählt bei neuer normaler Partie ausdrücklich; API verweigert fehlende/ungültige IDs vor Erstellung. Nation bestimmt Identität/Namen ohne Bonus. Welt- und Kampf-/KI-Zufall unabhängig von Nation und Namensauswahl. KI-Nationen werden reproduzierbar ausserhalb des gewählten Spielerprofils vergeben.

Gespeichertes optionales civ.nation, bekannte Identitäten in nationContacts. Sichtkontakt aktualisiert bekannte Nationen; Übertragung nur eigene/bekannte Nationen, keine neuen fremden Spielwerte. Namensvorschläge sind an eigene nicht archivierte Partie gebunden. Neue automatische Gründungen nutzen Nation, globale Kollisionsprüfung inklusive deutscher Umlaut-Schreibvarianten, nummerierter Ersatz bei vollem Pool. Eigene Namen unverändert möglich. Alte Spielstände bekommen legacy-Profil und behalten bestehenden Generator/Namen. Schema 1/Regelversion 13, keine DB-Migration.

Neue Partie mit Pflichtauswahl, Stil-/Namensvorschau, Fehler-/Ladezustand und Wiederholung. Nation im Reichsstatus und Ortsdialog; bekannte Namen in Diplomatie, Konferenzen und Siegoberfläche. Admin-Testpartien ebenfalls mit Nationswahl, Kopien behalten ihr Profil. Editierbare Oberfläche tools/nations-ui-source.js mit sync-nations-ui.cjs; Synchronisation der Dialog-/Ortswahlpräfixe schützt die jeweils anderen Module. 1566 neue Regel-/Namensprüfungen und 15 Nations-UI-Prüfungen bestanden, 242 isolierte HTTP-Prüfungen sowie weitere Regressionen bestanden, Details TESTBERICHT.md. Visuelle Browser-/Zielhostingprüfung manuell. Paketnachweis nachweise/nationen-paket.json.

## Aktuell: 0.50.0-kartenwahl · 2026-12-21

Sichtbare Kartenkoordinaten entfernt, interne x/y-Befehle und PHP-Regeln unverändert. Gemeinsames EpochalonPlaces-Modul in tools/places-source.js, Synchronisation tools/sync-places.cjs. Ortskarten mit lokalem Terrainmotiv, Orts-/Geländenamen und Himmelsrichtung. Grafisches Weltkarten-Overlay mit lokal geladenen Terrainbildern, Gelände, Flüssen, Wegen/Feldern, bekannten Städten, sichtbaren Einheiten und Zielrahmen. Ziehen zum Verschieben, Plus/Minus zum Vergrössern, Feldklick/Pfeiltasten zur Auswahl. Canvas-Zeichenfläche auf maximal 4096 je Kante begrenzt, CSS-Vergrösserung unabhängig, nach Schliessen freigeben. Nebel/Kartenwissen ausschliesslich aus der übertragenen Ansicht. Keine API-Anfrage bei Ortswahl.

Status, Stadtuntertitel/Feldliste, Beobachtung, Verbandsauswahl, Kontextmenü, Stegziele, Planung und alte/aktuelle Rundenmeldungen ohne Koordinaten. Backend-Meldungstexte behalten interne Ziele für bestehende Kameraverweise; nur sichtbare Beschriftung übersetzen. Aufklärung öffnet sofort Kartenauswahl; Arbeitsliste nutzt je Auftrag Ortskarte und Entfernen. Ausschiffen und mehrfache Arbeitsziele mit erlaubten Kartenplätzen, Einzelziele bleiben direkt ausführbar. Admin-Testwerkzeuge ersetzen X/Y-Felder durch Ortskarten und erhalten Ziele bei fehlgeschlagenen Eingriffen. Verschachtelte Dialoge bewahren darunterliegende Formulare; Versions-/Partiewechsel, Abbruch und Fehler geschützt.

31 neue Ortswahl-Prüfungen, Cheat-UI 21 und Dialogrückmeldungen 27 bestanden; bisherige Koordinaten-Erwartungen in Tests auf grafische Auswahl geändert. Weitere Tests TESTBERICHT.md. Keine Migration oder PHP-Regeländerung. Visuelle Browser-/Zielhostingprüfung manuell. Paketnachweis nachweise/kartenwahl-paket.json.

## Aktuell: 0.49.0-kampfverbaende · 2026-12-18

Echte 3×3-Kampfverbände als optionale Erweiterung der gespeicherten Gruppen: formation enthält stabile dx/dy je Mitglied, anchorX/Y das aktuelle Zentrum. Neue UI fordert createGroup mit formation=true an. Eigene freie Landeinheiten aus 3×3-Umgebung auswählbar; ausgewählte Einheit bleibt Zentrum, andere erhalten deterministisch verschiedene erreichbare Plätze. Aufstellung kostet gemeinsame maximale Bewegung; bestehende passende Positionen brauchen keine Bewegung. Zwei bis vier Mitglieder früh, Stabsgebäude erweitert neue Formationen auf neun. Alte gestapelte Gruppen bleiben kompatibel und erhalten deployGroup zum bewussten Auffächern. Keine automatische Verteilung geladener Bestände.

Bewegung pro besetzter Position, gemeinsames Minimum der MP und höchste Feldkosten, feste Abstände auch diagonal/über Weltnaht. Wegplanung und Vorschau rechnen relativ zum gewählten Mitglied, respektieren erkundete/zuletzt bekannte Landschaft. Wegaufträge halten vor fremden Einheiten, Angriffe nur ausdrücklich als Schritt. Alle Feld-/Friedens-/Zivilprüfungen vor Kampf, dann normale einzelne Kampfauflösung je betroffenem Mitglied. Erst nach Räumung aller Ziele und ohne eigene Verluste gemeinsam einrücken; sonst Überlebende auf ihren Plätzen, MP verbraucht. Stadtübernahme erst beim Einrücken. Verluste entfernen Positionen, bei weniger als zwei verbleibenden Mitgliedern Verband auflösen. Geänderte Formationen löschen alte Wege. Bereitschaft/Warten/Esc weiterhin gemeinsam; Einzelvertreter in Aktivierung.

UI: Kampfverband bilden/verwalten/G, 3×3-Übersicht mit Mitgliedsauswahl, Kartenraster des ausgewählten Verbands, korrekte versetzte Routenlinie und KI-Vormerkung. Hilfe und Stabsnutzen aktualisiert. Neue Datei spiel/private/formations.php, editierbare UI tools/group-ui-source.js. 46 neue Regel- und 15 neue UI-Prüfungen bestanden; Vorplanung 33. Weitere Regressionen TESTBERICHT.md. Schema 1/Regelversion 13 kompatibel, keine Migration. Visuelle Browser-/Zielhostingprüfung manuell. Paketnachweis nachweise/kampfverbaende-paket.json.

## Aktuell: 0.48.0-bereitschaft · 2026-12-18

Persistente Bereitschaft über standbyUnit/wakeUnit, serverseitig gespeichert als optionales boolesches Einheitenfeld standby. Hydrate ergänzt false für bestehende Spielstände, Schema 1/Regelversion 13 bleiben kompatibel. Bereitschaft stoppt Einzel-/Gruppenwege, Arbeit, Arbeitsliste und Beobachtung, bewahrt MP und Gruppenzusammenhalt. Keine automatische Aktivierung bei Rundenbeginn. Explizite neue Aufträge beenden Bereitschaft (Aufwertung allein nicht); eigener Weckbefehl verfügbar. Bereitschaft und Aufwecken für Gruppenmitglieder gemeinsam. Sichtberechnung weckt bei sichtbarer bewaffneter fremder Einheit im eigenen Radius unter Berücksichtigung der Weltnaht und aller drei Friedensarten. Direkter Angriff weckt Verteidiger am Feld einschliesslich Passagieren auch bei gescheitertem Angriff. Meldung einmal pro geweckter Einheit/Kommando. Keine Bonusbewegung oder zusätzlichen Kampfboni.

UI: Links und im Aktionsmenü Bereitschaft umschalten, Umschalt+B, Status/Miniaturen, Vorplanung während KI, Entladefolge schaltet nach Bereitschaft zum nächsten Passagier. Fährtransit und offenes Botschaftsangebot zuerst abschliessen. 48 neue Regel- und 20 neue Oberflächenprüfungen, Vorplanung 31/Entladen 30 sowie Regressionen bestanden. Keine Migration. Visuelle Browser-/Zielhostingprüfung manuell. Paketnachweis nachweise/bereitschaft-paket.json.

## Aktuell: 0.47.0-ingame-dialoge · 2026-12-18

Alle sieben nativen confirm-Aufrufe durch asynchrone Ingame-Dialoge ersetzt; keine aktiven alert-Aufrufe vorhanden. Gemeinsame Dialogquelle tools/dialogs-source.js, Gestaltung tools/dialogs-style.css, Synchronisation tools/sync-dialogs.cjs. Begrenzte Synchronisation der aktuellen Siegoberfläche über tools/sync-victory-current.cjs. Bestätigung wartet vor bestehendem Befehl auf Antwort, schützt Partie/Version/Runde/Phase und gegebenenfalls Einheit, sperrt Wiederholungen. Eigener Modalstapel, sichere Textausgabe, Fokus auf Abbrechen, Esc ohne Aktion, Rückkehr zum Auslöser. Bestehende Dialoge bleiben erhalten. Keine PHP-/Schemaänderung, keine Migration. Browser-/Zielhostingprüfung manuell. Paketnachweis nachweise/ingame-dialoge-paket.json.

## Aktuell: 0.46.0-kommandos · 2026-12-18

Dauerhafte Landkommandos ergänzen bisherigen späten Gruppenweg. createGroup bildet 2–4 eigene freie Landeinheiten auf demselben Feld, mit eigenem Stabsgebäude bis 8. Stab bleibt als Kapazitätserweiterung wirksam; bestehende grössere Gruppen bleiben bei Stabsverlust nutzbar. Gruppendatenstruktur unverändert. Neue Gruppe beendet Einzelaufträge und gleicht MP auf Minimum an. move/route eines Mitglieds werden auf gemeinsames stepGroup/moveGroup/orderGroup übersetzt; Umsteuern erzeugt kein neues Kommando. Gemeinsame Schrittprüfung vor Mutation, keine Gruppenangriffe oder ungewollten Fährausstiege. Gruppenmitgliedschaft bleibt am Ziel, über Runden und Laden erhalten. Gemeinsame pauseUnit/wait-Marker, nur erster lebender Vertreter einer bereiten Gruppe in Aktivierungsfolge. Nachfolgende Vormerkungen berücksichtigen projizierte Position aller Gruppenmitglieder. Route-GET verwendet Gruppenmitglieder für konsistente Vorschau.

UI: Kommando bilden/G ohne spätes Gebäude, Auswahl statt Koordinatenformular, Verwaltung/Mitgliederliste und Auflösen. Normale Richtungstasten und Kontext-Hierhin-ziehen funktionieren für bestehendes Kommando. Linker Status nennt Mitgliedszahl und gemeinsame Restbewegung. Neue Formation während KI gesperrt, bestehende Bewegung weiterhin vormerkbar. Editierbare Quelle tools/group-ui-source.js, Synchronisation tools/sync-group-ui.cjs. Hilfe und Stabswirkung aktualisiert, Original-JSON-Dateien erhalten. 25 neue Regel-, 12 Oberflächenprüfungen, Planung 29 und Regressionen bestanden; Details TESTBERICHT.md. PHP-Regeln 13/Schema 1 unverändert, keine Migration. Browser-/Zielhostingprüfung manuell. Paketnachweis nachweise/kommandos-paket.json.

## 0.45.1-escape · 2026-12-18

Esc-Fehler bei fokussierten Aktionsschaltflächen behoben: Escape nach Dialog-/Textfeldschutz und Bauplatz-/Kontextabbruch, aber vor generellem Button-/Link-Kürzelfilter behandeln. Bewegungstasten/Enter bleiben dort weiter gesperrt. Kontextmenü kann über escape() auch bei abgewandertem Fokus zuerst geschlossen werden. Serverseitiges pauseUnit braucht keine Restbewegung und hängt nicht vom Zähler der Wartefolge ab; wait behält Restbewegungs-/Überlaufschutz. Ermöglicht Esc beim MP-losen Passagier in Entladefolge ohne Ausschiffen. 15 neue Integrationsprüfungen, Tastatur 115, Entladen 28, Kontext 36, Status 189, Hilfe 575, Aktivierung 39 und Simulation 157 bestanden. Bestehende Semantik: aktuelle Einheit bis nächste Runde pausieren, danach nächste offene; normaler automatischer Rundenabschluss nach letzter aktiver Einheit bleibt. Kein Schemawechsel/Migration, PHP-Regeln 13. Browser-/Zielhostingprüfung manuell. Paketnachweis nachweise/escape-paket.json.

## 0.45.0-entladen · 2026-12-18

Beladene eigene Schiffe/Züge bieten Entladen über linke Aktionen, Aktionsmenü und Umschalt+T. Lokale Auswahlfolge nach stabiler ID-Reihenfolge aller geladenen eigenen Einheiten, einschliesslich solcher ohne Bewegungspunkte. activateNextUnit respektiert Folge vor normaler Aktivierungswarteschlange. Aussteigen/Entfernung aktiviert nächsten Passagier, Restbewegung ausgestiegener Einheit unterbricht Folge nicht. Warten hinten einreihen, Pause entfernen; vorhandene serverseitige Befehle/Marker nutzen. Nächste geladene Einheit überspringt ohne Befehl, Entladen beenden kehrt zum Träger zurück. Restanzahl im Status, Anfangs-/Wechselfokus am Träger. Bei Partiewechsel/Laden/Rundenwechsel, Trägerverlust oder anderer manueller Auswahl lokale Folge verwerfen. Automatische/manuelle Runde und Ausführung vorgemerkter Befehle warten auf Abschluss. Bestehende Transport-/Bahnhofsvoraussetzungen und Bewegungskosten unverändert. 28 neue Tests und Regressionen bestanden, Hilfe/Versionsverlauf ergänzt. Keine PHP-/Schemaänderung oder Migration. Browser/Zielhosting manuell; Paketnachweis nachweise/entladen-paket.json.

## 0.44.0-passagier-anzeige · 2026-12-18

Darstellungsfilter mapDisplayUnits lässt zusätzlich zur sichtbaren Transporteinheit den ausgewählten eigenen Passagier durch. Projektion auf Position des gültigen eigenen Trägers, ohne gespeicherte Koordinaten oder aboard zu ändern. Andere Passagiere bleiben unsichtbar; fehlender, fremder oder selbst transportierter Träger sowie Fährtransit geben keinen schwebenden Passagier frei. Bestehende Zeichenreihenfolge legt ausgewählten Passagier oberhalb aller Trägerbilder, auch in Übersicht/Weltnahtkopien. Beim neu ausgewählten Passagier Animationsposition am aktuellen Träger zurücksetzen; bei folgender bestätigter Fahrt Schiff und Passagier gemeinsam animieren. Ganze Einheitenliste nach Basisrender wiederherstellen, damit Miniaturen und Aufträge weiter funktionieren. 19 neue integrierte Tests, bisherige Stapel-/Transport-/Statusprüfungen bestanden. Keine PHP-/Schemaänderung oder Migration; visuelle Browser-/Zielhostingprüfung manuell. Paketnachweis nachweise/passagier-anzeige-paket.json.

## 0.43.0-aktive-einheit · 2026-12-18

Kartenrenderer zeichnet sichtbare Kopien der ausgewählten Einheit nach den übrigen Einheiten. Stabile Reihenfolge unter allen anderen Einheiten, keine Mutation der gespeicherten Einheitenliste oder Aktivierungsfolge. Gilt für Detailgrafiken, Übersichtssymbole und alle Zylinderkopien. Konkrete Einheit als optionales fünftes Argument durch sprite und die Interface-Animation weiterreichen: Motiv und lastPositions werden nicht mehr über die erste Einheit auf denselben Koordinaten geraten. Bestehende Dreifach-/Vierfachaufrufe bleiben kompatibel; Passagiere/Fährtransit bleiben wie bisher ausgeblendet. 13 neue integrierte Zeichen-/Asset-/Animationstests sowie Stadtfarben 25, Zylinder 33, Einheitenminiaturen 24, Ein-/Ausschiffen 30/32 und Kamera bestanden. Keine Server-/Schemaänderung oder Migration. Visuelle Browser-/Zielhostingprüfung manuell. Paketnachweis nachweise/aktive-einheit-paket.json.

## 0.42.0-reichsfarben · 2026-12-17

Weltkartenstädte tragen dieselben Farben wie Einheiten: I blau, II terracotta/rot, III gold. Detaildarstellung: farbiger elliptischer Sockel unter Ortsgrafik, Fahne oben rechts mit Reichsnummer, farbiger Ortsname auf dunklem Schild für Kontrast. Auswahl erhält weissen Sockelrand. Übersicht: farbiges Stadtsymbol mit Reichsnummer. Fertigmeldungen und Ortsgrafiken bleiben erhalten. Bei lastKnown Fragezeichen hinter Reichsnummer und gedämpfter Fahne/Sockel, ohne unbekannte Besitzer preiszugeben. Zusätzliche Slots haben vorhandene Ersatzfarbe und numerische Kennung. Markierungen aus übertragenem city.owner ableiten, dadurch nach Eroberung automatisch korrekt. Textobjekte eventMode none, normale Karteneingabe/Kamerakopien beibehalten. Hilfe ergänzt. 25 Stadtbeschriftungs-/Meldungstests, 33 Zylinder-/Renderprüfungen, Kamera und Hilfe 575 bestanden. Keine neuen Serverdaten/Assets oder Migration; visuelle Browser-/Zielhostingprüfung manuell. Paketnachweis nachweise/reichsfarben-paket.json.

## 0.41.0-ki-stadtnamen · 2026-12-17

Neue Städte von civ.kind=ai erhalten im gemeinsamen found-Kern automatisch Silbenkunstnamen, sofern kein expliziter Name übergeben wurde. Silbenlisten mit menschlichen Vorschlägen geteilt. Eigener deterministischer Namenszufall aus Weltseed, Teilnehmerplatz und nächster Stadtposition in der globalen Gründungsfolge; gespeicherten Kampf-/KI-Zufallsstrom nicht verbrauchen. Kollisionen mit bestehenden Namen unabhängig von ASCII-Grossschreibung deterministisch umgehen; bei erschöpftem Silbenpool nummerierten Kunstnamen verwenden. Vorhandene und explizit übergebene Namen bleiben unverändert, menschlicher API-Fallback bleibt kompatibel. Bestehende KI verwendet denselben Gründungsbefehl und braucht keine Sonderlogik. 181 Ortsnamenprüfungen bestanden, weitere Regressionen TESTBERICHT.md. Keine Migration oder neue Datenfelder; Browser-/Zielhostingprüfung manuell. Paketnachweis nachweise/ki-stadtnamen-paket.json.

## 0.40.0-angriff · 2026-12-17

Explizite Aktionen «Stadt angreifen», «Stadt erobern» und «Einheit angreifen» für sichtbare Nachbarziele ergänzt. Links bei aktiver kampffähiger Einheit sowie neben «Hierhin ziehen» im Kontextmenü. Sichtbare fremde Städte ausser Reichweite oder zivile Einheiten erhalten gesperrte Aktion mit Hinweis. Kein zusätzliches Modal; Klick ist ausdrücklicher Angriff. Gemeinsamer JS-Aufruf schützt Partie/Version/Einheit, Busy, Dialoge und Rundenphase und sendet vorhandenen move-Befehl. Serverseitige Zielansicht aus combat-view.php gibt nur eigene Auswahl und sichtbare Nachbarn preis, inklusive Gründen für Friedensschutz, Terrain, Bewegung und Transport/Gruppe. Zielindex einmal je playerView berechnet, danach maximal acht Nachbarprüfungen je Kampfeinheit. Keine neue Kampfformel oder zweite Ausführungsschiene.

Bestehender stepUnit-Kampf bleibt verbindlich, verteidigte Stadt erst nach letztem Verteidiger übernehmen. Eroberung überträgt jetzt zusätzlich Stadtfeld-Eigentum und bereinigt bisherige Warteschlange/Produktionsfortschritt; Gebäude bleiben erhalten. Kontextmenü-Tastatur navigiert zwischen beiden Aktionen. 51 Regel- und 20 Oberflächenprüfungen sowie Regressionen bestanden, Hilfe/Version ergänzt. PHP-Regeln 13/Schema 1, keine Migration. Visuelle Browser-/Zielhostingprüfung manuell. Paketnachweis nachweise/angriff-paket.json.

## 0.39.0-freie-einheiten · 2026-12-17

Auf Nutzerwunsch sämtliche Heimat-/Ortsradien aus der Bewegung entfernt: generische territoryRadius-/M1-Sperre in moveCost gelöscht, M9-territoryRadius aus aktiver Regel entfernt. Ortswache, Miliz und Garnison können frei marschieren, mit und ohne gültige Heimatstadt, auch in Gruppen, über die Weltnaht und zur Eroberung. Heimatbezug bleibt als Herkunft für Handel/Versicherung gespeichert. Garnison behält +25 Prozent Ortsverteidigung. Cheat-Erzeugung der Garnison braucht keinen Heimatort mehr. Flugzeuge bleiben gesonderte Aufklärungsmissionen mit Flugplatz/Reichweite; ihre Geschwindigkeit ist null. Gelände-, Schiff-, Gleis-, Strom- und Kampfbedingungen unverändert. Bestehende Spielstände erhalten die Änderung beim Laden ohne Migration. Hilfe und frühere Tests für stationäre Ortswachen/Garnisonen angepasst. 105 neue Prüfungen und Regressionen bestanden, Details TESTBERICHT.md. Originale JSON-Dateien unverändert. Browser/Zielhosting manuell; Paketnachweis nachweise/freie-einheiten-paket.json.

## 0.38.1-hierhin-ziehen · 2026-12-17

Kartenbefehl auf Nutzerwunsch von «Gehe zu» in «Hierhin ziehen» umbenannt. Kontextmenü mit optionalem Stadtnamen, Hinweis sowie Hilfe für Wegauftrag und Ein-/Ausschiffen angepasst. Direkte Ausführung unverändert. Quellen synchronisiert, Kontext- und Hilfetests bestanden. Keine Migration. Paketnachweis nachweise/hierhin-ziehen-paket.json.

## 0.38.0-bauwahl · 2026-12-17

Stadtbauwahl schliesst das Stadtmodal unmittelbar vor dem vorhandenen build-Befehl, sowohl für direkte Produktion als auch Warteschlange und Ausbildung. Generische Modal-Speichersperre/Rückmeldung weiterverwenden; zusätzliche Wiederherstellungsfunktion im Fehlerpfad baut das Dashboard aus dem aktuellen eigenen Stadtstand neu auf. Dadurch bleiben alte Callback-Versionen nach Konflikten unbenutzbar, die neue Ansicht bietet bedienbare aktuelle Schaltflächen. Suchtext und Kategorie über bestehende Ortspräferenzen erhalten. Keine Fehleransicht bei Partiewechsel oder verlorenem Ort; zwischenzeitliche Dialoge haben Vorrang. cancelBuild und cancelQueued bleiben offen. 17 neue Prüfungen sowie Status 189, Dashboard 28, Dialogfeedback 25, Stadtillustration 36, Händler-UI 37, Kontext 36 und Vorplanungs-UI 16 bestanden. Quelle tools/status-ui-source.js synchron, Hilfe/Version ergänzt. Keine PHP-/Schemaänderung oder Migration; Browser/Zielhosting manuell. Paketnachweis nachweise/bauwahl-paket.json.

## 0.37.0-direkte-wege · 2026-12-17

Die Zielbestätigung «Gehe zu» erteilt route direkt über den normalen Befehlsweg. Das zusätzliche Wegvorschau-Modal und die vorgelagerte lesende Vorschau-Anfrage entfallen, ebenso bei entfernten normalen Zielklicks und Bahnzielaktionen. PHP berechnet/validiert den Weg beim Befehl unverändert; gespeicherter Restweg, Zielkosten und Konflikt-/Quittungsprüfungen bleiben verbindlich. Bestehende Kartenlinie und Einheitenstatus zeigen laufende Wege. Kontextmenü behält Einheiten-/Partie-/Versionssnapshot, Sperren, Zielkoordinaten und direkte Transportinterpretation. Gruppenplanung mit eigener Prüfung separat erhalten.

Lokale Vorplanung behandelt route nun wie andere serverbestätigte Befehle statt auf ein zweites Vorschau-Modal zu warten. Erfolgreichen Weg einmal entfernen; bei mehr­rundiger Fahrt nachfolgende Vormerkungen anhalten, weil die Zielposition noch nicht erreicht ist. Abgelehnte Wege behalten, nicht automatisch wiederholen. Speicherhinweis gilt nun auch für direkte Wege. Hilfe aktualisiert. Tests: Kartenkontext 36, Vorplanung 27, Vorplanungs-UI 16, Dialogfeedback 25, Befehlsabschluss 23, Status 189, Hilfe 575, Einschiffen 30, Ausschiffen 32 bestanden. PHP-/DB-Struktur unverändert, keine Migration. Browser-/Zielhostingprüfung manuell. Paketnachweis nachweise/direkte-wege-paket.json.

## 0.36.0-landdiagonalen · 2026-12-17

Freie Landeinheiten schneiden bei Diagonalzügen eine oder zwei Wasserecken, solange Start und Ziel dabei begehbar bleiben. Gemeinsame moveCost-Regel gilt für menschliche/KI-Einheiten, Einzelzug, Wegvorschau, gespeicherte Wege und Gruppen sowie zylindrische Weltnaht. Zielkosten unverändert; keine Strassenvergünstigung über unüberbrückte Wasserecken. Gleisgebundene Züge behalten bisherige Eckprüfung, Netzanschlüsse ändern sich nicht. Wasser-/Eisziele bleiben gesperrt; begehbare Kanalbrücken weiter zulässig. Heimatbindung von Ortswache/Garnison erhalten. Hilfe aktualisiert, bestehende Ecktests an neue Regel angepasst. 39 neue Regelprüfungen sowie Regressionen bestanden; Details TESTBERICHT.md. PHP-Regeln 13/Schema 1 bleiben kompatibel, keine Migration. Visuelle Bedienung und Zielhosting manuell, Paketnachweis nachweise/landdiagonalen-paket.json.

## 0.35.0-miliz-handel · 2026-12-17

Miliz M2-M1 kann ohne Heimatortsradius ziehen, auch über mehr­rundige Wege und in Gruppen. M1-Ortswache bleibt ortsgebunden, M9-Garnison behält Radius eins. Gemeinsame serverseitige moveCost-Prüfung korrigiert; Hilfe erklärt die Unterschiede. Keine Änderung an den Original-JSON-Dateien.

Ankunft eines freien Händlers/Karawanenhändlers in anderer eigener Stadt liefert ein abgeleitetes eigenes arrivalTrade-Angebot. Nach abgeschlossenem Weg oder Einzelzug fragt die Oberfläche nach einer Route von der Heimatstadt. Märkte, nutzbare Verbindung und freier ausgehender Handelsplatz bleiben erforderlich. Bestätigung nutzt denselben transaktionalen trade-Befehl mit arrival:true, prüft die aktuelle Lage und verbraucht den Händler. Einkommen erst bei regulärer Abrechnung. Bisheriger manueller Handel am Ausgangsort bleibt möglich. Kein Handel beim blossen Durchqueren mit Restweg, an Bord, in Gruppen oder ohne gültigen Heimatort.

Besuche werden in sessionStorage getrennt nach Installation/Konto/Partie quittiert, bei Verlassen verworfen; RAM-Ersatz bei gesperrtem Speicher. «Später»/Esc erhält Einheit; linke Aktionen beziehungsweise Aktionsmenü öffnen Rückfrage erneut. Forschungs-/Siegwahl und Stadtfertigmeldungen haben Vorrang. Automatischer Rundenwechsel und Vorplanung warten auf ausstehende Rückfrage. Snapshotprüfung und vorhandene Modalfehlerwiederherstellung erhalten. PHP-Regeln 13/Schema 1, keine Migration. 10 Miliz-, 37 Händlerregel- und 37 Händler-UI-Prüfungen bestanden. Visuelle Browserprüfung und Zielhosting wie vereinbart manuell; Details TESTBERICHT.md und C-ABNAHME.md.

## 0.34.0-einschiffen · 2026-12-17

Normale Bewegung auf erreichbares eigenes Transportschiff wird in bestehenden embark-Befehl übersetzt, über gemeinsame Transport-Eingabeinterpretation für Klick/Tastatur/Ziehen/Kontext. Genau ein geeignetes Schiff am Ziel direkt wählen, bei mehreren modal konkrete Schiffs-ID wählen. Nur eigene Schiffe mit Transportkapazität und freiem Platz, passende Landeinheiten ohne Gruppe/Transit/Angebot, Ruderboot/Küstensegler mit nötigem Feld-/Ortssteg. Schiff auf gleichem Feld per Klick erreichbar. Bestehende PHP-Kosten/Besetzungs-/Zugprüfungen bleiben verbindlich; keine Simulation von Bewegungspunkten im Browser. Bestehende Ziehanzeige nun auch von Landeinheit auf Schiff; Hintergrundschieben ausserhalb geeigneter ausgewählter Einheit bleibt erhalten. Vormerkung setzt Zielposition und aboard beim Einschiffen, folgt Trägerbewegung und berücksichtigt projizierte Belegung. Zusammengesetzte Absichten Einschiffen/Fahrt/Ausschiffen/Landzug getestet. Quellen weiter tools/auto-landing-source.js, Kontext-/Statusquelle; Synchronisationswerkzeuge unverändert. 30 neue Prüfungen und bestehende Ausschiffungs-/Planungs-/Kameraregressionen bestanden. Keine PHP-/Regel-/Schemaänderung, keine Migration.

## 0.33.0-ausschiffen · 2026-12-17

Normale Bewegung eines ausgewählten eigenen Schiffspassagiers auf ein benachbartes bekanntes Landfeld wird im UI in den bestehenden disembark-Befehl übersetzt. Klick vor normaler Einheiten-/Ortsauswahl abfangen, sodass auch besetzte eigene Küstenorte direkt erreichbar bleiben. WASD/Pfeile/Zahlenblock über gemeinsamen send-Pfad. Literal ziehen vom Schiffsfeld bei ausgewähltem Passagier: temporäre Bildkopie folgt Zeiger, keine Kartenverschiebung; auf Land ablegen, sonst ohne Befehl beenden. Andere Flächen lassen Karte weiter verschieben. Ziehtoken an Partie/Version/Einheit/Schiff binden und bei Abbruch aufräumen. Gehe-zu-Kontextmenü ermöglicht benachbarte direkte Landung; längere Wegaufträge an Bord bleiben gesperrt. Richtung/Geometrie nur für Eingabeinterpretation, Kosten und sichere Landung unverändert durch PHP. Zugpassagiere nicht umdeuten. Projektierte Planung folgt mitfahrendem Schiff, setzt nach vorgemerktem Ausschiffen Position/aboard=null und ermöglicht anschliessende normale Landzüge. Bestätigungsprüfung kontrolliert neben Position das Ausschiffen. 32 neue UI-Prüfungen und bestehende Regressionen bestanden; PHP-Stegbwegung 18 und Schiffsecken 40 bestanden. Regeln 13/Schema 1 unverändert, keine Migration. Quelle tools/auto-landing-source.js, Integration tools/sync-auto-landing.cjs; Status- und Kontextquelle synchronisieren.

## 0.32.0-kontextwege · 2026-12-17

Karten-Kontextmenü per Rechtsklick mit «Gehe zu». Aktuell ausgewählte eigene Einheit und angeklickte kanonische Zielkoordinate erfassen, ohne Einheit/Stadt am Ziel auszuwählen. Bekannte Stadtnamen als Beschriftung; Aufruf verwendet bestehenden send(route)-Pfad mit serverseitiger Wegvorschau und expliziter Bestätigung, während KI bestehende Vormerkung. Unbekannte Felder, keine eigene Einheit, Standfeld, Passagier/Fährtransit, Gruppe, wartender Gesandter und unbewegliche Aufklärer mit deaktiviertem Eintrag/Begründung. Menü-Snapshot an Partie/Version/Einheit binden, alte DOM-Knöpfe nicht auf neue Ziele anwenden. Schliessen bei Esc, anderem Klick, Zoom/Scroll, Resize oder Zustandswechsel; Linksklick ausserhalb auf Canvas konsumieren, damit Abbruch nicht bewegt. Rechtsklick-pointerup löst keine primäre Auswahl aus. Eigene Menuitem-Tastatursteuerung verhindert durchgereichte Runden-/Pausenbefehle. Kartennaht mit bestehenden Koordinatenfunktionen. Quelle tools/map-context-source.js, Integration tools/sync-map-context.cjs, anschliessend Statusquelle synchronisieren. 33 neue Prüfungen bestanden. Keine PHP-/Regel-/Schemaänderung.

## 0.31.0-stegauswahl · 2026-12-17

Stegaktionen der serverseitigen u.actions im UI zu einer Schaltfläche «Bootssteg errichten» zusammengefasst, in Seitenleiste/Auftragsdialog gleich. Klick/P startet Kartenmodus statt direktem work-Befehl; alle angebotenen Koordinaten dedupliziert und nummeriert markieren. PIXI-Umrandung und Ziffern oberhalb der Karte, einschliesslich horizontaler Weltkopien. Markiertes Feld bzw. Ziffer 1–9/Zahlenblock vergibt vorhandenen work-Befehl V3-I1 mit exakten Zielkoordinaten. Esc/Abbrechen cancelt ohne Pause; Hinweis als stabiler eigener Kontextbereich links, ohne Kartenfeld zu verdecken. Andere Kartenbefehle gesperrt, Tab/F5/Browserkürzel bleiben nutzbar, Pos1 zentriert weiterhin. Auftragsdialog wird geschlossen, Abschluss-/Pflichtdialoge während aktiver Auswahl nicht dazwischenschieben. Auswahl bei geänderter Partie/Version/Einheit oder ungültiger Aktion beenden. Kurzzeitige Unterdrückung wiederholter identischer Kartenklicks verhindert Folgebewegung/Ortsöffnung nach Platzierung. KI nutzt normale Vormerkung, kein eigener Regelpfad. Quellen tools/pier-target-source.js und tools/sync-pier-target.cjs, Statusquelle synchronisieren. 36 neue Prüfungen, aktualisierte Küsten-/Tastenkürzeltests bestanden. Keine PHP-/Regel-/Schemaänderung.

## 0.30.1-schiffsecken · 2026-12-17

Gemeinsame serverseitige moveCost-Prüfung erlaubt Schiffen diagonale Züge zwischen befahrbaren Wasser-/Flussfeldern über eine oder zwei rein landseitige Nachbarkanten. Land-Nachbarfelder werden bei der Schiffseckenprüfung ausgelassen; normale landbasierte Eckenprüfung nur für Nicht-Schiffe. Vorhandene Prüfungen für Wasserübergänge, Eis, beschädigte Kanäle, Schleusen, Wasserhöhen und Schiffstyp bleiben erhalten. Direkter Befehl, Wegvorschau/routeTo, fortgesetzter Wegauftrag, KI und seaPath beziehen die gemeinsame Funktion. Kosten sechs Teilpunkte (1 Bewegungspunkt), Passagiere synchronisieren ihre Koordinaten ohne Zusatzverbrauch. Keine neuen Zustandsfelder oder Formate, Regelversion 13/Schema 1 unverändert; bestehende Partien verwenden die aktualisierten Regeln. Gespeicherte gültige Wege bleiben erhalten. 40 neue gezielte Prüfungen bestanden.

## 0.30.0-stadtansicht · 2026-12-17

Eigene Stadt: «Gebaute Gebäude» bietet «Grosse Stadtansicht öffnen». Eigenes fast bildschirmfüllendes Dialog-Overlay über erhaltener Ortsübersicht. Bestehende lokale PNG-Motive für Wohnhäuser/Bauten/Bäume und Terrain; eigene technische SVG-Strassen und zentraler Platz. Gebäudebestand einschliesslich Vorgänger und gehosteter Botschaften unverändert aus bestätigtem Spielstand. Sichtbarer Wasser-/Flusszugang berücksichtigt acht Nachbarn und Zylindernaht; passende Hafenbauten am Ufer. Dekorative Wohnhäuser nach Bevölkerung begrenzt, epochenabhängig und mit älteren Motiven gemischt. Anklickbare Bauten zeigen Nutzen aus aktiven Regeln, tatsächliche Stromausfälle und Unterhalt. Zoom/Fit, Scrollen und Ziehen auch auf Gebäuden; Drag öffnet kein Detail. Gebäudenamen ein-/ausblendbar. Bestätigte Änderungen während KI aktualisieren die Szene unter Erhalt von Ausschnitt/Zoom/Auswahl/Namen. Partiewechsel, verlorener Ort oder geschlossene Ortsübersicht schliessen veraltete Szene. 36 neue Prüfungen bestanden, Browser/Zielhosting manuell. Keine neuen Grafiklizenzen, Abhängigkeiten, Regeln oder Datenbankmigrationen. Editierbare Quelle tools/city-scene-source.js, Integration tools/sync-city-scene.cjs und tools/sync-status-ui.cjs.

## 0.29.1-einheitenfokus · 2026-12-17

Kopfbereich bietet «Zur Einheit · Pos1» mit aria-keyshortcuts Home. Pos1 aus bestehendem Keyboardhandler vor Prüfung auf ausgewählte Einheit delegieren; Home auf dem Zahlenblock ausnehmen, damit Num 7 ohne NumLock Bewegung bleibt. Ausgewählte eigene Einheit zentrieren, sonst erste eigene offene Einheit der Aktivierungswarteschlange auswählen. Ohne aktive Einheit/Partie deaktiviert. Nächstgelegene Zylinderkopie und Feldmitte bei unverändertem Zoom nutzen. Keine Serveranfrage, Bewegung, Runde oder Aktivierungswarteschlange ändern; Eingabezähler/Automatikstopp schützen manuelle Inspektion während KI. Rendern mit bestehendem Inspektionsschutz, damit pausierte ausgewählte Einheiten erhalten bleiben. Dialoge und Eingabefelder geschützt, während Busy/AI reine Kameraaktion erlaubt. 28 neue Prüfungen bestanden. Keine Regel-/Schemaänderung. Grosse Stadtansicht bleibt zurückgestellt.

## 0.29.0-tasten · 2026-12-17

Einheitenaktionen erhalten semantische Tastenkürzel und sichtbare Tastenbadges/aria-keyshortcuts. B Gründen, R Weg, F Acker, I Bewässerung, M Mine/Steinbruch, H Roden, V Vermessen, P Steg, L Arbeitsliste, G Gruppe, K Aufklärung/Bahnversorgung, O Beobachtung, Umschalt+O Beobachtung beenden, U Aufwerten, T Transport, J Handel/Botschaft, N Niederlassen, Rücktaste Abbrechen, Entf bestätigtes Auflösen. Leertaste bietet alle vorhandenen Aktionsknöpfe an, einschliesslich weiterer Infrastruktur und Sonderaktionen; mehrere Ziele/Varianten erst in paginierter Auswahl wählen (1–9, Bild auf/ab, Tab/Enter). Wiederverwendet dieselben geprüften onclick-Pfade aus der linken Leiste statt eigener Spielbefehle. Einziger globaler Tastaturhandler bleibt game.js; dieser delegiert nach Bewegung/Warten/Pause an EpochalonUnitKeys. Eigene Einheit, Partie, Version, Busy, Phase, Dialoge und Eingabefokus geprüft; direkte Aktionen stehlen keinen Fokus. Normale Bestätigungen und KI-Vormerkung bleiben erhalten. Quellen tools/unit-shortcuts-source.js, tools/sync-unit-shortcuts.cjs; Menü-Metadaten in interface.js-Prefix, Statusquelle synchronisieren. 60 neue UI-Kürzelprüfungen und 115 bestehende Tastaturprüfungen bestanden, weitere UI-Regressionen bestanden. Keine Regel-/Schemaänderung. Grosse Stadtansicht weiterhin auf Benutzerwunsch zurückgestellt.

## 0.28.0-berater · 2026-12-17

Beraterrat in Forschungsauswahl und städtischer Bauauswahl: Wissenschaft, Militär, Wirtschaft, Bildung, Versorgung, Gesundheit, Bauwesen und Verkehr. Nur bereits übertragene eigene Stadt-/Reichsdaten und sichtbare Einheiten verwenden; Kandidaten aus gültigen Forschungsoptionen bzw. örtlichen Bauoptionen. Kontextbezogene Gewichtung für Mangel/Versorgung/Produktion/Finanzen/Arbeitskräfte; begründete Fachperspektive mit Zahlen aus aktiven Regeln. Pro neuer Entscheidung die bisher seltenste passende Stimme auswählen; laufende Entscheidung behält ihren Sprecher. Weitere Stimmen aufklappbar. Verteilung lokal nach Installation/Konto/Partie getrennt speichern, bei Speicherfehlern im RAM weiterarbeiten. Kein Serverbefehl, keine neue Anfrage, keine Zustands-/Regel-/Schemaänderung. Quelle tools/advisor-ui-source.js, Synchronisation tools/sync-advisor-ui.cjs, danach tools/sync-status-ui.cjs. 243 neue Prüfungen samt vollständiger Forschungsfolge bestanden.

Zurückgestellt auf ausdrücklichen Benutzerwunsch: Vollformatige illustrierte Stadtansicht aus «Gebaute Gebäude». Dafür wurde noch keine neue Funktion eingebaut.

## 0.27.0-spielhilfe · 2026-12-17

Spielhilfe als breites Overlay mit sieben Themenreitern. Alle 130 Entdeckungen in kompakten Knoten, nach Voraussetzungstiefe und Forschungszweig angeordnet; gerichtete SVG-Verbindungen zeigen sämtliche Abhängigkeiten. Anklicken markiert direkte Vorgänger/Nachfolger und öffnet Detailbereich mit Kosten, Status, Fortschritt, Forschungsbeschreibung und verlinkten Freischaltungen. Suchbare Objektverzeichnisse aus aktiven Regeln einschliesslich zusätzlicher Förderanlagen und Feldsteg. Nutzen/Fähigkeiten nach Regeloperation mit Zahlen aus Regeln, Ressourcenbedarf, Energie, Transport, Sonderfähigkeiten und Ablösungslinks. Zehn Rohstoffe mit Förderanlagen und Verbrauchern. Spielablauf und Siegtexte erhalten. Neue editierbare Quellen tools/help-ui-source.js und tools/help-basics-source.js, Synchronisation mit tools/sync-help-ui.cjs. Regeln 13/Schema 1 unverändert. Visuelle und Zielhostingprüfung durch Betreiber.

## 0.26.0-einheitenauswahl · 2026-12-17

Linke Auswahlleiste zeigt bei mehreren eigenen Einheiten am selben Feld sowie in Ortschaften ein kompaktes Raster anklickbarer Miniaturen. Vorhandene Einheitenbilder, Nummer, Status und eindeutige Auswahlmarkierung (Rand, Häkchen, aria-pressed). Passagiere und pausierte/arbeitende Einheiten bleiben auswählbar. Ortsknopf wechselt zur Stadtstatusanzeige. Reine Clientauswahl ohne Anfrage oder Bewegung; manuelle Auswahl erhöht vorhandenen Eingabezähler gegen automatische Übernahme nach KI. Alte Miniaturen werden bei Partiewechsel oder weggegangener Einheit ignoriert. Bildfallback und Wiederverwendung unveränderter Miniatur-DOMs. 24 neue UI-Prüfungen und bestehende Status-/Orts-/Vorplanungs-/Auflösungsprüfungen bestanden. Keine Server-/Regel-/Schemaänderung; visuelle Prüfung manuell.

## 0.25.2-baugruppen · 2026-12-17

Bauliste zeigt nur die Hauptgruppen «Einheiten» und «Bauwerke». Kategorien weiterhin als Filter und Sortierreihenfolge, innerhalb jeder Kategorie alphabetisch. Keine zusätzlichen Zwischenüberschriften. Zeilen/Spalten, Suche, Bauaktionen und gemerkte Filter unverändert. Reine UI-Änderung, keine Migration. Status-/Bautests um Hauptgruppen, Kategorienreihenfolge und gefilterte Gruppenbezeichnung ergänzt; visuelle Prüfung manuell.

## 0.25.1-stegbewegung · 2026-12-17

Ein- und Ausschiffen über Feld- und Ortsstege kosten jeweils genau einen Bewegungspunkt (intern sechs Teilpunkte) der transportierten Einheit. Restbewegung bleibt erhalten, auch an Bord und nach Schiffsfahrt/Speichern. Schiffsbewegung selbst unverändert. Wechsel ohne Steg verbraucht weiterhin die gesamte Restbewegung; mindestens ein Punkt erforderlich. Aktionsschaltflächen zeigen «1 B» oder «Restbewegung». 18 neue Bewegungsprüfungen, 15 Küsten-UI-Prüfungen und 14 HTTP-Prüfungen samt Wiederherstellung und idempotenten Anfragen bestanden. Regeln 13/Schema 1 unverändert, keine weitere Migration. Visuelle Prüfung manuell.

## 0.25.0-kuestenstege · 2026-12-17

Feldsteg V3-I1 als zusätzliche Infrastrukturvariante ab Ruderbooten. Jede freie zivile/militärische Einheit einschliesslich Schiffen, Zügen und Flugzeugen kann auf dem eigenen oder einem benachbarten sichtbaren Küstenfeld einen Stegauftrag beginnen. Keine Ortschaft, Rohstoffquelle oder Produktionskosten nötig; zwei Arbeitspunkte, nach einer Arbeitsrunde fertig. Gebaute Stege sind allgemeine Anlegepunkte auch an fremder Küste, ohne Besitzwechsel. Wasserfelder selbst und Binnenland sind keine Bauplätze. Diagonale Küsten und Kartennaht berücksichtigt. Ruderboote/Küstensegler akzeptieren nun Feldstege; vorhandene Ortsstege weiterhin gültig. Ausschiffen unverändert ohne Steg.

Originale Forschungsdateien bleiben erhalten; zusätzliche Variante erscheint automatisch in der datenbasierten Hilfe. Vorhandenes Stegmotiv als gemeinsam genutztes Feldmotiv im Asset-Manifest 18 verknüpft und auf Karte gezeichnet. Regelversion 13, Kernschema 1/Registrierungserweiterung 1, keine DB-Migration. Alte Regelstände 1–12 bleiben lesbar; normaler Befehl ergänzt auf 13. Für Rückkehr zu älterem Code eigene Sicherung vor dem Update behalten. 66 neue Regel-, 12 UI- und 11 HTTP-Prüfungen erfolgreich, weitere Epochen-/Simulations-/Hintergrundprüfungen bestanden. Visuelle/Zielhostingprüfung manuell.

Während Regression aufgedeckten alten Kampf-Randfall korrigiert: nach verlorener Einheit oder entferntem Gegner nicht mehr über einen veralteten Arrayindex Arbeitslisten zurücksetzen. Bereinigung anhand stabiler Einheiten-ID, damit keine leere Einheit entsteht und keine andere Einheit verändert wird. Beide Kampfausgänge gezielt geprüft.

## 0.24.0-einheiten · 2026-12-17

Eigene Einheiten über «Einheit auflösen» links oder im Aktionsdialog nach benannter Bestätigung dauerhaft entfernen. Eigener Serverbefehl disband mit ausdrücklichem confirmed=true, Besitz-/Phasen-/Versionsprüfung und normalen atomaren Quittungen. Keine Erstattung, keine Versicherungsentschädigung, keine Änderung bestehender Feldanlagen. Aufträge verschwinden mit der Einheit. Gruppen werden bereinigt und offene Botschaftsangebote zurückgezogen. Beladene Schiffe/Züge erst entladen; Passagiere separat auflösbar. Laufende Fährüberfahrt geschützt. Kein Bewegungsrest erforderlich. Automatische Aktivierung folgt dem bestätigten Serverstand.

Während KI ausdrücklich bestätigte Auflösung über vorhandene Vorplanung vormerken; Ausführung nach Rundenabschluss mit erneuter Serverprüfung. 23 Regel-, 14 neue UI- und 11 HTTP-Prüfungen bestanden, weitere Simulation/Status/Vorplanung-Regressionsprüfungen erfolgreich. Nur eigene temporäre HTTP-Testkonten/Tabellen verwendet und bereinigt. Schema 1, Regeln 12 unverändert; keine neuen gespeicherten Felder oder Migration. Visuelle/Zielhostingprüfung manuell.

## 0.23.2-wiederaufnahme · 2026-12-17

Zuletzt erfolgreich geöffnete Partie pro Konto und Installationspfad im lokalen Browserspeicher merken. Beim ersten Laden der aktiven Partienliste nach Seitenstart nur eine darin enthaltene eigene aktive Partie automatisch öffnen. Archivierte/fehlende IDs aus der Merkliste entfernen, keine fremde ID auf Verdacht abrufen. Manuelle Auswahl und neue Partie haben Vorrang, normale Listenaktualisierung lädt nicht erneut. Gesperrter Speicher verhindert manuelles Spielen nicht. Grafiktest bleibt ausgeschlossen. UI-Skript vor Grafikinitialisierung laden, damit die automatische Wiederaufnahme erst mit vollständiger Oberfläche beginnt. Bestehende Forschungs-/Siegentscheidungen und KI-Wiederaufnahme verwenden den normalen Ladeweg. Keine DB- oder Regeländerung.

## 0.23.1-bauliste · 2026-12-17

Bauauswahl im Ortsdashboard auf eine Zeile je Eintrag verdichtet: Name, Produktionskosten, A, V, B und Bauaktion. Gebäude erhalten Striche statt Kampfwerten. Zusätzliche Bevölkerungs-/Energieanforderungen inline am Namen; lange Namen mit vollständigem Tooltip. Spalten mit ausgeschriebenen zugänglichen Bezeichnungen. Auf schmalen Bildschirmen horizontal scrollbar, Zeilen bleiben einzeilig. Suche und Kategorien unverändert. Reine UI-Änderung, keine Migration.

## 0.23.0-ortsdashboard · 2026-12-17

Ortsansicht vollständig als breites Dashboard neu aufgebaut: Kennzahlenleiste für Vorrat, Nahrungsbilanz, Produktion, Geld, Wissen und Zufriedenheit. Links Gebäudeinventar mit kleinen tatsächlichen Gebäudegrafiken, Epochen-Ortskern, Versorgung/Rohstoffzugänge und Bevölkerung. Rechts eigene Bereiche für laufende und nächste Aufträge, Fortschritt/Restdauer, kategorisierte Bauauswahl mit Textsuche. Felder und Chronik aufklappbar. Geld/Wissen sind vorhandene Serverwerte der letzten Abrechnung, Nahrung/Produktion lokale Werte; fehlende Werte als «—». Keine zusätzliche Simulation oder API-Anfrage.

Breites Overlay bis 1440 px mit Anpassung an kleine Bildschirme. Suche, Kategorie, Fokus, Detailzustände und Listen-Scrollpositionen bleiben bei bestätigten Standänderungen erhalten. Bisherige Bauaktionen, Meldungstour, Raumstationsfortschritt und weitere Einstellungen erhalten. Fremde Orte bekommen kein Verwaltungsdashboard. 461 UI-Prüfungen bestanden; visuelle/Zielhosting-Abnahme manuell. Keine PHP-Regel-, Schema- oder Datenbankänderung.

## 0.22.0-passworthilfe · 2026-12-17

«Passwort vergessen» auf der Anmeldung ergänzt: bestätigte E-Mail-Adresse eingeben, neutrale Antwort, Epochalon-Mail mit einmaligem 15-Minuten-Link. Token nur gehasht im bestehenden attempts-Speicher, kein Schemawechsel. Neue Anforderung ersetzt vorherigen E-Mail-Link; maximal fünf Anfragen je IP und drei Mails je Konto/Stunde. Passwortsetzen mit CSRF, gemeinsamen Kontosperren, password_hash und Widerruf aller Sitzungen/weiteren Reset-Codes. Anfrage allein verändert weder Passwort noch Sitzungen. Unbekannte, unbestätigte und gesperrte Adressen erhalten keinen Link.

Profil-Passwortwechsel, Kontosperrung, Rechte-/Sitzungsänderung und FTP-Administratorwiederherstellung widerrufen ebenfalls offene Reset-Codes. Bisheriger Administratorcode mit Identitätsprüfung bleibt für ältere Konten ohne bestätigte Adresse verfügbar. Linkcode im Fragment, keine automatische Ausführung; Formular behält Code bei Eingabefehlern. Bestehende SMTP-Konfiguration und public_url werden verwendet. Echte Zustellung und visuelle Prüfung weiterhin beim Betreiber.

## 0.21.0-registrierung · 2026-12-17

Öffentliche Registrierung mit E-Mail, Spielernamen und Passwort. Bestätigung innerhalb einer Stunde, einmaliger Token nur als Hash gespeichert. Noch kein users-Datensatz und kein Login vor Bestätigung. Anmeldung reserviert Namen/Adresse bis Ablauf; abgelaufene vorläufige Daten werden bei folgenden Anmelde-/Registrierungs-/Bestätigungsseitenaufrufen gelöscht. Versandfehler entfernen die vorläufige Anmeldung. Begrenzung je IP, CSRF und neutrale Antworten bei vergebenen Daten. Linkcode im Fragment, Bestätigung ausschliesslich per ausdrücklichem POST. Bestehende Konten bleiben unverändert.

Browser-Wartung ergänzt Registrierungserweiterung 1 idempotent; neue Installationen legen sie vor Abschluss an. Kernschema 1 und Spielregeln 12 unverändert. Sicherungsformat 2 nimmt bestätigte E-Mail-Zuordnungen auf, verwirft offene Registrierungen und liest bisheriges Format 1 weiter. Alle Bestätigungs-/Systemmails als gemeinsame HTML-Vorlage mit eingebettetem Logo, Epochalon-Farben und Textalternative. SMTP- und öffentliche Spieladresse siehe MAIL_SETUP.md. Echte Zustellung und visuelle Darstellung beim Betreiber manuell prüfen.

## 0.20.1-systemmails · 2026-12-17

HTTP-500 beim Öffnen von Verwaltung → System-Mails behoben: recovery.php lädt über accounts.php bereits den Maildienst; dessen erneutes require in mail-test.php verursachte doppelte Funktionsdefinitionen. Abhängigkeiten nun mit require_once. SMTP-Konfiguration unverändert, keine Migration. Regression der realen Einstiegsdatei sowie bestehende SMTP-Sicherheitsprüfungen bestanden; kein echter Mailversand und keine Zielhosting-Prüfung.

## 0.20.0-vorausplanung · 2026-12-16

Während der KI-Phase können eigene Einheiten ausgewählt und Befehle lokal für die nächste Runde vorgemerkt werden. Keyboard und Mausziele berücksichtigen die bereits geplante Position sowie die Zylindernaht. Eigene Befehlsliste links mit Ziel, Entfernen, Verwerfen und Anhalten/Fortsetzen. Tatsächliche Einheitenpositionen und Spielwerte bleiben bis zur Serverbestätigung unverändert. Maximal 32 Vormerkungen pro Partie/Runde; reine Browserplanung, beim Neuladen verloren und entsprechend gekennzeichnet.

Nach KI-Abschluss Ausführung nacheinander über normale Serverbefehle mit aktuellem Versionsstand. Pflichtforschung/Siegentscheidung, offene Dialoge, Stadtmeldungen, neue Berichte, Gefahr, geänderte/verlorene Einheiten oder nicht bestätigte Aktionen halten an. Nach Prüfung ausdrücklich fortsetzen. Entfernte Ziele verlangen weiterhin eine aktuelle Wegvorschau und Bestätigung. Bei bestätigtem Kampf ohne Erreichen des geplanten Zielfelds keine Folgeaktionen blind ausführen. Vorplanung kann nach laufendem Befehl angehalten werden; weitere Runden übergehen offene Vormerkungen nicht.

Hintergrundverarbeitung bereitet SQL-Anweisungen pro Anfrage nur einmal vor und lädt nach dem ersten Teilschritt nur noch Sperr-/Versions-/Hashdaten. Innerhalb derselben Anfrage bereits gespeichertes JSON wird erst nach erneuter Besitz-, Versions- und Inhaltsprüfung verwendet. Bei abweichendem Hash wird unter derselben Sperre vollständig neu geladen. Prüfpunkte, Transaktionen, Quittungen und Regeln unverändert. Regeln 12/Schema 1, keine Migration. Aktuelle HTTP-Messungen und Grenzen siehe TESTBERICHT.md.

## 0.19.0-dialoge · 2026-12-16

Gemeinsame Rückmeldungen für Dialogbefehle: Gründung, bestätigte Wege/Gruppenwege, Aufklärung/Beobachtung, Arbeitslisten, Konferenzvorschläge, Schwerpunktwahl, freiwillige Fortsetzung und Siegarchivierung schliessen sofort mit ausstehendem Speicherstatus. Formular-DOM samt Eingaben und Listenern wird bis zur Antwort gehalten. Fehler stellen den passenden Dialog wieder her; geöffnete andere Dialoge behalten Vorrang, zurückgestellte Formulare folgen danach. Partiewechsel übernimmt keine alten Fehlerdialoge. Geänderte Zustandsversion verlangt bei Vorschauen erneute Prüfung.

Haushalt, Stadtproduktion und weitere Verwaltungsaktionen bleiben offen. Speicherhinweis unmittelbar im Kopf und im betroffenen Bereich, Sperre der betroffenen Knöpfe/Felder bis zur Antwort, danach Erfolg oder Servermeldung. Vorherige Sperrzustände bleiben erhalten. Neue-Partie-Dialog schliesst bei Bestätigung sofort und stellt bei Fehler Schwierigkeit wieder bereit. Testverwaltung zeigt ausstehende Eingriffe direkt und erhält bei Ablehnung Formularwerte. Forschungswahl behält ihre spezielle sichere Sofortreaktion. Keine serverseitige Regel-/API-/Schemaänderung, keine Migration. Regeln 12/Schema 1.

## 0.18.1-forschungswahl · 2026-12-16

Das Forschungsmodal schliesst vor dem Warten auf die Serverantwort. Lokaler, an die Partie gebundener Speicherstatus zeigt gewählten Namen im Kopf und in der Statusleiste; der verbindliche Forschungszustand bleibt bis zur Antwort unverändert. Ausstehende Wahl öffnet sich beim Neuzeichnen nicht erneut, blockiert Doppelwahl/Rundenstart und hält nachfolgende Baumeldungen zurück. Ablehnung/Netzfehler räumen den Status auf und zeigen die weiterhin nötige Forschungswahl mit Meldung erneut; zwischenzeitliche Detaildialoge bleiben erhalten. Keine Änderung an Regeln, Speicherung oder API.

## 0.18.0-hintergrund · 2026-12-16

Nicht blockierende KI-Rundenverarbeitung: Rundenstart liefert eine kompakte Quittung; der Browser startet einen deduplizierten Hintergrundauftrag und gibt die Bedienung frei. Karte, Zoom, Auswahl, Menüs und lesende Ortsansichten bleiben verfügbar. Neue Spielbefehle erst nach verbindlichem Abschluss, sodass die bisherigen Regeln und Reihenfolge erhalten bleiben. Kleine Statusanzeige im Kopf statt langer Warte-Meldung. Bei Benutzereingriffen während der Verarbeitung bleiben Kamera und Auswahl erhalten.

processTurn bündelt die bisherigen continueTurn-Schritte in einer HTTP-Anfrage. Jeder Teilschritt sperrt, berechnet und speichert weiterhin in eigener Transaktion samt idempotenter Quittung; erst der Abschluss erzeugt die vollständige Spieleransicht. Sitzungssperre wird vor der langen Verarbeitung freigegeben. Wiederholung verwendet dieselben abgeleiteten Befehls-IDs und setzt nach einem Prüfpunkt fort. Alte Clients und gespeicherte KI-Phasen bleiben kompatibel. Kein Cronjob/Daemon, keine neue Hosting-Voraussetzung. Regeln 12/Schema 1 unverändert. Browser muss Anfrage auslösen; bei Abbruch bleibt der letzte abgeschlossene Prüfpunkt erhalten.

## 0.17.2-ortsauftraege · 2026-12-16

Doppelklick auf eigene Orte öffnet direkt die Ortsansicht, auch mit stationierter Einheit. Einzelklick behält bisherige Auswahlpriorität. Zylinderkopien, Zoom und Kameraversatz werden berücksichtigt; Ziehen, abgebrochene Gesten, laufende Befehle, Computerphase, Siegpause und offene Dialoge verhindern unerwünschtes Öffnen. Der Produktionsbereich zeigt laufenden Bau/Ausbildung mit Bruchteilen, Kosten, Prozent, kontrastreichem Fortschrittsbalken und serverseitiger Restdauer. Bei Unterbruch steht der Grund statt einer überholten Dauer. Wartende Aufträge separat mit Kosten, örtliches Raumstationsprojekt mit aktueller Stufe und eigenem Balken. Aktualisierung nach bestätigten Zustandsänderungen erfolgt im bereits geöffneten Dialog. Regeln 12/Schema 1 unverändert.

## 0.17.1-einheitenaktionen · 2026-12-16

Aktionen der ausgewählten eigenen Einheit stehen direkt links unter ihren Statuswerten. Derselbe zentrale Aktionsrenderer versorgt weiterhin auch das bestehende Aktionsmenü; links werden nur die Schaltflächen übernommen. Listen werden beim Rendern aus dem aktuellen Serverstand neu aufgebaut, inklusive automatischem Einheitenwechsel, Warten und Pause. Keine Aktionen bei Computerphase, Siegpause, Ortsauswahl oder fehlender eigener Einheit. Veraltete Schaltflächen und Eingaben während laufender Befehle werden abgefangen. Allgemeine Einstellungen und weiterführende Eingaben bleiben in Dialogen. Regeln 12/Schema 1 unverändert; keine Migration.

## 0.16.2-versionsverlauf · 2026-12-16

Öffentlicher Versionsverlauf unter spiel/versionen.php, verlinkt auf der eigenständigen Startseite, im Spielmenü unter Konto und auf den Formularseiten. 32 Entwicklungsstände vom Prototyp bis heute mit Datum, Titel, verständlichen Änderungen und Sprungmarken. Markdown-Download aus derselben Quelle; vor Installation und ohne Anmeldung/Datenbank lesbar.

Zentrale Daten: spiel/private/versions.json. Paketversion und Markdown-Datei VERSIONSVERLAUF.md werden beim Paketbau daraus abgeleitet. Neue Einträge ganz oben ergänzen; Pflegeanweisung in AGENTS.md und KURZANLEITUNG.md. Datenprüfung verhindert doppelte/ungültige Versionen, falsche Reihenfolge, ungültige Daten und leere Inhalte. Darstellung kodiert Texte sicher; die Seite braucht keine Skripte oder Sitzung.

140 Inhalts-/Darstellungsprüfungen, 158 Status-/Overlayprüfungen sowie 15 HTTP-Prüfungen aus sauber entpacktem ZIP bestanden. Nachweise versionsverlauf-http.json und versionsverlauf-paket.json unter nachweise/. Kein neuer Etappe-C-Gesamtlauf; visuelle und Zielhosting-Abnahme bleiben manuell. Regeln 12, Schema 1 unverändert, keine Migration.

## Aktuell: 0.16.1-naturkuesten · 2026-12-16

Natürlichere Küsten: drei Varianten mit kleinen unregelmässigen Einbuchtungen, erhaltenen abgerundeten Ecken und sparsamen Felsgruppen. Felsen bestehen aus passenden Land-/Wasserhälften und ragen tatsächlich in das angrenzende Wasserfeld. Grössere freie Abschnitte wechseln mit einzelnen Steinen und kleinen Gruppen. Auswahl über Feldkoordinaten, ohne Änderung des Spielzufalls; stabil nach Laden, bei Kamerakopien und über die Zylindernaht.

Wüstenartefakt behoben: Sandübergänge wurden bislang auch auf benachbarte Wasserfelder gelegt und erzeugten einen abgesetzten Sandstreifen im Meer. Sand-/Schneeränder werden jetzt ausschliesslich auf trockenem, bekanntem Land gezeichnet. Die Sandtextur selbst bleibt erhalten. Bestehende Partien erhalten die Darstellung nach Neuladen, keine Migration oder neue Partie nötig.

108 Küsten-/Felsmotive, davon 76 zusätzliche Motive in einem neuen 1188 × 1188-Atlas. 1209 Manifestmotive insgesamt. Automatische Geometrie-/Pixel-/Atlasprüfungen, 2659 Naturküsten-/Wüsten-/Nahtprüfungen sowie bestehende Oberflächen-/Kamera-/Anschlusstests bestanden. Zusammengesetzte Vorschau lokal geprüft: nachweise/naturkuesten-vorschau.png. Neues ZIP/Upload separat geprüft (nachweise/naturkuesten-paket.json). Keine visuelle Browser- oder Zielhosting-Abnahme.

## Aktuell: 0.16.0-testwerkzeuge · 2026-12-16

Administrative Cheat-Engine über «Testwerkzeuge» im Kopfbereich als Overlay. Neue reproduzierbare Testpartien mit Seed, Schwierigkeit, einer von drei Weltgrössen und acht Epochen; unveränderte Testkopien eigener regulärer Partien. Alle Testpartien bleiben dauerhaft gekennzeichnet. Direkte Eingriffe in reguläre oder fremde Partien sind gesperrt.

Forschung mit transitiven Voraussetzungen, Epochenvorbereitung für eigenes Reich oder alle Gegner, Geld/Wissen/Kultur, Bevölkerung/Nahrung, Gebäude hinzufügen/entfernen, Bau kurz vor Abschluss, Einheiten für eigene oder KI-Zivilisationen, Versetzen/Heilen/Auffrischen, Gelände/Vorkommen/Infrastruktur/Schäden, Dauersicht und KI-Pause. Zwei serverseitige Prüfpunkte je Testpartie, Wiederherstellung mit neuer Zustandsversion und erhaltenem Zufallszustand. Rundenläufe von 1–50 Runden über normale gespeicherte KI-Teilschritte; manuelles Anhalten, optionale erste verfügbare Forschung und Halt bei Meldungen, immer Halt bei Siegentscheidungen.

Eigene transaktionale Test-API mit Rolle, Kontostatus, Eigentum, CSRF, Versionsvergleich, idempotenter Erstellung/Eingriffen und Audit. Prüfpunkte erscheinen im Browser nur als Metadaten; vollständiger Zustand bleibt auf dem Server und in authentifizierten Sicherungen. Regeln 12/Schema 1 unverändert; keine Migration. Sicherungsimport begrenzt SQL-Batches zusätzlich nach Datenumfang und Datenbank-Paketlimit.

1850 Cheat-/Epochen-/Prüfpunkt-, 16 neue Oberflächen- und 26 HTTP-Prüfungen des entpackten ZIPs bestanden. Testdaten bereinigt. Laufzeitstand des finalen ZIPs identisch zum HTTP-Test (nachweise/testwerkzeuge-http.json und testwerkzeuge-paket.json). Visuelle und Zielhosting-Abnahme bleiben manuell.

## Aktuell: 0.15.0-zylinderwelt · 2026-12-16

HTTP-Abschluss: 241 Prüfschritte auf demselben tatsächlich entpackten ZIP-Laufzeitstand bestanden (nachweise/zylinder-http-gesamt.json). Der Gesamtlauf bestand 226 Schritte einschliesslich vollständiger Wiederherstellung in derselben Installation und endete beim Import in die separate Installation am 30-Sekunden-Timeout des Testclients. Dieser letzte Fall wurde gezielt mit 120 Sekunden Client-Timeout abgeschlossen: 15 weitere Prüfungen, Sicherung über 40 MiB mit acht grossen Welten, exakte Datenübernahme, API-Spielbarkeit und Randposition. Importdauer 35.58 Sekunden. Kein abschliessender Gesamtlauf am Stück behauptet. Alle eigenen Testtabellen und Geheimnisse bereinigt. Endgültiges ZIP/Upload gegen denselben Laufzeit-Manifesthash geprüft (nachweise/zylinder-paket.json). Visuelle und Zielhosting-Abnahme bleiben beim Betreiber.

Das Gesamtsicherungslimit wurde für grössere Welten von 20 auf 64 MiB erweitert; das bestehende JSON-Format bleibt kompatibel. Ein Importtest mit sechs grossen Welten (32 675 370 Bytes) besteht einschliesslich strikter Obergrenze. Hosting-Upload- und PHP-Speicherlimits bleiben zu prüfen.

Neue Partien starten mit 160 × 100 Feldern (16 000 statt bisher 640, 25-fache Fläche) und horizontal geschlossener Welt. West- und Ostrand sind benachbart, Pole bleiben begrenzt. Der Generator verteilt grössere und zahlreichere Landmassen sowie Flüsse über die volle Breite, ohne künstlichen Rand-Ozean. Startabstand in grossen Welten mindestens 20 Felder einschliesslich des Nahtübergangs.

Gemeinsame Koordinaten-/Distanzregeln für Bewegung, schnellste Wege, Diagonalsperren, Sicht, Stadtgründung/Bewirtschaftung, Versorgung/Verkehr/Strom/Daten, Schiffe/Passagiere/Fähren, Gruppen, Diplomatie, Aufklärung, Kampf und KI. Die Kartenkamera zeichnet nur sichtbare Blöcke und setzt Landschaft/Orte/Einheiten links und rechts fort; Auswahl und Mausbewegung beziehen sich auf dieselbe verbindliche Einheit. Routen und Animationen nutzen den kurzen Nahtübergang.

Regeln 12, Schema 1: bestehende Partien werden beim Laden/Befehl ergänzt, behalten aber ihre bisherigen Ausmasse und Begrenzung. Kein erneutes Setup und keine Schema-Migration. Neue Grösse/Topologie gilt für neue Partien. 36 Welt-/Zylindertests, 33 Kamera-/Anschluss-/Renderprüfungen und 39 grosse Runden-/Ladeprüfungen bestanden. Weitere Prüfungen und Paketnachweise siehe TESTBERICHT.md. Visuelle und Zielhosting-Abnahme bleiben manuell.

## Aktuell: 0.14.2-kuesten · 2026-12-16

Küstenvorsprünge besitzen tangential abgerundete Ecken statt rechtwinklig zusammentreffender Randstreifen. Diagonale Buchten passen zur gleichen Uferbreite. Weiche Alpharänder und vorhandene gemalte Wasser-/Sandtexturen; 32 Quellmotive und deren gepackte Atlasbereiche einschliesslich Randwiederholung erneuert. Küstenecken bleiben auch in der Kartenübersicht sichtbar; Referenzszene nutzt dieselben Motive. Spielregeln 11 und Schema 1 unverändert, keine Migration.

558149 Geometrie-/Pixel-/Atlasprüfungen, 5421 Anschluss-/Topologie-/Ladeprüfungen, 158 Status-/Overlay-, zehn Stadtbeschriftungs- und 15 Grafikdiagnoseprüfungen bestanden. Zusammengesetzte Kontaktansicht nachweise/kuesten-gerundet.png lokal geprüft; keine Browser- oder Zielhosting-Abnahme. Aktuelles ZIP/Upload separat geprüft (nachweise/kuesten-paket.json). Kein neuer vollständiger HTTP-Lauf bei dieser reinen Darstellungsänderung.

## Aktuell: 0.14.1-stadtnamen · 2026-12-16

224 HTTP-Prüfungen der isolierten Testinstallation bestanden (PHP 8.2.12 unter Windows/XAMPP): neue Namensvorschläge, Ablehnung ungültiger Namen, benannte Gründung mit identischer Wiederholungsquittung sowie vollständige bisherige Setup-, Update-, Runden-, Kontenschutz- und Wiederherstellungsregression. Eigene Testtabellen und Geheimnisse bereinigt. Nachweis: nachweise/stadtnamen-http.json. Der HTTP-Lauf verwendete eine Kopie der Spieldateien, kein fertiges ZIP; die separate Paketprüfung weist dessen Vollständigkeit und Bytegleichheit nach.

Bei der Stadtgründung öffnet sich ein Namensdialog mit einem Kunstnamen aus zufälligen Silben. Der Vorschlag lässt sich neu erzeugen oder frei überschreiben. Erst die Bestätigung gründet die Siedlung; Abbrechen erzeugt keinen Befehl. Der Name wird serverseitig geprüft und im vorhandenen Spielstand gespeichert. Kein erneutes Setup und keine Datenmigration (Regeln 11, Schema 1).

129 Ortsnamen-, 158 Status-/Overlay-, 115 Tastatur-, 17 Befehlsabschluss-, 193 Produktionskategorien- und 35 Aktivierungsprüfungen bestanden. Die neue Namens-API und Gründung mit eigenem Namen wurden zusätzlich über eine isolierte HTTP-Testinstallation geprüft. Visuelle Prüfungen und Zielhosting-Abnahme erfolgen weiterhin manuell.

## Aktuell: 0.14.0-stadtproduktion · 2026-12-16

Die Bauauswahl ist direkt in der illustrierten Stadtansicht integriert. Einheitengruppen: Siedler, Arbeit/Erschliessung, Erkundung/Wissenschaft, Handel/Diplomatie, Gesundheit/Hilfe, Landstreitkräfte, Schiffe, Bahn und Luftaufklärung. Gebäude sind nach Nahrung, Industrie, Stadtversorgung, Verkehr/Logistik, Forschung, Handel/Gesellschaft/Kultur, Verteidigung und Gesundheit/Umwelt gegliedert. Eine Kategorieauswahl filtert die gruppierten Karten; «Alle Kategorien» zeigt die verfügbaren Gruppen gemeinsam. Kosten, zusätzliche Siedlerbevölkerung und Einheitenwerte stehen bei den Optionen.

Aktueller Bau, Fortschritt, serverseitige Restdauer/Pausengrund und Warteschlange stehen im selben Modal. Bauen, Einreihen, Abbrechen und Entfernen aktualisieren die Ansicht direkt; Kategorie und Scrollposition bleiben erhalten. Nur vom Server freigegebene Ortsoptionen, keine Feldinfrastruktur. Volle Warteschlangen und aktive Raumstationsprojekte sperren neue normale Aufträge. Die alte flache Bauauswahl in der weiteren Stadtverwaltung entfällt. Die Fertigmeldung führt jetzt direkt zur integrierten Auswahl.

150 Status-/Overlayprüfungen und 193 Kategorienprüfungen gegen sämtliche aktiven Regeln bestanden; ausserdem zehn Stadtbeschriftungs-/Cache-, 17 Befehlsabschluss-, 115 Tastatur-, 17 Siegoberflächen- und 15 Grafikdiagnose-/Exportprüfungen sowie Asset-Pfade. JavaScript/PHP-Einstiege syntaxgeprüft. Neues ZIP/Upload mit aktualisiertem Manifest geprüft. Regeln 11 und Schema 1 unverändert, keine Backend- oder Datenmigration. Visuelle und Zielhosting-Abnahme bleibt beim Betreiber.

## Aktuell: 0.13.2-baumeldungen · 2026-12-16

Nach Abschluss eines eigenen städtischen Bauauftrags öffnet sich automatisch die illustrierte Stadtansicht mit konkreter Fertigmeldung. Dies gilt für Gebäude sowie zivile und militärische Einheiten. Grundlage sind die gespeicherten Chronikeinträge der zuletzt abgeschlossenen Runde; wiederholte Produktion desselben Objekts wird getrennt erkannt. Auf der Weltkarte erscheint die Meldung bei der Stadt, in der Übersicht ein Fertigzeichen. Die Kartenmeldung bleibt während der aktuellen Runde sichtbar.

Mehrere fertige Städte werden nacheinander geöffnet. Die Stadtverwaltung und nächste Bauwahl sind direkt aus der Meldung erreichbar. Offene Verwaltungs-/Detaildialoge behalten ihre Eingaben; weitere Meldungen folgen nach dem Schliessen. Forschung und Siegentscheidung haben Vorrang. Nach Abschluss der Meldungsfolge wird die Einheitensteuerung wieder aufgenommen. Bestätigte Meldungen werden pro Installationspfad in der Browsersitzung gemerkt; bei gesperrtem Speicher greift die Erkennung im Arbeitsspeicher. Neuzeichnen und Zoom öffnen keine bereits gezeigte Meldung erneut.

123 Status-/Overlay-, zehn Stadtbeschriftungs-/Meldungscache-, 17 Befehlsabschluss-, 115 Tastatur-, 17 Siegoberflächen- und 15 Grafikdiagnose-/Exportprüfungen sowie Asset-Pfade bestanden. Geändertes JavaScript/PHP syntaxgeprüft, ZIP und Upload mit Manifest neu erstellt und geprüft. Backend, Regeln 11 und Schema 1 unverändert; keine neue HTTP-Suite. Visuelle und Zielhosting-Abnahme bleibt beim Betreiber.

## Aktuell: 0.13.1-autorunden · 2026-12-16

Nach dem letzten bestätigten Einheitenbefehl einer aktiven Folge startet automatisch genau eine nächste Runde und aktiviert wieder freie Einheiten. Ohne aktive Einheiten beim Laden beziehungsweise am Rundenanfang bleibt der manuelle Rundenknopf nötig. Warten stellt weiterhin innerhalb derselben Runde zurück. Die automatische Fortsetzung hängt am erfolgreichen Befehlsabschluss, einschliesslich direkt bestätigter Wegaufträge; Neuzeichnen oder Laden startet keine Runde.

350 ms Verzögerung, frischer Partie-/Runden-/Versionsvergleich und Eingabezeitpunkt verhindern veraltete oder doppelte Starts. Pflichtentscheidungen, offene Dialoge, Ereignisse und nahe feindliche Kampfeinheiten halten an. Benutzer-, Menü-, Zoom-, Tab- und Fensterwechsel brechen geplante Starts ab. Alte Serverantworten und laufende KI-Teilschritte einer verlassenen Partie überschreiben keine neu geladene Partie. Nach automatischen Runden öffnen neue Ereignisse den Bericht.

96 Status-/Overlay-, 17 Befehlsabschluss-, 115 Tastatur-, 17 Siegoberflächen- und 15 Grafikdiagnose-/Exportprüfungen sowie Asset-Pfade bestanden. Geändertes JavaScript/PHP syntaxgeprüft. Regeln 11 und Schema 1 unverändert; keine Backend-Regeländerung und keine Migration. ZIP/Upload samt Integritätsmanifest neu erstellt und geprüft. Die 224 HTTP-Prüfungen des vorherigen Stands wurden für diese Änderung der Browsersteuerung nicht wiederholt. Visuelle und Zielhosting-Abnahme wie bisher beim Betreiber.

## Aktuell: 0.13.0-einheitenfolge · 2026-12-16

Eigene frei bewegliche Einheiten werden automatisch nacheinander ausgewählt und auf der Karte zentriert. Nutzbare Restbewegung hält die aktuelle Einheit aktiv; verbrauchte beziehungsweise nicht mehr nutzbare Bewegung führt zur nächsten. Warten mit X/Num 5 erhält Bewegung und stellt hinten an. Wartende Einheiten kommen vor Rundenende zurück; die letzte sofort wieder. Escape auf der Karte oder die entsprechende Schaltfläche pausiert bis zur nächsten Runde. In Dialogen schliesst Escape weiterhin nur den Dialog. Rundenversuche führen zuerst zu noch offenen Einheiten. Pflichtentscheidungen haben Vorrang. Es gibt weiterhin keinen automatischen Rundenwechsel.

Warteposition und Rundenpause werden serverseitig pro Einheit gespeichert. Laufende Arbeits-, Weg-, Beobachtungs- und Listenaufträge, Fähren, Passagiere und gebundene Gruppenmitglieder werden von der automatischen Einzelauswahl ausgenommen. Manuelle Auswahl bleibt möglich und wird beim Verschieben/Zoomen nicht überschrieben. Regelversion 11, Schema 1; alte Zustände/Sicherungen bleiben lesbar, Restbewegung wird bei Ergänzung nicht verändert.

35 Aktivierungs-, 70 Status-/Overlay-, 115 Tastatur-, 70 Sieg- und 89 Zukunftsprüfungen bestanden, ebenso alle bisherigen Grund-/Simulations-/Epochen-/Strategietests. 224 HTTP-Prüfungen aus dem entpackten neuen ZIP bestanden: Warten/Pause mit Restbewegung, identische Wiederholungsquittungen, Versions- und Eigentumsschutz, Rundenwechsel, Sicherung und Wiederherstellung der Wartefolge/Pause in derselben und einer unabhängigen zweiten Installation. Eigene Testdaten bereinigt. Keine regulären Konten oder Partien verändert. Abschliessender Paket-Audit bindet den endgültigen Spielcode an diesen Nachweis. Visuelle und Zielhosting-Abnahme weiterhin beim Betreiber.

## Aktuell: 0.12.2-pflichtwahl · 2026-12-16

Pflichtentscheidungen öffnen ihren Dialog automatisch: fehlendes Forschungsziel beim Start/Laden und nach einem Forschungsabschluss, sowie die bestehende Entscheidung nach einem Sieg. Die Siegentscheidung hat Vorrang. Noch offene Detail-/Planungsdialoge behalten ihre Eingaben; Forschung folgt beim Schliessen. Geschlossene Pflichtdialoge kehren beim nächsten Rundenversuch zurück, ohne vorher einen abweisbaren Serverbefehl zu senden. Unveränderte Pflichten öffnen sich beim Karten-Neuzeichnen nicht erneut. Eine gültige Forschungswahl schliesst den Dialog, eine abgewiesene bleibt zur Korrektur offen. Während gespeicherter KI-Teilschritte wird die Forschungswahl zurückgestellt. Nach vollständiger Forschung entfällt sie.

55 Status-/Overlay-, 98 Tastatur-, 17 Siegoberflächen- und 15 Grafikdiagnose-/Exportprüfungen bestanden; JavaScript und die geänderten PHP-Einstiege syntaxgeprüft, Asset-Pfade geprüft. ZIP und Upload mit aktualisiertem Manifest neu erstellt und geprüft. Regeln 10 und Schema 1 unverändert. Die 207 HTTP-Prüfungen des vorigen Berichts gelten für 0.12.1; für diese Änderung der Dialogsteuerung wurde die vollständige HTTP-Suite nicht wiederholt. Visuelle Prüfung und Zielhosting verbleiben beim Betreiber.

## Aktuell: 0.12.1-siegwege · 2026-12-16

Weltherrschaft, Wissenschaftssieg und Diplomatiesieg sind in jeder Partie gleichzeitig aktiv und nicht mehr wählbar. Das Erreichen eines einzigen Siegwegs beim Rundenabschluss genügt; das erste Ergebnis bleibt verbindlich. Freiwilliges Weiterspielen oder Archivieren nach einem Sieg bleiben unverändert möglich. Neue-Partie-Dialog und Hilfe erklären diese feste Regel, die API ignoriert historische Auswahlparameter.

Regelversion 10, Datenbankschema weiterhin 1. Zustände und Sicherungen der Versionen 1–9 bleiben lesbar. Alte individuelle Auswahlen werden beim Laden für die Anzeige und beim nächsten gültigen Befehl im gespeicherten Zustand auf alle drei Siege umgestellt. Siegergebnis, bereits gewählte Fortsetzung, Projekte, Stimmen und Prüfpunkt bleiben erhalten; beim blossen Laden wird kein nachträglicher Sieger erfunden.

70 Siegprüfungen, 89 Zukunftsprüfungen, 38 Status-/Overlay-, 17 Siegoberflächen- und 98 Tastaturprüfungen bestanden. Grund-, Simulations-, Antike-, Mittelalter-, Neuzeit-, Industrie-, Informations- und Strategietests bestehen ebenfalls. 207 HTTP-Prüfungen aus dem tatsächlich entpackten neuen ZIP in isolierten Unterordnern bestanden, einschliesslich unveränderbarer Siegwege trotz historischer/manipulierter Startparameter, unabhängiger Wiederherstellung und Fortsetzung der Raumstation. Eigene Testtabellen und Testgeheimnisse bereinigt; reguläre Konten und Partien nicht verändert. Paket-Audit vergleicht den endgültigen Spielcode mit diesem HTTP-Nachweis. Visuelle Browser-/Zielhosting-Abnahme bleibt beim Betreiber.

## Aktuell: 0.12.0-dialoge · 2026-12-16

Die linke Leiste zeigt ausschliesslich Reichs- und Auswahldaten: Vermögen, Jahr seit Spielbeginn, Runde, Epoche, eigene Bevölkerung und Orte, Wissen/Kultur/Forschung sowie Einheit mit Position, Bewegung, Gesundheit, Erfahrung, Kampfwerten und Auftrag. Eigene Bevölkerung zählt abstrakte Bevölkerungseinheiten, keine hochgerechneten Einwohner. Mangels historischer Zeitachse bezeichnet das Jahr die gespeicherte Rundenzahl seit Spielbeginn; keine v. Chr./n. Chr.-Datierung.

Spielmenü in der Kopfzeile: gespeicherte und neue Partien, Forschung, Haushalt, Diplomatie/Konferenzen, Siegwege, Rundenbericht, Darstellung und Konto. Einheitenaktionen beziehungsweise Ortsverwaltung öffnen ein eigenes Overlay. Forschung und nächste Runde bleiben zusätzlich direkt in der Kopfzeile erreichbar. Bestehende Produktions-, Infrastruktur-, Transport-, Abstimmungs-, Handels- und Siegaktionen bleiben über die Dialoge nutzbar. Die illustrierte Ortsansicht kann über dem Verwaltungsdialog liegen; Escape kehrt eine Ebene zurück. Die administrative Grafikdiagnose behält ihren eigenen Messaufbau.

37 automatisierte Status-/Overlayprüfungen und 98 Tastaturprüfungen bestanden; ausserdem 15 Grafikdiagnose-/Export-, 17 Siegoberflächen-, Kamera-, Asset-Pfad- und Pixi-CSP-Prüfungen. JavaScript-/PHP-Syntax geprüft. ZIP und gleichwertiger Upload-Ordner samt Integritätsmanifest neu gebaut und geprüft. Spielregeln 9 und Schema 1 unverändert. Kein erneutes Setup und keine Datenmigration. Keine regulären Partien oder Konten geändert. Visuelle Prüfung, echte Browserbedienung und Zielhosting bleiben beim Betreiber.

## Aktuell: 0.11.1-tastatur · 2026-12-16

Alternative Steuerung ohne Zahlenblock: WASD oder Pfeiltasten für die Hauptrichtungen, Q/E für Nordwest/Nordost, Y oder Z für Südwest und C für Südost, X zum Warten. Bestehender Ziffernblock bleibt erhalten. Die Buchstaben richten sich nach der beschrifteten Taste und funktionieren mit QWERTZ und QWERTY. Keine gleichzeitig gedrückten Tasten nötig. Ein gemeinsamer Handler verhindert doppelte Wartebefehle. Dialoge, Formulare, editierbare Inhalte, fokussierte Links/Schaltflächen, Browserkürzel, Texteingabekomposition und Tastenwiederholungen sind geschützt. Hinweise in Karte, Spielhilfe und Betriebsanleitung aktualisiert; geänderte Skript-URLs gegen alte Browser-Caches. Spielregeln 9 und Schema 1 unverändert.

94 Tastaturprüfungen sowie 15 Grafikdiagnose-/Export-, 17 Siegoberflächen- und Asset-Pfadprüfungen bestanden; JavaScript- und PHP-Syntax geprüft. Neues ZIP und gleichwertiger Upload-Ordner mit aktualisiertem Integritätsmanifest. Der umfangreiche HTTP-Nachweis der Vorversion wird für dieses geänderte Paket nicht als neuer Testlauf ausgegeben. Visuelle und Zielhosting-Prüfungen bleiben beim Betreiber.

## Aktuell: 0.11.0-c-pruefung · 2026-12-15

Etappe C ist im automatisierten lokalen Auslieferungsteil geprüft. Das tatsächlich aus dem ZIP entpackte Upload-Paket wurde in einem neuen Unterordner installiert und mit 201 HTTP-Prüfungen getestet. Enthalten sind Setup-Unterbruch/Fortsetzung, Rollen und Sitzungswiderruf, Befehlswiederholung, Updatefehler und Sperren, atomarer Wiederherstellungsabbruch, unabhängiger Import sowie unveränderte fremde Testtabelle. Keine regulären Konten oder Partien verändert; eigene Testtabellen und Testgeheimnisse bereinigt.

Wartung besitzt nun ausdrückliche wiederholbare Ein-/Aus-Aktionen. Freigabe prüft Paket, Inhalte, Schema und Webschutz unter Datei- und Datenbanksperre. Bei unvollständigem Upload oder unbekanntem Schema bleibt Wartung aktiv. Die Spiel-API meldet währenddessen HTTP 503. Spielregeln unverändert 9, Datenbankschema 1; keine Neuinstallation oder neue Migration.

Neuer administrativer Grafik-/Leistungstest unter spiel/graphics.php, ohne gespeicherte Partie und ohne Spielbefehle. Karte und Referenzszene erlauben PNG-Aufnahmen bei 32/128/256 Pixeln je Feld. Die Referenzszene nutzt jetzt dieselben modularen Küsten-/Fluss-/Strassenmotive und Anschlussberechnung wie die Zufallswelt; auch das Segelboot trägt eine transparente Markierung.

ZIP/Upload bytegleich, 1133 Manifestmotive, 1159 vollständig dekodierte Grafikdateien und 125 feste Laufzeitreferenzen geprüft. 51 PHP-Dateien, 5421 Topologie-/Atlas-, 25 Referenz-, 15 Grafikdiagnose-/Export- und bisherige Sieg-/Spielprüfungen bestehen. Die 200 × 120-Testdaten wurden lokal mit 128M und 64 MiB PHP-Spitze einschliesslich JSON geprüft. Das ist keine Browser-FPS- oder Zielhostingmessung.

C ist noch nicht vollständig manuell abgenommen: normale Browserbedienung, endgültige Grafikbeurteilung, sechs Zoomaufnahmen, Framezeiten/Gesamtspeicher und Zielhosting bleiben beim Betreiber. Konkrete Schritte: C-ABNAHME.md. Keine Veröffentlichung. Folgende Entwicklungsstände sind Historie.

## Aktuell: 0.10.0-b-sieg · 2026-12-15

Weltherrschaft, Wissenschaftssieg mit Forschungsstation im All und Diplomatiesieg sind implementiert. Alle drei sind in neuen Partien standardmässig aktiv und einzeln abwählbar; ohne aktive Siegwege ist freies Spiel möglich. Das erste Ergebnis wird gespeichert. Danach wählen Menschen ausdrücklich zwischen freiwilligem Weiterspielen und Abschliessen/Archivieren. Auch ein KI-Sieg erlaubt diese Entscheidung.

Weltherrschaft: keine anderen Orte oder Siedler, einschliesslich transportierter Siedler. Wissenschaft: alle Entdeckungen und vier Produktionsstufen für die Raumstation (120/160/200/120). Ein eigener Ort mit versorgtem autonomem Labor investiert seine Produktion exklusiv. Diplomatie: G12/Konferenzzentrum, zehn Runden stabile Botschaften mit allen verbliebenen Zivilisationen und ausdrückliche Einstimmigkeit für eine dauerhafte Weltgemeinschaft. Vorübergehende Konferenzen gelten nicht als Sieg. Die angenommene Gemeinschaft schützt ihre Mitglieder auch beim Weiterspielen vor gegenseitigen Angriffen.

Regelversion 9, Schema 1. Alte Regelstände 1–8 werden ohne erfundenes Ergebnis ergänzt; neue Siegprüfung beim nächsten vollständigen Rundenabschluss. Forschungskatalog bleibt unverändert bei 130 Entdeckungen/163 Originalfreischaltungen plus sieben Fördervarianten. Das Raumstationsprojekt ist keine zusätzliche Entdeckung. 1133 Manifestmotive, davon zwei neue eigene SVG-Grafiken.

62 neue Siegprüfungen, 17 automatisierte Oberflächenprüfungen und 172 HTTP-Prüfungen bestanden. Seed 2027, Einsteiger, zwei KI-Gegner: 130 Entdeckungen bis Runde 248, Projektstart 253, bemannte Raumstation und Wissenschaftssieg Runde 266, freiwillige Fortsetzung bis Runde 268. Bisherige Inhalts-/Simulations-/Grafikprüfungen bleiben erfolgreich. Details: TESTBERICHT.md. Visuelle und Zielhosting-Abnahme bleiben beim Betreiber; keine Veröffentlichung, keine Änderung regulärer Konten oder Partien. Folgende Stände sind Historie.

## Aktuell: 0.9.0-b-netze · 2026-12-15

Alle Forschungsstufen bleiben vollständig aktiv: 130 Entdeckungen, 163 Originalfreischaltungen, sieben zusätzliche Fördervarianten, 60 Ablösungen und acht Epochen. Dieser Ausbau schliesst die bisher ausdrücklich offene grundlegende KI-Netzplanung: fehlende Rohstoffquellen erschliessen, eigene Orte über bekannte Korridore verbinden, Strom-/Datenleitungen und Bahnstrecken bauen, zusätzliche Arbeiter per Zug/Schiff verteilen und Händler zum Markt führen. Schutzverbände erreichen entfernte Schäden. Planung und Ausführung verwenden letzte bekannte Felddaten und normale Befehle; keine freien Anlagen oder Rohstoffe.

633 neue Grafiken: 624 modulare Anschluss-/Randmotive plus neun gemalte Landschaftsmotive. Karte zeigt reale Bahn-, Strom-, Daten-, Bewässerungs- und Kanalanschlüsse, diagonale Küstenecken sowie Sand-/Schneeränder. Hügel, Felsen, Berge und Vegetationsformen sind unterscheidbar. Drei Anschlussatlanten unter 2048 Pixeln besitzen Randwiederholung; unnötiges vorsorgliches Laden aller Katalogtexturen entfällt. Insgesamt 1131 Manifestmotive. Logo/Favicons und öffentliche Startseite mit Q1 2027 erhalten.

Regelversion 8, Datenbankschema weiterhin 1. Zustände und Backups der Regeln 1–7 bleiben importierbar und werden ohne erneute Bewegungsskalierung ergänzt. Transportziele werden gespeichert und validiert. Runden bleiben in fortsetzbare KI-Teilschritte aufgeteilt. Wegsuche verwendet eine deterministische Prioritätswarteschlange.

26 neue Strategieprüfungen und 4653 Anschluss-/Atlas-/Darstellungsprüfungen bestanden. Weitere Resultate und Langzeitläufe siehe TESTBERICHT.md. Frische Partie mit zwei KI-Gegnern: Forschungsende Runde 248, Weiterführung 253, versorgte Zukunftsanlagen. Keine regulären Partien oder Konten verändert, keine Veröffentlichung.

B/C bleiben bis zur vollständigen Abnahme offen. Visuelle Bedienung, sechs Zoomaufnahmen, Leistungsprofil der 200 × 120-Welt und Tests auf dem Zielhosting übernimmt der Betreiber. Weitere technische Verfeinerungen und Grenzen stehen im B-FAHRPLAN.md. Folgende Entwicklungsstände sind Historie.

## Aktuell: 0.8.0-b-zukunft · 2026-12-15

Stufen 15–16 aller acht Zweige sind umgesetzt. Nun sind alle 130 Entdeckungen, 163 Originalfreischaltungen und 60 Ablösungen enthalten; sieben zusätzliche Fördervarianten ergeben 170 nutzbare Definitionen. Alle acht Epochen sind erreichbar, die Forschungsgrenze entfällt. Nach Forschungsende kann weitergespielt werden. Regelversion 7; Datenbankschema bleibt 1.

Neu: Agrarroboter mit gespeicherten Arbeitslisten, automatisierte Landwirtschaft und Fabriken, begrenzte Stromspeicher, autarke Wohnhäuser, autonome/elektrische Frachtschiffe, erklärbare KI, autonomes Labor, befristete Ortsabstimmungen mit lesender Wirtschaftsprognose, wiederholte Drohnenaufklärung, Katastrophenschutz/Reparaturen und regenerative Medizin. Alle zehn Rohstoffarten haben Förderdefinitionen; bilateraler Handel vermittelt tatsächlich angeschlossene Quellen ohne rekursiven Weiterexport. KI-Runden werden in gespeicherten, wiederholbaren Teilschritten fortgesetzt.

Frische Partie, Seed 2027, Einsteiger und zwei KI-Gegner: achter Epochenstand in Runde 205, alle 130 Entdeckungen in Runde 248, weitergespielt bis Runde 253. Kohle und Eisen erschlossen; Kraftwerk, autonomes Labor und selbstwartende Fabrik gebaut und versorgt. 89 Zukunftsprüfungen und 138 HTTP-Prüfungen bestanden; bisherige Tests siehe TESTBERICHT.md. 498 Spielmotive, Logo und Favicons vorhanden.

B bleibt als Gesamtetappe offen: strategischer KI-Netzausbau/Transport, vollständige Anschluss-/Geländevarianten und umfassende Balance-/Systemabnahme benötigen weitere Arbeit. Visuelle Prüfung, Zoomaufnahmen, Leistungswerte und Zielhosting-Abnahme C übernimmt der Betreiber manuell. Keine Veröffentlichung oder Änderungen an regulären Konten und Partien. Öffentliche Startseite mit Q1 2027 und vorhandenes Logo erhalten. Nächste Arbeiten: B-FAHRPLAN.md. Nachfolgende Stände sind Historie.

## Aktuell: 0.7.0-b-information · 2026-12-15

Stufen 13–14 aller acht Zweige sind umgesetzt: 114/130 Entdeckungen, 144/163 Originalfreischaltungen und eine eigene Kohlevariante (145 nutzbare Definitionen). Sieben von acht Epochen sind erreichbar. B und die Auslieferungsabnahme C sind weiterhin unvollständig. Regelversion 6; Datenbankschema bleibt 1.

73 neue Informationszeitalter-Prüfungen sowie 71 Industrie-, 67 Neuzeit-, 69 Mittelalter-, 68 Antike-, 157 Simulations- und 21 Grundprüfungen bestanden. 44 PHP-Dateien, 472 Spielmotive, Logo-/Favicon-Exporte, Kamera, CSP und Asset-Pfade geprüft. 750 zufällige Startplätze bieten Eisen und erreichbare Kohle. Die neue frische Partie verwendet nur normale Spielbefehle mit Seed 2027, Einsteiger und zwei KI-Gegnern; den genauen Endstand und HTTP-Nachweis nennt TESTBERICHT.md.

Neue Systeme: echte Elektrifizierung mit Strombedarf und kompatiblem Dampfverkehr, Prioritäten für Ortsverbraucher, getrennte Datennetze, Container-Seehandel, Flugzeug-/Satellitenaufklärung, sensorbasierte Landwirtschaft, Elektronik/Robotik und spätere Medizin/Verwaltung. Logo, Favicons und die eigenständige öffentliche Startseite mit Q1 2027 bleiben erhalten. Reguläre Konten und gespeicherte Partien wurden nicht bearbeitet. Visuelle und Zielhosting-Abnahme übernimmt der Betreiber manuell. Als Nächstes folgen Stufen 15–16; frühere Abschnitte unten sind Historie.

## Logo und Favicons · 0.6.1-b-industrie

Neue Epochalon-Bild-/Wortmarke und Favicons für öffentliche Website, Spiel, Verwaltung und Setup. Die öffentliche Seite bleibt eigenständig und behält den Entwicklungsstart Q1 2027. Spielinhalte, Regelversion 5 und Datenbankschema 1 bleiben auf dem Industriestand. Weitere Forschungsstufen sind auf Wunsch zurückgestellt. Logo-Dateien, Exporte und Quellen siehe branding/README.md.

## Aktuell: 0.6.0-b-industrie · 2026-12-15

Stufen 11–12 aller acht Zweige sind umgesetzt: 98 von 130 Entdeckungen, 124 von 163 Originalfreischaltungen, dazu eine eigene Kohlebergwerk-Variante (125 nutzbare Definitionen). Sechs Epochen sind erreichbar. B und Auslieferungsabnahme C bleiben unvollständig. Regelversion 5, Datenbankschema weiterhin 1.

Neu sind Kraftwerke und echte Stromnetze, motorisierte Bautrupps und Fernstrassen, Industrieproduktion, Agrarteams, Rechenzentren, multilaterale Konferenzabkommen, Bahnversorgung sowie Krankenhaus und Antibiotika. 71 Industrie-, 67 Neuzeit-, 69 Mittelalter-, 68 Antike-, 157 Simulations- und 21 Grundprüfungen bestanden. 43 PHP-Dateien und 451 Manifestmotive geprüft. 750 Landstartplätze haben erschliessbares Eisen und erreichbare Kohle. Kamera, CSP und relative Asset-Pfade bleiben geprüft.

Frische Partie mit normalen Spielbefehlen, Seed 2027, Einsteiger und zwei KI-Gegnern: Industriezeitalter in Runde 176, alle 98 Entdeckungen sowie Kupfer, Eisen, Kohle, Kraftwerk und Rechenzentrum bis Runde 210. Die Kohleplatzierung sichert einen nahen erschliessbaren Zugang, ohne bestehende Vorkommen zu entfernen. Reguläre Konten, gespeicherte Partien und öffentliche index.html wurden nicht verändert. Visuelle Prüfung und Zielhosting-Tests übernimmt der Betreiber manuell. Nächster Schritt: Stufen 13–14. Die folgenden Abschnitte dokumentieren frühere Stände.

## Aktuell: 0.5.0-b-neuzeit · 2026-12-15

Stufen 9–10 aller acht Zweige sind umgesetzt: insgesamt 82 Entdeckungen, 102 Freischaltungen und fünf erreichbare Epochen. Neu sind Bahntransport mit Passagieren, Gruppenwege, Schifffahrtskanäle, Karawanen und Handelslimits, Versicherung, mehr­rundige Krankheiten sowie weitere Produktions-, Nahrungs- und Wissenswirkungen. Regelversion 4; Datenbankschema bleibt 1.

67 Neuzeit-, 69 Mittelalter-, 68 Antike-, 157 Simulations- und 21 Grundprüfungen bestanden. Frische Partie mit zwei KI-Gegnern: Neuzeit in Runde 158, alle 82 Entdeckungen und weitergespielt bis Runde 189; Kupfer und Eisen erschlossen. 42 PHP-Dateien, 427 Motive, 750 Landstartplätze, Kamera, CSP und Asset-Pfade sind geprüft. HTTP-/Paketnachweise stehen in TESTBERICHT.md.

B bleibt unvollständig: 48 Entdeckungen und 61 Freischaltungen sowie spätere Systeme fehlen. Nächster Schritt sind Stufen 11–12 gemäss B-FAHRPLAN.md. Visuelle Prüfungen und Tests auf dem Zielhosting übernimmt der Betreiber manuell. Reguläre Konten, gespeicherte Partien und die öffentliche index.html wurden nicht verändert. Die folgenden Abschnitte dokumentieren frühere Stände.

# Entwicklungsstand · 2026-12-15 · 0.4.0-b-mittelalter

## Massgeblicher aktueller Stand: Mittelalter

Auf ausdrücklichen Auftrag ist B weiter umgesetzt: F, T und Stufen 1–8 aller acht Zweige, insgesamt 66 Entdeckungen und 83 Freischaltungen, vier erreichbare Epochen. 20 neue Inhaltsmotive und ein kombinierter Ortskern ergänzen den Grafiksatz auf 407 Manifestmotive. Wasseranlagen, Schleusen, Hochsee-/Patrouillenschiffe, Wissens- und Bankwirtschaft, Gelehrte, Saatgut, Hospital, Militärakademie und beidseitig bestätigte Diplomatie sind spielbar.

69 neue Wirkungsprüfungen und 97 HTTP-Prüfungen bestanden. Eine frische Partie mit zwei KI-Gegnern erreichte das Mittelalter in Runde 130 und alle 66 derzeit implementierten Entdeckungen bis Runde 161. Regelversion 3, Schema weiterhin 1. Alte Zustände und Sicherungen der Regelversionen 1/2 bleiben importierbar und werden bei Fortsetzung ergänzt. Vor Rückkehr zum alten Paket die Sicherung vor dem Update verwenden.

Die visuelle Beurteilung und Tests auf dem Zielhosting übernimmt der Betreiber manuell. Diese Aufgaben bleiben als manuelle Abnahme dokumentiert. Sie sind keine Implementierungslücken und blockieren den weiteren Ausbau nicht. B ist funktional noch unvollständig: 64 Entdeckungen und 80 Freischaltungen sowie spätere Systeme fehlen. Nächste Sitzung: Stufen 9–10 gemäss B-FAHRPLAN.md.

Die folgenden Abschnitte dokumentieren die früheren Stände. Für den aktuellen Umfang gilt dieser Abschnitt zusammen mit B-FAHRPLAN.md.

## Historischer Stand: erster B-Ausbauschritt

Auf ausdrücklichen Auftrag ist B begonnen. Spielbar sind jetzt F, T und Forschungsstufen 1–6 aller acht Zweige: 50 Entdeckungen, 63 Freischaltungen, drei erreichbare Epochen. 20 neue Antike-Motive wurden per eingebauter Bildgenerierung erzeugt und lokal exportiert. Insgesamt 386 Manifestmotive. Brücken, Wasserleitungen und echte Quellenanbindung, Fährlinien samt gespeicherter Überfahrt und Wegplanung, Eisenbergbau, Rathaus-Warteschlange, zwei Handwerkerstellen, niedergelassene Ärzte, Versorgungsposten, Leuchttürme und weitere Antike-Wirkungen sind implementiert.

68 neue Prüfungen bestanden. Eine frische Partie mit zwei KI-Gegnern erreichte die Antike in Runde 70 und alle 50 derzeit implementierten Entdeckungen samt angeschlossenem Eisen bis Runde 124. B bleibt unvollständig: 80 Entdeckungen, 100 Freischaltungen und die späteren Systeme fehlen. Nächste Sitzung: Mittelalter 7–8 gemäss B-FAHRPLAN.md. Offene visuelle Abnahme und Leistungsmessung von A bleiben offen; keine Browserabnahme des B-Stands behauptet.

Regelversion 2 ergänzt alte A-Zustände deterministisch beim nächsten gültigen Spielbefehl, mit Sicherungsunterstützung für Regeln 1 und 2. Kein neues DB-Schema und kein erneutes Setup erforderlich. Vor Update Paket und Browser-Sicherung erstellen; Rückkehr zum alten Paket benötigt die Sicherung vor diesem Update. Öffentliche index.html und echte Konten bleiben unverändert.

Die nachstehenden Abschnitte dokumentieren die vorausgegangenen A-Stände; für den aktuellen Umfang gelten dieser Abschnitt und B-FAHRPLAN.md.

Aktuelle Fortsetzung: Kamerafehler beim Ziehen korrigiert, Blockbegrenzung und vereinfachte Übersicht ergänzt, lokaler Leistungstest vorbereitet. Automatische Nachprüfung bestanden; vollständige Browserabnahme bleibt offen. Der Zugriff auf Google Chrome wurde in dieser Sitzung vom Computer-Use-Werkzeug nicht freigegeben (ohne angegebene Begründung). Keine visuelle Prüfung, Screenshots oder gemessenen Leistungswerte für diesen Stand behauptet.

Etappe A liegt als installierbarer Kandidat vor. Die automatisiert geprüften Spiel- und Betriebsfunktionen sind umgesetzt. Die vollständige Abnahme bleibt offen: Der Benutzer stoppte die native Browsersteuerung mit Escape. Deshalb fehlen die visuelle Prüfung der zuletzt erweiterten Oberfläche, die Zoom-Screenshots und die Leistungsmessung einer Welt mit 200 × 120 Feldern.

## Spielbarer Umfang

Seedbasierte Inselwelt mit Klima, Küsten, Flüssen, Seen, geprüften zufälligen Startplätzen und zwei KI-Zivilisationen. Jede beginnt mit einem Siedler. Anfangs sind nur 25 von 640 Feldern bekannt. Erkundung und letzte bekannte Momentaufnahmen bleiben gespeichert; verborgene Gegner und Änderungen werden nicht übertragen.

Gründung, illustrierte Ortsansicht mit tatsächlich errichteten Bauten, eindeutige Feldarbeit, Handwerker, Nahrung, Wachstum, Wohnraum, Gesundheit, Zufriedenheit, Kulturgebiet, Produktion, Unterhalt und einstellbarer 100-%-Haushalt. Mehr­rundige Strassen, Landwirtschaft, Steinbruch und angeschlossene Kupfermine; reale Strassenverbindungen für Rohstoffe, Nahrungstransfer und Handel.

F, T und Stufen 1–4 aller acht Zweige: 43 Freischaltungen mit maschinenlesbaren Regeln und PNG-Dateien. Darunter Bauarbeiter, Späher, Vermesser, Heiler, Militär und Schiffe. Die vollständige Hilfe enthält alle 130 Entdeckungen und kennzeichnet spätere Inhalte. Erster Epochenwechsel aus frischer Partie samt Weiterspielen automatisiert geprüft, Abschluss Runde 53.

Gespeicherte Routen nach Ankunftsrunde/Restbewegung, Eckensperren, Gefahrenstopp, Kampf, Erfahrung, Aufwertung, Ein-/Ausschiffen, drei Schwierigkeitsprofile und gewichtete KI über dieselben Befehle. PHP berechnet den verbindlichen Zustand; MySQL speichert Zustand und wiederholbare Quittung transaktional. Teilnehmerplätze bleiben für weitere Menschen erweiterbar.

## Installation und Betrieb

Browserkonfiguration nach FTP-Einmalnachweis, HTTP-Schutztest und Paketprüfung. Fortsetzbare Migration 1 in neun Schritten mit exklusiven Datei-/DB-Sperren, atomaren Prüfpunkten, vollständigem JSON-Import und dauerhafter Setup-Sperre. Fremde Tabellen bleiben geschützt.

Kontenverwaltung, Profil, Sperren, Rollen, Sitzungswiderruf, Schutz des letzten Administrators, einmalige Reset-Codes und separate FTP-Administratorwiederherstellung. Geschlossene Registrierung durch administrative Kontoanlage; Betrieb ohne Mailserver möglich. Versionierter authentifizierter Sicherungsexport/-import bis 20 MiB mit erneuter Anmeldung und Überschreibbestätigung, auch in unabhängiger Testinstallation geprüft. Stabile Wartungsseite prüft Paket, Inhalte und Schema 1; unbekannte Schemaversion bleibt gesperrt.

PHPMailer 7.5.0 lokal gebündelt. Optionaler authentifizierter SMTP-Versand über STARTTLS/SMTPS mit zwingender Zertifikatsprüfung. Betreiber füllt private/mail.php selbst. Keine echte Testmail versandt. DB-/SMTP-Konfiguration aus Upload und ZIP ausgeschlossen.

366 statische Motive mit gemalter Landschaft, Figuren, Gebäuden, Anschlussvarianten, Texturatlas und SVG-Symbolen. Referenzszene: spiel/referenz.html. Kontaktansicht: spiel/kontakt.php. Editierbare Quellen und Exportwerkzeuge verbleiben im Entwicklungsprojekt.

## Prüfung und nächste Sitzung

21 Grundprüfungen, 157 Simulationstests, 89 HTTP-Prüfungen, 750 Startplatzprüfungen, frischer Epochen-Durchlauf und PHPMailer-Sicherheitsprüfung bestanden. Details: TESTBERICHT.md. Reale Konfiguration, reguläre Konten und öffentliche index.html bleiben erhalten. Integrationstests verwenden und bereinigen eigene zufällige Tabellenpräfixe.

Offen für Abnahme A: normale Bedienung von Zufallswelt, Ortsansicht und Referenzszene; Kachelnähte/Alpha/Ränder; Tastatur/Maus/Zoom; sechs Zoomaufnahmen; dokumentierte Framezeiten und Speicherbedarf. Kein Umgehen der durch Escape gestoppten Computersteuerung. Aktuelle Darstellung ist nicht visuell abgenommen.

Danach Etappe B: spätere Forschungsstufen, übrige Wirkungen, vollständige Epochen-/Geländevarianten, Diplomatie und spätere Verkehrs-, Energie- und Datennetze. Lange KI-Züge benötigen gespeicherte Teilschritte. Die kleine A-Welt verwendet begrenzte synchrone KI-Runden und eine einfache Dijkstra-Suche. Öffentliche Registrierung und Einladungen sind noch keine Bedienoption.

Zielhosting ungeprüft: HTTPS, PHP-Supportstand, Verzeichnisschutz, DB-Rechte/Sperren, Speicher-/Laufzeit-/Uploadlimits und SMTP-Erreichbarkeit. Keine Veröffentlichung erfolgt. Einstieg nach Upload: spiel/setup.php, danach spiel/index.php. KURZANLEITUNG.md und MAIL_SETUP.md beschreiben den Betrieb.

## Grafikstart korrigiert · 0.2.2-a-candidate

Der gemeldete unsafe-eval-Fehler war eine fehlende CSP-Kompatibilitätsschicht für PixiJS 8.6.6. Offizielles Modul pixi-unsafe-eval.min.js wird lokal nach PixiJS und vor der Anwendung geladen. Es ersetzt dynamische Codeerzeugung durch statische Routinen; script-src bleibt unverändert self. Gemeinsame pixi-config.js deaktiviert den standardmässigen Blob-Worker für Bilddekodierung. Damit bleibt auch die bestehende Worker-Beschränkung wirksam. Referenzseite verwendet nun dieselbe strikte CSP wie das Spiel.

node tests/pixi-csp.cjs reproduziert die ursprüngliche Startfehlermeldung ohne Modul, bestätigt die Startprüfung mit Modul bei gesperrter Codeerzeugung, prüft deaktivierte Bild-Worker und die Skriptreihenfolge beider Einstiege. In Chrome wurde der ursprüngliche Fehler im vorhandenen lokalen Spieltab gesehen, nach Neuladen war die Meldung weg und die Kartenfläche initialisiert. Die Referenzlandschaft mit Meer, Terrain, Gebirge, Brücke, Dorf, Feldern und Einheiten wurde anschliessend sichtbar gerendert. Keine reguläre Partie oder Kontoeinstellung verändert.

Der frühere Escape-Stopp betraf die vorausgegangene Ausführung. Für diesen neuen Fehlerauftrag wurde die Browserprüfung wieder aufgenommen. Die vollständige visuelle Spielabnahme, alle Zoomaufnahmen und das grosse Leistungsprofil bleiben weiterhin offen. Aktualisiertes Paket bereit; nach lokalem oder FTP-Update Strg+F5 verwenden. Keine DB-Migration erforderlich.

## SVG-Bildladen korrigiert · 0.2.2

Der zusätzliche EncodingError beim Holzsymbol wurde im separaten Browser-Bildladetest mit dem produktiven Pixi-Lader reproduziert. Die normalen Texture-Preferences reichen nicht aus: PixiJS 8.6.6 verwendet für SVGs einen eigenen Parser mit Blob-URL. Unter der strikten img-src-Richtlinie scheitert diese Dekodierung.

assets/pixi-config.js registriert deshalb einen vorrangigen SVG-Lader: ursprüngliche lokale URL über HTMLImageElement.decode laden und als Pixi-Texture verwenden, ohne Blob-URL und ohne String-Codeerzeugung. Auch preferCreateImageBitmap ist deaktiviert. Cachekennung der gemeinsamen Konfiguration wurde erneuert.

tests/assets-browser.html und assets-browser.js prüfen im Entwicklungsprojekt alle 18 SVG-Symbole sowie eine PNG-Datei mit tatsächlicher Dekodierung und WebGL-Zeichnung. In Chrome erfolgreich ausgeführt, alle Motive visuell gesehen. Node-CSP-Test prüft zusätzlich Einstellungen, Parserpriorität, SVG-/PNG-Auswahl und beide Skriptreihenfolgen. Die anschliessende Prüfung der eigentlichen Spielansicht wurde durch den Benutzer mit physischem Escape gestoppt; kein weiterer Computerzugriff in dieser Ausführung. Keine regulären Konten oder Partien geändert.

Lokal korrigiert, nach Upload das vollständige Paket verwenden und mit Strg+F5 neu laden. DB-/Mail-Konfiguration bleiben erhalten. Keine Datenbankmigration. Gesamtabnahme von A und Leistungsprofil bleiben offen.

## Kamera und reproduzierbare Leistungsmessung · 0.2.3

Neu sichtbare Felder werden nun bereits während des Ziehens an 16 × 16-Blockgrenzen aufgebaut. Ein Feld Motivreserve schützt Feldränder. Mehrere Eingaben werden in einen Animationsframe gebündelt; innerhalb derselben Grenzen wird nur die Containerposition verändert. Grenzzeichnung sowie Orte und Einheiten verwenden dieselben Ausschnittgrenzen. In der Übersicht bis 38,4 Pixel je Feld entfallen zusätzliche Texturstriche und Rohstoffsymbole; Orte und Einheiten erhalten kontrastreiche Übersichtssymbole. Die Kamerabewegung lädt keine Spielstände nach. Die Kontaktansicht ist von der Referenzseite jetzt korrekt verlinkt.

tests/camera.cjs prüft die echten Kameraereignisse mit einem Renderer-Doppel: Drag ohne Loslassen über Blockgrenzen, Frame-Bündelung, Mausanker beim Zoom, Detailumschaltung, Kartenränder und keine API-Anfragen. Das ersetzt keine WebGL-Prüfung.

Nächster Browser-Einstieg: http://localhost/epochalon/tests/performance.php (nur Loopback, nicht im Upload-Paket). Verwendet den produktiven Kartenrenderer und eine dichte 200 × 120-Belastungswelt aus wiederholter seedgenerierter A-Landschaft, ohne Datenbank/Spielbefehle. Gerät eintragen, Messung starten, Tab im Vordergrund lassen, JSON-Bericht speichern. Drei Phasen mit 32/128/256 Pixeln je Feld, je 30 Aufwärmframes und 180 Messframes beim gleichzeitigen Verschieben/Zoomen. Bericht enthält Umgebung, Framezeiten, langsame Frames, optionalen JS-Heap und eine ausdrücklich nur geschätzte RGBA-Texturgrösse. Kein vollständiger GPU-Speicherwert; keine KI-/Weltgenerator-Leistungsmessung. Kartenexport per Schaltfläche möglich, ersetzt die geforderten Aufnahmen der tatsächlichen Zufallswelt nicht.

Danach normale isolierte Browserinstallation für Weltkarte, Ortsansicht, Hilfe, Tastatur/Maus und Referenzszene prüfen; sechs verlangte Zoomaufnahmen anfertigen und die gemessenen Werte in TESTBERICHT.md übernehmen. Etappe A bleibt bis dahin Kandidat.

## Atlas-Pfade korrigiert · 2026-12-15 · 0.3.1

Der gemeldete Fehler networks.json unter index.php/assets/ wurde mit dem unveränderten PixiJS 8.6.6 reproduziert. Dessen Loader behandelt DOMAdapter.getBaseUrl() als Verzeichnis, während document.baseURI normalerweise die PHP-Datei enthält. Die gemeinsame pixi-config.js liefert Pixi nun new URL('.', ursprüngliche Basis).href. Damit werden JSON, PNG, SVG und Atlas-Abhängigkeiten relativ zum tatsächlichen Seitenverzeichnis geladen, auch bei anderem Installationsunterordner, Query-Parametern und HTML-Referenzseite. Kein HTML-base-Element, keine Lockerung der CSP und keine Vendor-Änderung.

tests/asset-paths.cjs reproduziert den ursprünglichen JSON-Ladefehler und prüft den echten Pixi-Loader nach der Korrektur. CSP- und Kameratests bestanden. Apache liefert die korrekte JSON-Datei mit 288 Frames und das zugehörige PNG. Der separate Browser-Bildladetest prüft zusätzlich den JSON-/PNG-Netzwerkatlas. Dieser neue Browser-Test wurde vorbereitet, jedoch nicht als visuell ausgeführt behauptet. Paket und Cachekennung aktualisiert; mit Strg+F5 neu laden. Keine DB-/Regelmigration, keine Änderung von Konten oder Partien.
## Aktuell: 0.17.0-performance · 2026-12-16

KI-Netzplanung berechnet je Ausgangsstadt einen gemeinsamen Dijkstra-Baum statt für jedes mögliche Rohstoffziel erneut zu suchen. Kosten, Nachbarreihenfolge, Gleichstände und die Auswahl nach Weglänge bleiben gleich. Dieselbe unveränderte Wissensprojektion wird innerhalb einer Planungsphase wiederverwendet. Spieleransicht, KI-Projektion, Transportversuche und Wirtschaftsprognose verwenden eine rekursive Wertkopie ohne JSON-Zwischenschritt; auch verschachtelte PHP-Referenzen werden getrennt. Die Normalisierung schreibt bereits vollständige Kartenfelder nur bei tatsächlichen Änderungen zurück.

Zusätzlich komprimiert PDO die MySQL-Verbindung, sofern der Treiber die Option anbietet. Das verkürzt besonders bei einer entfernten Datenbank die Übertragung grosser JSON-Spielstände. Abfragen ohne Parameter sparen den separaten Prepare-Rundweg; parametrisierte Abfragen bleiben native Prepared Statements. Regeln 12 und Schema 1 unverändert. Bestehende Partien profitieren nach Dateiupdate; keine Migration oder Neugründung nötig. Reproduzierbare Messwerkzeuge und unabhängige Referenztests liegen unter tools/performance-*.php und tests/performance.php. Messungen und Testdetails siehe TESTBERICHT.md und nachweise/performance-vergleich.json. Zielhosting und visuelle Kontrolle bleiben manuell.

