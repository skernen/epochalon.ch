# Epochalon – Versionsverlauf

Entwicklungsstände, neueste Version zuerst. Historische Einträge wurden aus den erhaltenen Projektberichten und Paketen rekonstruiert; nicht separat protokollierte Änderungen sind gekennzeichnet.

## 0.51.0-nationen · 2026-12-21 · Nationen mit eigenen Siedlungsnamen

- Bei jeder neuen Partie wird eine Nation gewählt: Steinmark, Nordbund, Aurelien, Dravien, Kaledon oder Helion. Die Auswahl zeigt Namensstil und Beispiele; alle Nationen haben dieselben Grundwerte.
- Spieler erhalten Namensvorschläge passend zu ihrer Nation. Computergegner bekommen eigene Nationen und verwenden deren Namensregeln. Eigene Siedlungsnamen bleiben frei wählbar.
- Nationen bleiben pro Partie gespeichert und werden bei Kontakt sichtbar. Bestehende Partien, vorhandene Stadtnamen und ihr bisheriger Namensstil bleiben erhalten.

## 0.50.0-kartenwahl · 2026-12-21 · Grafische Ortswahl ohne sichtbare Koordinaten

- Standorte, Stadtlage, bewirtschaftete Felder, Kampfverbandsmitglieder und vorgemerkte Ziele zeigen Landschaftskarten und verständliche Ortsbeschreibungen statt Koordinaten. Rundenmeldungen bleiben als Kartenverweise nutzbar.
- Aufklärung, Beobachtung, Arbeitslisten und Admin-Testwerkzeuge wählen Ziele in einer grafischen Kartenansicht mit Markierung, Verschieben, Vergrössern und Tastaturbedienung. X-/Y-Eingaben entfallen.
- Ausschiffungsziele und mehrere mögliche Bau- oder Reparaturplätze lassen sich grafisch wählen. Abbrechen verändert nichts; nach Speicherfehlern bleiben gewählte Ziele erhalten.

## 0.49.0-kampfverbaende · 2026-12-18 · Kampfverbände auf echten 3×3-Kartenfeldern

- Neue Kampfverbände verteilen ihre Mitglieder auf eigene Felder einer 3×3-Formation. Zwei bis vier Landeinheiten sind sofort möglich, mit Stabsgebäude bis zu neun. Mitglieder können auf demselben Feld oder in direkter Nachbarschaft gesammelt werden.
- Gemeinsame Bewegungen erhalten die Positionen und prüfen jedes besetzte Zielfeld. Angriffe nutzen die normalen Werte der betreffenden Einheiten; bei Verlusten oder verbleibenden Verteidigern halten die Überlebenden ihre Position.
- G öffnet eine grafische Aufstellungsübersicht. Bestehende gestapelte Kommandos lassen sich über «In 3×3 auffächern» umwandeln. Bereitschaft, Warten, Pausieren, Laden und vorgemerkte Bewegungen berücksichtigen die Formation.

## 0.48.0-bereitschaft · 2026-12-18 · Einheiten bis zum Feindkontakt in Bereitschaft halten

- Eigene Einheiten lassen sich über «In Bereitschaft versetzen» oder Umschalt+B dauerhaft aus der automatischen Aktivierungsfolge nehmen. Die Bereitschaft bleibt über Rundenwechsel und Laden erhalten und gilt bei Kommandos für alle Mitglieder.
- Sichtbare kampffähige Gegner im Sichtradius oder ein direkter Angriff beenden die Bereitschaft und erzeugen eine Meldung. Bestehender Friedensschutz wird berücksichtigt.
- «Bereitschaft beenden» oder ein neuer Bewegungsbefehl aktiviert die Einheit wieder. Laufende Aufträge enden beim Eintritt in Bereitschaft; Bewegungspunkte bleiben erhalten.

## 0.47.0-ingame-dialoge · 2026-12-18 · Bestätigungen im Epochalon-Stil

- Alle bisherigen Browser-Bestätigungen erscheinen als gestaltete Fenster im Spiel: unter anderem Auflösen, Aufwerten, Archivieren, Diplomatie und Raumstationsprojekte.
- Die Fenster zeigen Folgen und Kosten mit klaren Schaltflächen. Abbrechen und Esc verwerfen die Aktion; beim Öffnen ist Abbrechen vorausgewählt.
- Ändert sich während einer offenen Bestätigung der Spielstand oder die ausgewählte Einheit, wird die veraltete Aktion gesperrt.

## 0.46.0-kommandos · 2026-12-18 · Einheiten zu gemeinsamen Kommandos verbinden

- Eigene Landeinheiten auf demselben Feld lassen sich über «Kommando bilden» oder G dauerhaft zusammenfassen: zwei bis vier Mitglieder ab Spielbeginn, bis zu acht mit Stabsgebäude.
- Richtungstasten und «Hierhin ziehen» bewegen das gesamte Kommando mit gemeinsamer Restbewegung. Warten und Pausieren gelten für alle Mitglieder; das Kommando bleibt beim Speichern erhalten.
- Kommandos werden einmal statt für jedes Mitglied automatisch aktiviert und lassen sich jederzeit wieder auflösen. Für Einzelangriffe und Transport werden die Einheiten zuvor getrennt.

## 0.45.1-escape · 2026-12-18 · Esc pausiert Einheiten zuverlässig

- Esc pausiert die aktive Einheit jetzt auch dann, wenn eine Aktionsschaltfläche oder ein Link den Tastaturfokus hat.
- Pausieren ist auch ohne Restbewegung möglich. Damit lässt sich in der Entladefolge per Esc zum nächsten Passagier wechseln.
- Ein offenes Kontextmenü wird zuerst geschlossen; Dialoge und Textfelder bleiben vor einer unbeabsichtigten Einheitenpause geschützt.

## 0.45.0-entladen · 2026-12-18 · Passagiere nacheinander entladen

- Beladene Transporteinheiten erhalten «Entladen» mit dem Kürzel Umschalt+T. Die geladenen Einheiten werden nacheinander zur Auswahl aktiviert.
- Nach dem Aussteigen folgt der nächste Passagier. Warten stellt ihn ans Ende, Pause überspringt ihn für diese Runde. Einzelne Passagiere lassen sich ohne Aktion überspringen oder die Folge beenden.
- Schiffe und Züge behalten ihre Ausstiegsbedingungen und Bewegungskosten. Die Auswahl allein verändert den Bordstatus nicht.

## 0.44.0-passagier-anzeige · 2026-12-18 · Ausgewählte Passagiere auf Transportern zeigen

- Ein ausgewählter Passagier erscheint jetzt zuoberst auf seinem Schiff oder Zug, auch in der Übersicht und an der Weltnaht.
- Beim Wechsel zwischen Passagieren wird die passende Figur angezeigt. Nicht ausgewählte Passagiere bleiben verborgen; der Bordstatus wird durch die Auswahl nicht verändert.

## 0.43.0-aktive-einheit · 2026-12-18 · Aktive Einheit zuoberst

- Bei überlagerten Einheiten wird die aktive Einheit zuletzt und damit zuoberst gezeichnet, auch in Städten und in der Übersicht.
- Die Bild- und Bewegungszuordnung im Stapel wurde korrigiert, damit jede Einheit ihr eigenes Motiv und ihre eigene Animation behält.

## 0.42.0-reichsfarben · 2026-12-17 · Städte in Reichsfarben

- Städte zeigen ihren Besitzer durch farbige Fahnen, Sockel und Namensschilder in derselben Reichsfarbe wie die Einheiten.
- Zusätzliche Reichsnummern I, II und III sowie farbige Stadtsymbole in der Übersicht machen die Zugehörigkeit auch ohne reine Farberkennung deutlich.
- Nach Eroberung wechseln die Markierungen zum neuen Besitzer. Ein Fragezeichen kennzeichnet nur aus dem letzten bekannten Stand überlieferte Zugehörigkeit.

## 0.41.0-ki-stadtnamen · 2026-12-17 · Kunstnamen für Computerstädte

- Neu gegründete Städte von Computergegnern erhalten automatisch Kunstnamen aus zufällig kombinierten Silben.
- Die Namenswahl vermeidet bereits vergebene Stadtnamen und bleibt beim Speichern und Laden reproduzierbar. Bestehende Stadtnamen bleiben erhalten.

## 0.40.0-angriff · 2026-12-17 · Sichtbare Angriffe und Stadteroberung

- Kampffähige Einheiten zeigen sichtbare benachbarte Gegner jetzt als Angriffsaktion links und im Karten-Kontextmenü an.
- Verteidigte Städte bieten «Stadt angreifen», unverteidigte «Stadt erobern». Nach dem letzten besiegten Verteidiger wird die Stadt übernommen; Angriffe können auch scheitern.
- Friedensschutz, fehlende Bewegung und unerreichbare Ziele werden erklärt. Bei Eroberung gehen das Stadtfeld und vorhandene Gebäude an den Sieger; bisherige Produktionsaufträge werden beendet.

## 0.39.0-freie-einheiten · 2026-12-17 · Einheiten ohne Heimatradius

- Auch Ortswache und Garnison können den Heimatbereich verlassen. Die Bewegung beweglicher Einheiten ist nicht mehr an einen Heimatort oder Ortsradius gebunden.
- Einzelzüge, längere Wegaufträge und Gruppen verwenden die freie Bewegung, auch ohne gültige Heimatstadt. Bestehende Partien profitieren direkt davon.
- Die Garnison behält ihren Verteidigungsbonus in Orten. Gelände, Bewegungspunkte, Transport- und Gleisbedingungen sowie die gesonderten Aufklärungsaufträge von Flugzeugen gelten weiterhin.

## 0.38.1-hierhin-ziehen · 2026-12-17 · Hierhin ziehen als Befehlsname

- Der Kartenbefehl «Gehe zu» heisst jetzt «Hierhin ziehen». Hinweise und Spielhilfe verwenden ebenfalls den neuen Namen.

## 0.38.0-bauwahl · 2026-12-17 · Stadt nach Bauwahl schliessen

- Beim Erteilen oder Einreihen eines Bau- oder Ausbildungsauftrags schliesst sich die Stadtansicht sofort.
- Ein Speicherhinweis begleitet die Änderung. Bei einem Fehler öffnet sich die Stadt mit aktuellem Stand und Fehlermeldung erneut; Suchtext und Baukategorie bleiben erhalten.
- Beim Abbrechen oder Entfernen bestehender Aufträge bleibt die Stadtansicht geöffnet.

## 0.37.0-direkte-wege · 2026-12-17 · Gehe zu direkt ausführen

- Die Auswahl von «Gehe zu» erteilt den Wegauftrag direkt. Das zusätzliche Modal mit dem vorgesehenen Weg entfällt.
- Auch entfernte Zielklicks und während der KI vorgemerkte Wege werden ohne zusätzliche Wegbestätigung ausgeführt. Der Server berechnet und prüft weiterhin den zulässigen Weg.
- Bei Wegen über mehrere Runden bleiben nachfolgende Vormerkungen zur Prüfung angehalten. Fehlgeschlagene Aufträge werden nicht automatisch erneut gesendet.

## 0.36.0-landdiagonalen · 2026-12-17 · Landeinheiten über Wasserecken bewegen

- Landeinheiten können diagonal über eine oder zwei angrenzende Wasserecken ziehen, wenn sie auf begehbarem Land ankommen.
- Einzelzüge, Wegvorschau, längere Wegaufträge und Gruppen verwenden dieselbe Regel, auch über den linken und rechten Weltrand.
- Es gelten die normalen Bewegungskosten des Zielfelds. Über eine Wasserlücke gibt es keinen Strassenbonus; Züge bleiben an zulässige Gleisverbindungen gebunden.

## 0.35.0-miliz-handel · 2026-12-17 · Freie Milizen und Handelsroute bei Ankunft

- Milizen können den Heimatbereich verlassen, Feldzüge führen und längeren Einzel- oder Gruppenwegen folgen. Ortswachen und Garnisonen behalten ihre Ortsbindung.
- Bei Ankunft eines Händlers in einer anderen eigenen Stadt fragt ein Dialog, ob eine Handelsroute von seiner Heimatstadt eingerichtet werden soll.
- Der Dialog zeigt Ertrag und fehlende Voraussetzungen. Erst die Bestätigung verbraucht den Händler und richtet die Route ein; Märkte, Verbindung und freie Handelsplätze werden erneut geprüft.
- Mit «Später» oder Escape bleibt der Händler erhalten. Keine erneute Frage beim Verweilen; die Rückfrage lässt sich über die Einheitenaktionen erneut öffnen.

## 0.34.0-einschiffen · 2026-12-17 · Mit normaler Bewegung aufs Schiff

- Ausgewählte Landeinheiten können per Klick, Richtungstaste, Ziehen oder «Gehe zu» auf ein erreichbares eigenes Transportschiff einschiffen.
- Bei mehreren passenden Schiffen am Ziel wird das gewünschte Schiff ausgewählt. Freie Plätze und bestehende Stegvoraussetzungen bleiben nötig.
- Am Steg kostet Einschiffen weiterhin einen Bewegungspunkt, ohne Steg die Restbewegung.
- Vormerkungen berücksichtigen Einschiffen, belegte Plätze, folgende Schiffsfahrt und späteres Ausschiffen.

## 0.33.0-ausschiffen · 2026-12-17 · Vom Schiff mit normaler Bewegung an Land

- Ausgewählte Schiffspassagiere können durch normalen Klick, Richtungstasten oder Ziehen vom Schiffsfeld auf benachbartes Land ausschiffen.
- Landfelder mit eigener Stadt oder Einheit lassen sich direkt ansteuern. Auch «Gehe zu» verwendet bei benachbartem Land den normalen Ausschiffungsschritt.
- Bewegungskosten und Sicherheitsprüfungen bleiben erhalten: am Steg ein Bewegungspunkt, ohne Steg die Restbewegung.
- Die Vormerkung berücksichtigt Schiffsfahrt, Ausschiffen und anschliessende Landbewegung. Beim Ziehen zeigt eine transparente Figur das Ziel unter dem Mauszeiger.

## 0.32.0-kontextwege · 2026-12-17 · Gehe zu im Karten-Kontextmenü

- Rechtsklick auf ein Kartenfeld oder eine Stadt öffnet ein Kontextmenü mit «Gehe zu» für die ausgewählte eigene Einheit.
- Die Auswahl bleibt auch bei Zielstädten mit stationierten Einheiten erhalten. Der Weg wird wie gewohnt mit Ankunftsrunde und Restbewegung vor der Bestätigung gezeigt.
- Während Computerzügen lassen sich Wege über dasselbe Menü für die nächste Runde vormerken.
- Nicht verfügbare Ziele erhalten einen Hinweis. Esc oder ein Klick ausserhalb schliesst das Menü; ein Abbruchklick auf der Karte bewegt keine Einheit.

## 0.31.0-stegauswahl · 2026-12-17 · Bootssteg direkt auf der Karte platzieren

- «Bootssteg errichten» erscheint nur einmal in der Einheitenleiste und im Auftragsdialog.
- Anklicken oder P markiert alle angebotenen Bauplätze auf der Weltkarte. Ein Feld anklicken oder seine Ziffer drücken, um den Auftrag dort zu vergeben.
- Esc oder «Abbrechen» beendet die Auswahl ohne Auftrag. Der Hinweis steht links, damit Kartenfelder sichtbar bleiben.
- Die Auswahl berücksichtigt Kartenkopien am Weltrand, bestehende KI-Vormerkungen und geänderte Spielstände. Doppelklicks führen keinen zweiten Auftrag oder Bewegungsschritt aus.

## 0.30.1-schiffsecken · 2026-12-17 · Schiffe fahren diagonal über Landecken

- Schiffe dürfen diagonal zwischen befahrbaren Wasserfeldern über eine oder zwei angrenzende Landecken fahren.
- Direkte Bewegung, neue Wegvorschauen, Wegaufträge und Seerouten nutzen dieselbe Prüfung; Passagiere fahren mit.
- Der Zug kostet weiterhin einen Bewegungspunkt. Gewässer-, Schleusen- und Ozeanbeschränkungen sowie die Eckregeln für Landeinheiten bleiben erhalten.

## 0.30.0-stadtansicht · 2026-12-17 · Grosse illustrierte Stadtansicht

- Unter «Gebaute Gebäude» öffnet sich eine fast bildschirmfüllende Stadtansicht mit Strassen, Wohnhäusern und den tatsächlich errichteten Gebäuden.
- Ältere Bauten und gehostete Botschaften bleiben sichtbar. Bei Wasserzugang liegen Hafenbauten am Ufer; Wohnviertel wachsen mit der Bevölkerung.
- Gebäude lassen sich für Nutzen und Versorgungsstatus anklicken. Zoom, Verschieben und ein-/ausblendbare Gebäudenamen erleichtern die Übersicht.
- Die Ortsübersicht bleibt im Hintergrund erhalten. Aktualisierungen übernehmen neue Gebäude und erhalten Zoom, Ausschnitt und ausgewählte Gebäudedetails.

## 0.29.1-einheitenfokus · 2026-12-17 · Direkt zur aktiven Einheit springen

- Pos1 und die Schaltfläche «Zur Einheit» zentrieren die Karte auf die ausgewählte eigene Einheit.
- Bei Ortsauswahl oder fehlender Einheitenauswahl wird die erste noch offene Einheit ausgewählt und zentriert.
- Zoom und Spielzustand bleiben erhalten. Die Zentrierung berücksichtigt den verbundenen Weltrand und funktioniert auch während Computerzügen.

## 0.29.0-tasten · 2026-12-17 · Tastenkürzel für Einheitenaktionen

- Einheitenaktionen zeigen feste Tastenkürzel, etwa B zum Gründen, R für Wege, F für Äcker und P für Bootsstege.
- Leertaste öffnet alle verfügbaren Aktionen. Bei mehreren Varianten oder Zielen erscheint eine Auswahl mit Ziffern 1–9 und Seitenwechsel per Bild auf/ab.
- Weitere Kürzel ermöglichen Transport, Handel, Aufklärung, Arbeitslisten, Aufwertung und bestätigtes Auflösen. Die vollständige Belegung steht in der Spielhilfe.
- Dialoge, Textfelder, wiederholte Tastendrücke und veraltete Auswahlen sind geschützt. Während Computerzügen nutzen Befehle die bestehende Vormerkung.

## 0.28.0-berater · 2026-12-17 · Beraterrat für Forschung und Stadtbau

- Acht Fachberater geben begründete Tipps in der Forschungsauswahl und beim Bauen in eigenen Orten.
- Versorgung, Gesundheit, Finanzen, Produktion, Stromausfälle und sichtbare bewaffnete Nachbarn fliessen in die Empfehlungen ein.
- Bisher seltener gehörte Berater erhalten bei neuen Entscheidungen Vorrang. Weitere passende Perspektiven sind aufklappbar; die Redeverteilung bleibt pro Partie im Browser gespeichert.
- Empfohlene Einträge sind markiert. Hinweise vergeben keine Aufträge und ändern weder Forschung noch laufende Bauvorhaben.

## 0.27.0-spielhilfe · 2026-12-17 · Spielhilfe mit Forschungsbaum und Themenreitern

- Die Spielhilfe hat eigene Reiter für Forschung, Bauten, Einheiten, Rohstoffe, Infrastruktur, Spielablauf und Siegwege.
- Alle Entdeckungen erscheinen als kompakter Forschungsbaum mit sichtbaren Abhängigkeiten. Ein Klick öffnet Voraussetzungen, Folgeentwicklungen und verlinkte Freischaltungen.
- Bauten und Infrastruktur erläutern ihren Nutzen, Kosten, Versorgung und Ablösungen. Einheiten zeigen Fähigkeiten, Angriff, Verteidigung, Bewegung und Transportplätze.
- Suchfelder, Auswahlmarkierungen und Tastaturbedienung erleichtern die Navigation.

## 0.26.0-einheitenauswahl · 2026-12-17 · Einheiten über Miniaturen auswählen

- Bei mehreren eigenen Einheiten auf einem Feld und bei Ortschaften zeigt die linke Leiste anklickbare Einheitenminiaturen.
- Die aktuelle Auswahl ist markiert. Passagiere, pausierte und beschäftigte Einheiten bleiben sichtbar und können direkt ausgewählt werden.
- In Ortschaften kann zwischen Einheiten- und Ortsauswahl gewechselt werden; die Auswahl benötigt keine Serveranfrage.

## 0.25.2-baugruppen · 2026-12-17 · Zwei Gruppen in der Bauauswahl

- Die Bauliste unterscheidet nur noch zwischen Einheiten und Bauwerken, ohne zusätzliche Kategorieüberschriften.
- Die Sortierung nach Kategorien und die Kategorienfilter bleiben erhalten; innerhalb einer Kategorie werden Einträge alphabetisch angezeigt.

## 0.25.1-stegbewegung · 2026-12-17 · Ein Bewegungspunkt für den Wechsel am Steg

- Ein- und Ausschiffen an einem Feld- oder Ortssteg kosten jeweils genau einen Bewegungspunkt der transportierten Einheit. Übrige Bewegung bleibt erhalten.
- Die Einheitenaktionen zeigen die Kosten an. Ohne Steg gelten weiterhin die bisherigen Kosten.

## 0.25.0-kuestenstege · 2026-12-17 · Bootsstege auf freien Küstenfeldern

- Ab Ruderbooten können alle freien Einheitentypen auf dem eigenen oder einem benachbarten Küstenfeld einen Bootssteg errichten; eine Ortschaft ist nicht erforderlich.
- Ein Feldsteg entsteht in einer Arbeitsrunde und ermöglicht das Wiedereinschiffen in Ruderboote und Küstensegler. Bestehende Ortsstege bleiben nutzbar.
- Feldstege sind auch an fremden Küsten nutzbar, ohne den Eigentümer des Felds zu ändern. Diagonale Ufer und die Kartennaht werden berücksichtigt.
- Ein Fehler bei der Auftragsbereinigung nach Kämpfen mit verschobenen Einheitenindizes wurde behoben.

## 0.24.0-einheiten · 2026-12-17 · Eigene Einheiten auflösen

- Eigene Einheiten können über ihre Aktionen nach Bestätigung dauerhaft aufgelöst werden. Laufende Aufträge enden; es gibt keine Erstattung.
- Beladene Schiffe und Züge müssen zuerst entladen werden. Passagiere können separat aufgelöst werden; laufende Fährüberfahrten sind geschützt.
- Gruppen und offene Botschaftsangebote werden bereinigt. Während Computerzügen lässt sich die Auflösung für die nächste Runde vormerken.

## 0.23.2-wiederaufnahme · 2026-12-17 · Zuletzt aktive Partie automatisch öffnen

- Nach dem Neuladen wird die zuletzt erfolgreich geöffnete Partie im selben Browser automatisch geladen, getrennt nach Konto und Installation.
- Archivierte oder nicht mehr verfügbare Partien werden übersprungen. Eine manuell gewählte oder neue Partie hat Vorrang.

## 0.23.1-bauliste · 2026-12-17 · Kompakte Bauauswahl in Zeilen

- Jede baubare Einheit und jedes Gebäude erscheint in einer einzigen Zeile mit Name und Produktionskosten.
- Einheiten zeigen Angriff, Verteidigung und Bewegung in den Spalten A, V und B. Kategorien, Suche und Bauaktionen bleiben erhalten.

## 0.23.0-ortsdashboard · 2026-12-17 · Neue kompakte Ortsübersicht

- Dörfer und Städte öffnen als breites Dashboard mit Kennzahlen, Gebäudeübersicht und Versorgung.
- Aktuelle und nächste Aufträge stehen in eigenen Bereichen. Baukategorien und Textsuche erleichtern die Auswahl neuer Gebäude und Einheiten.
- Lokale Nahrung und Produktion sind von Geld- und Wissensbeiträgen der letzten Abrechnung getrennt; Stromausfälle und Rohstoffzugänge sind direkt sichtbar.
- Felder und Chronik sind aufklappbar. Suchfilter, Fokus und geöffnete Details bleiben bei Spielstandsaktualisierungen erhalten.

## 0.22.0-passworthilfe · 2026-12-17 · Passwort vergessen per E-Mail

- Bestätigte E-Mail-Adressen können auf der Anmeldeseite einen Link zum Zurücksetzen des Passworts anfordern. Er gilt 15 Minuten und ist einmal verwendbar.
- Das neue Passwort beendet bisherige Anmeldungen und widerruft andere Reset-Links. Anfragen verraten nicht, ob eine Adresse registriert ist.
- Reset-Mails verwenden die Epochalon-Gestaltung. Bestehende Passwortänderungen im Profil und Administratorcodes bleiben verfügbar.

## 0.21.0-registrierung · 2026-12-17 · Offene Registrierung mit E-Mail-Bestätigung

- Alle können sich registrieren. Der Spielzugang wird nach Bestätigung der E-Mail-Adresse freigeschaltet; der Link gilt eine Stunde und ist nur einmal verwendbar.
- Abgelaufene unbestätigte Anmeldungen werden bei folgenden Registrierungs-, Bestätigungs- oder Anmeldeseitenaufrufen entfernt.
- Bestätigungs- und Systemmails erscheinen mit Epochalon-Logo und passenden Farben; eine Textalternative ist enthalten.
- Die Browser-Wartung ergänzt die Registrierungstabelle. Sicherungen erhalten bestätigte E-Mail-Zuordnungen und bleiben mit bisherigen Sicherungen kompatibel.

## 0.20.1-systemmails · 2026-12-17 · System-Mails wieder erreichbar

- Die Verwaltungsseite für System-Mails lädt den Maildienst nur einmal und öffnet ohne den dadurch verursachten HTTP-500-Fehler.

## 0.20.0-vorausplanung · 2026-12-16 · Einheitenbefehle während der Computerzüge vorplanen

- Während die KI rechnet, können Einheitenbefehle für die nächste Runde lokal vorgemerkt, geprüft und entfernt werden.
- Nach dem Rundenabschluss werden Vormerkungen über die normalen Serverbefehle geprüft und ausgeführt. Entscheidungen, Meldungen, Gefahr oder Konflikte halten die Ausführung an.
- Wegziele behalten ihre bestätigungspflichtige Vorschau. Vorgemerkte Befehle sind klar von bereits ausgeführten Aktionen getrennt.
- Die Hintergrundverarbeitung spart wiederholte SQL-Vorbereitungen und vollständige Spielstandübertragungen zwischen Teilschritten; Besitz, Version und Inhaltsprüfsumme bleiben geprüft.

## 0.19.0-dialoge · 2026-12-16 · Einheitliche Rückmeldung beim Bestätigen und Speichern

- Abschlussdialoge wie Gründung, Wegplanung, Aufklärung und Arbeitslisten schliessen sofort und zeigen die laufende Speicherung an.
- Bei Fehlern werden Eingaben wieder bereitgestellt; veraltete Wegvorschauen müssen erneut geprüft werden.
- Verwaltungsdialoge bleiben mit unmittelbarem Speicherhinweis offen. Betroffene Felder sind bis zur Antwort gesperrt und werden danach wieder freigegeben.
- Auch neue Partien und administrative Testeingriffe zeigen ihre Verarbeitung direkt an; abgelehnte Testeingriffe behalten die Formularwerte.

## 0.18.1-forschungswahl · 2026-12-16 · Sofortige Rückmeldung bei der Forschungswahl

- Das Forschungsmodal schliesst direkt bei der Auswahl; die Speicherung wird als ausstehend angezeigt.
- Bei einer abgelehnten Auswahl oder einem Verbindungsfehler erscheint die nötige Wahl erneut. Doppelte Eingaben bleiben während der Speicherung gesperrt.

## 0.18.0-hintergrund · 2026-12-16 · Computerzüge im Hintergrund

- Die Runde wird im Hintergrund verarbeitet; Karte, Spielmenü und lesende Ortsansichten bleiben bedienbar.
- KI-Teilschritte teilen sich eine Anfrage und übertragen die vollständige Ansicht erst am Ende. Gespeicherte Prüfpunkte und sichere Wiederholungen bleiben erhalten.
- Eine kleine Statusanzeige ersetzt die bisherige Warte-Meldung. Neue Spielzüge werden nach dem verbindlichen Rundenabschluss freigegeben.

## 0.17.2-ortsauftraege · 2026-12-16 · Ortsansicht per Doppelklick und sichtbarer Auftragsfortschritt

- Ein Doppelklick auf einen eigenen Ort öffnet seine Ansicht, auch bei stationierten Einheiten.
- Bau- und Ausbildungsaufträge zeigen Produktionsstand, Prozent und Fortschrittsbalken; wartende und unterbrochene Aufträge sind klar gekennzeichnet.
- Die aktuelle Stufe eines örtlichen Raumstationsprojekts zeigt ebenfalls ihren Fortschritt.

## 0.17.1-einheitenaktionen · 2026-12-16 · Einheitenaktionen direkt in der Statusleiste

- Die ausgewählte eigene Einheit zeigt ihre Aktionen direkt links unter den Statusdetails.
- Die Aktionsliste folgt der aktiven Einheit und aktualisiert sich nach Befehlen; allgemeine Einstellungen bleiben in Dialogen.

## 0.17.0-performance · 2026-12-16 · Schnellere Computerzüge und Spielerbefehle

- Die KI bündelt Wegsuchen für Rohstofferschliessung und Verkehrsnetze und verwendet ihre Wissensprojektion mehrfach.
- Spieleransichten und Simulationen kopieren Spielstände ohne aufwendige JSON-Zwischenschritte; bestehende Karten werden bei Befehlen sparsamer normalisiert.
- Komprimierte Datenbankverbindungen verkürzen die Übertragung grosser Spielstände; Abfragen ohne Parameter benötigen weniger Hin- und Rückwege.
- Spielregeln, KI-Entscheidungen und gespeicherte Rundenfortsetzung bleiben erhalten.

## 0.16.2-versionsverlauf · 2026-12-16 · Versionsverlauf auf der Website

- Öffentlich lesbarer Versionsverlauf mit Sprungmarken und Markdown-Download.
- Zentrale Versionsdaten für Seitenansicht, Dokumentation und Paketversion; neue Einträge können fortlaufend ergänzt werden.

## 0.16.1-naturkuesten · 2026-12-16 · Natürlichere Küsten und korrigierte Wüstenränder

- Unregelmässige Küsten mit kleinen Einbuchtungen und sparsamen Felsgruppen, die ins Wasser ragen.
- Der zusätzliche Sandstreifen im Meer vor Wüstenküsten ist behoben; Änderungen gelten auch für bestehende Partien.

## 0.16.0-testwerkzeuge · 2026-12-16 · Cheat-Engine und reproduzierbare Testpartien

- Administratoren können eigene Testpartien mit Seed und Epoche erstellen oder reguläre Partien unverändert kopieren.
- Werkzeuge für Forschung, Wirtschaft, Städte, Einheiten, Kartenfelder, KI-Pause und Rundenläufe.
- Zwei serverseitige Prüfpunkte pro Testpartie; Testspiele bleiben dauerhaft gekennzeichnet.

## 0.15.0-zylinderwelt · 2026-12-16 · Grosse, horizontal verbundene Welt

- Neue Partien erhalten 160 × 100 Felder statt 32 × 20 – die 25-fache Fläche.
- Ost- und Westrand sind für Bewegung, Sicht, Wege und Netze verbunden; die Pole bleiben begrenzt.
- Bestehende Partien behalten ihre bisherige Karte. Das Sicherungslimit wurde auf 64 MiB erweitert.

## 0.14.2-kuesten · 2026-12-16 · Abgerundete Küstenecken

- Landvorsprünge und diagonale Buchten erhalten weichere, passende Küstenrundungen.
- Küstenecken bleiben auch in der Kartenübersicht sichtbar.

## 0.14.1-stadtnamen · 2026-12-16 · Eigene Namen für neue Städte

- Bei der Gründung können neue Städte frei benannt werden.
- Kunstnamen aus zufälligen Silben werden vorgeschlagen und lassen sich neu erzeugen.

## 0.14.0-stadtproduktion · 2026-12-16 · Bauauswahl direkt in der Stadtansicht

- Gebäude und Einheiten werden direkt in der Stadtansicht ausgewählt und nach Kategorien gegliedert.
- Baufortschritt, Warteschlange, Kosten und Unterbrechungsgründe stehen im selben Dialog.

## 0.13.2-baumeldungen · 2026-12-16 · Stadtansicht nach Bauabschluss

- Nach fertigen Gebäuden oder Einheiten öffnet sich automatisch die betreffende Stadtansicht.
- Eine Fertigmeldung erscheint auch auf der Weltkarte; mehrere betroffene Städte folgen nacheinander.

## 0.13.1-autorunden · 2026-12-16 · Kontrollierter automatischer Rundenwechsel

- Nach der letzten aktiven Einheit kann die nächste Runde automatisch beginnen.
- Nötige Entscheidungen, Meldungen, Gefahr und Benutzereingriffe halten die Automatik an.

## 0.13.0-einheitenfolge · 2026-12-16 · Automatische Einheitenaktivierung

- Freie Einheiten werden nacheinander aktiviert, sobald die Bewegung der vorherigen aufgebraucht ist.
- Warten stellt eine Einheit zurück; Escape pausiert sie bis zur nächsten Runde. Die Reihenfolge wird gespeichert.

## 0.12.2-pflichtwahl · 2026-12-16 · Notwendige Entscheidungen als Dialog

- Bei einer erforderlichen Forschungswahl öffnet sich der passende Dialog automatisch.
- Nötige Entscheidungen werden bei Laden, Rundenabschluss und dem Schliessen anderer Dialoge berücksichtigt.

## 0.12.1-siegwege · 2026-12-16 · Alle Siegwege immer aktiv

- Weltherrschaft, Wissenschaftssieg und Diplomatiesieg sind standardmässig gemeinsam aktiv.
- Ein erreichter Sieg genügt; danach ist freiwilliges Weiterspielen möglich. Die Siegwegauswahl entfällt.

## 0.12.0-dialoge · 2026-12-16 · Schlanke Statusanzeige und Overlay-Menüs

- Der linke Bereich zeigt die aktive Auswahl und die wichtigsten Reichswerte.
- Partien, Forschung, Haushalt, Diplomatie und weitere Einstellungen sind in Dialoge ausgelagert.

## 0.11.1-tastatur · 2026-12-16 · Steuerung ohne Zahlenblock

- WASD und Pfeiltasten sowie Q/E/Y/Z/C ermöglichen Bewegung in acht Richtungen.
- Tastenkürzel respektieren Dialoge und Eingabefelder; der Zahlenblock bleibt nutzbar.

## 0.11.0-c-pruefung · 2026-12-15 · Auslieferungsprüfung und Grafikdiagnose

- Saubere Upload-Pakete, Installation, Updates, Kontenschutz und Wiederherstellung wurden gezielt geprüft.
- Grafikdiagnose, Referenzszene und Exportmöglichkeiten unterstützen die manuelle Abnahme.

## 0.10.0-b-sieg · 2026-12-15 · Drei Siegwege und freiwillige Fortsetzung

- Weltherrschaft, Wissenschaftssieg mit Forschungsstation im All und Diplomatiesieg eingeführt.
- Das erste Siegergebnis bleibt gespeichert; eine Partie kann danach fortgesetzt oder archiviert werden.

## 0.9.0-b-netze · 2026-12-15 · Netzplanung und erweiterte Kartenanschlüsse

- Die KI plant Rohstofferschliessung, Verkehrsverbindungen sowie Strom- und Datennetze.
- Neue Anschlussgrafiken für Bahn, Elektrifizierung, Leitungen, Bewässerung, Kanäle und Geländeränder.

## 0.8.0-b-zukunft · 2026-12-15 · Plausible Zukunft und vollständiger Forschungsumfang

- Alle 130 Entdeckungen und acht Epochen sind spielbar.
- Zukunftsanlagen, Speicher, Agrarrobotik und weitere Gesellschafts- und Versorgungswirkungen ergänzen die Regeln.

## 0.7.0-b-information · 2026-12-15 · Informationszeitalter

- Elektrifizierte Bahn, Datennetze, moderne Seehandelsrouten und Aufklärung ergänzt.
- Stromprioritäten und zusätzliche internationale Zusammenarbeit werden berücksichtigt.

## 0.6.1-b-industrie · 2026-12-15 · Logo und Favicons

- Eigenständiges Epochalon-Logo sowie passende Browser- und Anwendungssymbole hinzugefügt.

## 0.6.0-b-industrie · 2026-12-15 · Industriezeitalter

- Kohleförderung, Stromversorgung und industrielle Entwicklung ergänzt.
- Weitere Verkehrs-, Gesundheits- und Militärwirkungen sowie passende Grafiken hinzugefügt.

## 0.5.0-b-neuzeit · 2026-12-15 · Neuzeit

- Forschung und Inhalte bis in die Neuzeit erweitert.
- Bahnverkehr, Gruppenaufträge und weitere Wirtschafts- und Gesundheitsregeln ergänzt.

## 0.4.0-b-mittelalter · 2026-12-15 · Mittelalter

- Forschungsstufen 7 und 8 aller acht Zweige, mittelalterliche Ortsbauten und Einheiten ergänzt.
- Wasseranlagen, Schleusen, Hochseeschiffe, Gelehrte, Hospital und bestätigte Diplomatie erweitert.

## 0.3.1-b-antike · 2026-12-15 · Portable Grafik- und Atlaspfade

- Der Ladefehler mit index.php/assets/networks.json wurde behoben.
- Grafiken und Atlasabhängigkeiten werden relativ zum tatsächlichen Installationsverzeichnis geladen.

## 0.3.0-b-antike · 2026-12-14 · Antike

- Forschungsstufen 5 und 6 mit Brücken, Wasserleitungen, Fähren und angeschlossenem Eisenbergbau ergänzt.
- Weitere Ortsaufträge, Spezialisten, Ärzte und militärische Versorgung eingeführt.

## 0.2.3-a-candidate · 2026-12-14 · Kamera und Kartenübersicht

- Verschieben über Blockgrenzen, stufenloser Zoom und vereinfachte Kartenübersicht überarbeitet.
- Ein reproduzierbarer grosser Grafiktest wurde vorbereitet.

## 0.2.2-a-candidate · 2026-12-14 · Grafikstart unter strenger Sicherheitsrichtlinie

- PixiJS-Start und SVG-Bildladen für die lokale, restriktive Sicherheitsrichtlinie korrigiert.
- Lokale Grafikabhängigkeiten und Referenzszene vereinheitlicht.

## 0.2.1-a-candidate · 2026-12-14 · Überarbeiteter erster Auslieferungskandidat

- Weiterer Paketstand der ersten spielbaren Etappe. Einzelne Detailänderungen sind in den erhaltenen Berichten nicht separat ausgewiesen.

## 0.2.0-a-candidate · 2026-12-14 · Erster spielbarer Auslieferungskandidat

- Browserinstallation, Konten, Speichern/Laden und ein erster Spielablauf von der Gründung bis zum Epochenwechsel.
- Frühe Forschung, Wirtschaft, Produktion, Wege, Mine, Militär und Referenzgrafik als Grundlage der weiteren Entwicklung.

## 0.1.2-dev · 2026-12-14 · Frühe Prototypüberarbeitung

- Archivierter Entwicklungsstand des ersten Prototyps. Detailänderungen sind nicht separat protokolliert.

## 0.1.1-dev · 2026-12-14 · Erste Prototypkorrekturen

- Archivierter Korrekturstand des ersten Prototyps. Detailänderungen sind nicht separat protokolliert.

## 0.1.0-dev · 2026-12-14 · Beginn des technischen Prototyps

- Erste lokale Entwicklungs- und Upload-Pakete für Epochalon angelegt.
