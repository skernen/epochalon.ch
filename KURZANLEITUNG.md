# Epochalon – Installations- und Betriebsanleitung

Aktuell: **0.51.0-nationen**. Neue Partie → Nation wählen → Stil und Beispielnamen ansehen → starten. Steinmark, Nordbund, Aurelien, Dravien, Kaledon und Helion verwenden eigene Namensregeln, aber gleiche Grundwerte. Eigene Ortsnamen bleiben möglich. Bestehende Partien behalten Namen und bisherigen Stil. Datenpflege: spiel/private/nations.php. Nach Upload Strg+F5, keine Migration.

Aktuell: **0.50.0-kartenwahl**. Orte und Ziele werden ohne sichtbare Koordinaten dargestellt. Landschaftskarten öffnen die grafische Karte; Ziel anklicken oder mit Pfeilen wählen und übernehmen. Ziehen verschiebt, Plus/Minus vergrössert/verkleinert, Esc bricht ab. Das gilt auch für Aufklärung, Arbeitslisten und Admin-Testwerkzeuge. Nach Upload Strg+F5, keine Migration.

Aktuell: **0.49.0-kampfverbaende**. Eigene Landeinheiten im 3×3-Bereich versammeln, gewünschte Zentrumeinheit auswählen → G/«Kampfverband bilden». Zunächst bis vier Mitglieder, mit Stab bis neun. Auffächern kostet Bewegung. G zeigt die Aufstellung; Richtungstasten bewegen alle gemeinsam, Wegziel gilt für ausgewähltes Mitglied. Alte Kommandos über G → «In 3×3 auffächern» umwandeln. Nach Upload Strg+F5, keine Migration.

Aktuell: **0.48.0-bereitschaft**. Einheit auswählen → «In Bereitschaft versetzen» oder Umschalt+B. Sie wird dauerhaft übersprungen, bis sichtbarer bewaffneter Feindkontakt im Sichtradius oder ein direkter Angriff sie weckt. «Bereitschaft beenden» oder neuer Bewegungsbefehl weckt manuell; Auswahl allein nicht. Laufende Aufträge enden beim Eintritt. Bei Kommandos gilt das gemeinsam. Nach Upload Strg+F5, keine Migration.

Aktuell: **0.47.0-ingame-dialoge**. Bestätigungen erscheinen im Epochalon-Stil direkt im Spiel. Folgen und Kosten lesen, Aktion bestätigen oder mit Abbrechen/Esc verwerfen. Bei verändertem Spielstand die Aktion erneut öffnen. Nach Upload Strg+F5, keine Migration.

Aktuell: **0.46.0-kommandos**. 2–4 eigene Landeinheiten auf demselben Feld sammeln, eine auswählen → Kommando bilden oder G → Mitglieder bestätigen. Mit Stabsgebäude bis acht. Danach Richtungstasten/«Hierhin ziehen» gemeinsam, Warten/Esc gemeinsam. G verwaltet, Rücktaste löst auf. Vor Angriff/Transport trennen. Nach Upload Strg+F5, keine Migration.

Aktuell: **0.45.1-escape**. Esc pausiert die aktive Einheit bis zur nächsten Runde, auch bei Schaltflächenfokus und ohne Restbewegung. Nächste Einheit beziehungsweise nächster Passagier wird aktiviert. Kontextmenüs werden zuerst geschlossen, Dialoge/Eingabefelder lösen keine Einheitspause aus. Enter bleibt Rundenwechsel. Nach Upload Strg+F5, keine Migration.

Aktuell: **0.45.0-entladen**. Beladenes Schiff/Zug auswählen → Entladen oder Umschalt+T. Passagiere steigen einzeln mit bisherigen Aktionen aus; jeweils nächster wird aktiviert. X zurückstellen, Esc pausieren, «Nächste geladene Einheit» überspringen oder «Entladen beenden». Nach Upload Strg+F5, keine Migration.

Aktuell: **0.44.0-passagier-anzeige**. Ausgewählte Passagiere werden auf Schiffen und Zügen zuoberst dargestellt. Andere Passagiere bleiben verborgen; Auswahl schifft nicht aus. Nach Upload Strg+F5, keine Migration.

Aktuell: **0.43.0-aktive-einheit**. Bei Stapeln wird die aktive Einheit auf der Karte zuoberst gezeigt. Andere eigene Einheit über linke Miniaturen auswählen. Nach Upload Strg+F5, keine Migration.

Aktuell: **0.42.0-reichsfarben**. Städte tragen Reichsfarben wie Einheiten: I blau, II rot, III gold. Fahne, Sockel und Namensschild sowie Übersichtssymbol zeigen den Besitzer. Fragezeichen bedeutet zuletzt bekannter Stand. Nach Upload Strg+F5, keine Migration.

Aktuell: **0.41.0-ki-stadtnamen**. Neu gegründete Computerstädte erhalten automatisch Kunstnamen aus Silben. Bestehende Städte behalten ihren Namen. Nach Upload Strg+F5, keine Migration.

Aktuell: **0.40.0-angriff**. Kampffähige Einheit neben fremde Stadt bewegen, links oder per Rechtsklick «Stadt angreifen» beziehungsweise «Stadt erobern» wählen. Erst nach dem letzten besiegten Verteidiger wird die Stadt übernommen. Angriff kann scheitern. Fehlende Voraussetzungen und Friedensschutz werden erklärt. Nach Upload Strg+F5, keine Migration.

Aktuell: **0.39.0-freie-einheiten**. Auch Ortswache und Garnison können ohne Heimatradius marschieren, längere Wege befolgen und in Gruppen ziehen. Gilt direkt für bestehende Partien. Garnisonsbonus in Städten bleibt erhalten. Flugzeuge nutzen weiterhin eigene Aufklärungsaufträge. Nach Upload Strg+F5, keine Migration.

Aktuell: **0.38.1-hierhin-ziehen**. Der bisherige Befehl «Gehe zu» heisst jetzt «Hierhin ziehen». Nach Upload Strg+F5, keine Migration.

Aktuell: **0.38.0-bauwahl**. Beim Starten oder Einreihen eines Bau-/Ausbildungsauftrags schliesst sich die Stadtansicht sofort. Speicherfehler öffnen sie mit aktuellem Stand und Fehlermeldung erneut. Abbrechen/Entfernen lässt die Stadt offen. Nach Upload Strg+F5, keine Migration.

Aktuell: **0.37.0-direkte-wege**. «Gehe zu» erteilt nach Auswahl des Ziels direkt den Wegauftrag. Das zusätzliche Vorschaufenster entfällt, auch bei vorgemerkten Wegen nach dem KI-Zug. Der Server prüft und speichert den Weg. Bei mehr­rundigen Wegen nachfolgende Vormerkungen neu prüfen. Nach Upload Strg+F5, keine Migration.

Aktuell: **0.36.0-landdiagonalen**. Landeinheiten dürfen diagonal über Wasserecken ziehen, wenn das Zielfeld begehbares Land ist. Gilt auch für Wegaufträge, Gruppen und die Weltnaht. Normale Geländekosten, kein Strassenbonus über eine Wasserlücke. Züge brauchen weiterhin zulässige Gleisverbindungen. Nach Upload Strg+F5, keine Migration.

Aktuell: **0.35.0-miliz-handel**. Milizen können den Heimatbereich verlassen. Bei Ankunft eines Händlers in einer anderen eigenen Stadt fragt das Spiel nach einer Handelsroute von seiner Heimatstadt. Erst «Handelsroute einrichten» verbraucht den Händler. «Später» oder Esc erhält ihn; über seine Aktionen lässt sich die Frage erneut öffnen. Märkte an beiden Orten, Verkehrsverbindung und freier ausgehender Handelsplatz sind nötig. Nach Upload Strg+F5, keine Migration. Spielstände und private Konfiguration behalten.

Aktuell: **0.34.0-einschiffen**. Landeinheit wählen und normal auf ein erreichbares eigenes Transportschiff bewegen: Klick, Richtungstaste, Ziehen oder «Gehe zu». Bei mehreren Schiffen das gewünschte auswählen. Platz und nötiger Steg bleiben Voraussetzung. Kosten am Steg 1 B, sonst Restbewegung. Nach Upload Strg+F5, keine Migration.

Aktuell: **0.33.0-ausschiffen**. Passagier auswählen und normal auf ein benachbartes Landfeld bewegen: Klick, Richtungstaste oder vom Schiffsfeld dorthin ziehen. «Ausschiffen» muss nicht vorher gewählt werden. Auch benachbartes «Gehe zu» funktioniert. Kosten wie bisher: am Steg 1 B, sonst Restbewegung. Zugpassagiere nutzen weiter Bahnhofsausgänge. Nach Upload Strg+F5, keine Migration.

Aktuell: **0.32.0-kontextwege**. Eigene Einheit auswählen → Rechtsklick auf Stadt oder Feld → «Gehe zu» → Wegvorschau bestätigen. Die gewählte Einheit bleibt erhalten, auch wenn am Ziel andere Einheiten stehen. Während KI wird der Weg vorgemerkt. Esc/Aussenklick schliesst das Menü ohne Bewegung. Nach Upload Strg+F5, keine Migration.

Aktuell: **0.31.0-stegauswahl**. «Bootssteg errichten» oder P wählen, dann eines der nummerierten Küstenfelder auf der Karte anklicken. Alternativ Ziffer 1–9 oder Zahlenblock drücken. Erst die Feldwahl vergibt den Auftrag; Esc/Abbrechen beendet die Auswahl ohne Auftrag. Es gibt nur einen Steg-Eintrag. Nach Upload Strg+F5, keine Migration.

Aktuell: **0.30.1-schiffsecken**. Schiffe dürfen diagonal über eine oder zwei angrenzende Landecken in ein passendes benachbartes Wasserfeld fahren. Das kostet 1 Bewegungspunkt; Passagiere fahren mit. Neue Wegvorschauen und Seerouten nutzen dieselbe Regel. Nach Upload Strg+F5; keine Migration und keine neue Partie nötig.

Aktuell: **0.30.0-stadtansicht**. In der Ortsübersicht unter «Gebaute Gebäude» → «Grosse Stadtansicht öffnen». Gebäude anklicken zeigt Nutzen und Stromstatus. +/− zoomen, «Ganze Stadt» passt die Szene ein. Ziehen/Scrollen verschiebt; Gebäudenamen sind abschaltbar. Rückknopf oder Esc führt zur erhaltenen Ortsübersicht. Die Darstellung ändert keine Aufträge oder Erträge. Nach Upload Strg+F5; keine Migration.

Aktuell: **0.29.1-einheitenfokus**. Mit Pos1 oder «Zur Einheit» im Kopfbereich springst du zur ausgewählten eigenen Einheit. Bei Ortsauswahl/fehlender Auswahl wird die erste offene Einheit gewählt. Zoom bleibt erhalten; keine Bewegung und keine Serveranfrage. In Dialogen/Textfeldern ist das Kartenkürzel ausgesetzt. Nach Upload Strg+F5, keine Migration.

Aktuell: **0.29.0-tasten**. Die Schaltflächen der aktiven Einheit zeigen Tastenkürzel. Leertaste öffnet alle angebotenen Aktionen; 1–9 wählt, Bild auf/ab blättert. Wichtige Kürzel: B gründen, R Weg, F Acker, I Bewässerung, M Mine/Steinbruch, P Steg, T Transport, U aufwerten, Entf auflösen (mit Bestätigung), Rücktaste Auftrag abbrechen. Vollständige Belegung unter Hilfe → Spielablauf. In Dialogen/Textfeldern gelten keine Kartenkürzel. Nach Upload Strg+F5, keine zusätzliche Migration. Die grosse Stadtansicht bleibt zurückgestellt.

Aktuell: **0.28.0-berater**. Forschungsauswahl und «Bauen und Ausbilden» zeigen einen begründeten Beraterhinweis und markieren die vorgeschlagene Option. «Weitere Stimmen» klappt andere Fachperspektiven auf. Du entscheidest weiterhin selbst; der Rat löst nichts aus. Sprecher wechseln bei neuen Entscheidungen möglichst ausgeglichen. Verteilung wird im selben Browser pro Partie gespeichert. Nach Upload Strg+F5; keine zusätzliche Migration. Die grosse Stadtansicht ist auf Wunsch zurückgestellt.

Aktuell: **0.27.0-spielhilfe**. «Hilfe» öffnet Themenreiter. Im Forschungsbaum eine Entdeckung anklicken: Voraussetzungen, direkte Folgeentwicklungen und Freischaltungen erscheinen daneben. Verlinkte Bauten und Einheiten zeigen Nutzen, Fähigkeiten und Kosten; Suchfelder erleichtern das Finden. Unter «Rohstoffe» stehen Förderung und Verbraucher. Nach vollständigem Upload Strg+F5 drücken; keine zusätzliche Migration.

Aktuell: **0.26.0-einheitenauswahl**. Bei überlagerten eigenen Einheiten und in Ortschaften erscheinen links Miniaturen aller dortigen eigenen Einheiten. Anklicken wechselt Auswahl und Aktionen. Häkchen und heller Rand kennzeichnen die Auswahl; «An Bord», «Pause» oder «Auftrag» zeigen besondere Zustände. In Städten führt die Ortsschaltfläche zurück zur Ortsauswahl. Nach Upload Strg+F5, keine zusätzliche Migration.

Aktuell: **0.25.2-baugruppen**. Die Bauliste unterscheidet nur «Einheiten» und «Bauwerke». Kategorien bestimmen weiterhin die Sortierung und können oben gefiltert werden. Nach Upload Strg+F5; keine zusätzliche Migration.

Aktuell: **0.25.1-stegbewegung**. Am Feld- oder Ortssteg kosten Ein- und Ausschiffen jeweils 1 Bewegungspunkt der transportierten Einheit. Die übrige Bewegung bleibt erhalten; danach kann sie noch weiterziehen. Die Schaltflächen zeigen «1 B». Ohne Steg wird weiterhin die gesamte Restbewegung verbraucht. Vollständiges Paket hochladen, Konfiguration erhalten und Strg+F5. Keine weitere Migration, Regeln 13 unverändert.

Aktuell: **0.25.0-kuestenstege**. Ab «Ruderboote» kann jede freie Einheit über ihre Aktionen einen Bootssteg auf einem Küstenfeld errichten, auch ohne Ortschaft. Eigenes oder benachbartes Feld wählen, eine Arbeitsrunde abwarten und danach dort einschiffen. Schiffe können benachbarte Ufer bebauen. Feldstege sind auch an fremder Küste nutzbar; der Besitzer des Felds bleibt unverändert. Ausschiffen braucht weiterhin keinen Steg. Alte Ortsstege bleiben erhalten.

Update: Wartung einschalten, eigene Sicherung herunterladen, bisheriges Paket aufbewahren. Neues Paket vollständig hochladen, private/config.php und private/mail.php erhalten, Paketprüfung durchführen und Wartung ausschalten. Mit Strg+F5 neu laden. Keine weitere DB-Migration, Regelversion 13 wird beim nächsten gültigen Spielbefehl ergänzt. Bisherige Spielstände/Sicherungen bleiben lesbar. Rückkehr zu älterem Code benötigt die Sicherung vor diesem Update.

Aktuell: **0.24.0-einheiten**. Eigene Einheit auswählen und links «Einheit auflösen» wählen, dann bestätigen. Die Einheit und ihre laufenden Aufträge verschwinden dauerhaft, ohne Erstattung. Bei Schiffen/Zügen zuerst Passagiere ausschiffen/aussteigen lassen oder separat auflösen. Fährüberfahrt erst abschliessen. Während Computerzügen wird eine bestätigte Auflösung nur für die nächste Runde vorgemerkt. Nach Bestätigung folgt die nächste freie Einheit. Vollständiges Paket hochladen, private/config.php und private/mail.php erhalten und mit Strg+F5 neu laden. Keine zusätzliche Migration.

Aktuell: **0.23.2-wiederaufnahme**. Nach dem Neuladen öffnet sich die zuletzt erfolgreich geladene aktive Partie im selben Browser wieder. Die Auswahl wird pro Konto und Spielverzeichnis gespeichert. Nicht mehr verfügbare oder archivierte Partien werden übersprungen. Ohne erlaubten Browserspeicher weiterhin manuell im Spielmenü laden. Update: Konfiguration erhalten, vollständiges Paket hochladen und Strg+F5; keine weitere Migration.

Aktuell: **0.23.1-bauliste**. Bauauswahl im Ortsdashboard als kompakte Zeilen: Name, Produktionskosten, A (Angriff), V (Verteidigung), B (Bewegung) und Bauaktion. Auf schmalen Bildschirmen horizontal scrollbar. Nach Upload mit Strg+F5 neu laden; keine weitere Migration.

Aktuell: **0.23.0-ortsdashboard**. Doppelklick auf einen eigenen Ort öffnet die neue breite Übersicht: Kennzahlen oben, Gebäude und Versorgung links, aktuelle/nächste Aufträge und durchsuchbare Bauauswahl rechts. Felder und Chronik lassen sich aufklappen. Geld und Wissen zeigen Beiträge der letzten Abrechnung, Nahrung und Produktion lokale Werte. Weitere Einstellungen bleiben über die entsprechende Schaltfläche erreichbar. Update von 0.22.0: vollständiges Paket hochladen, private/config.php und private/mail.php erhalten, mit Strg+F5 neu laden. Keine weitere Migration; Spielstände bleiben unverändert.

Aktuell: **0.22.0-passworthilfe**. «Passwort vergessen?» unter der Anmeldung führt zu `spiel/forgot.php`. Bestätigte E-Mail-Adresse eingeben; der zugestellte Link gilt 15 Minuten. Neues Passwort zweimal eingeben und bestätigen. Danach neu anmelden; alte Sitzungen und Reset-Links sind ungültig. Für Konten ohne bestätigte Adresse weiterhin den Administrator um einen Einmalcode bitten. Im Profil ist die normale Passwortänderung mit bisherigem Passwort verfügbar. Update von 0.21.0: vollständiges Paket hochladen, private/config.php und private/mail.php erhalten; keine zusätzliche DB-Migration. Von älteren Versionen zuerst die unten beschriebene Registrierungserweiterung über die Browser-Wartung ergänzen.

Aktuell: **0.21.0-registrierung**. Öffentliche Registrierung unter `spiel/register.php`; Bestätigungslink eine Stunde gültig. Zugang erst nach E-Mail-Bestätigung. Unbestätigte Anmeldungen werden nach Ablauf beim nächsten Anmelde-/Registrierungs-/Bestätigungsseitenaufruf gelöscht. Bestätigungs- und Systemmails erscheinen in Epochalon-Optik mit eingebettetem Logo und Textalternative.

**Update:** Wartung einschalten und bisherige Sicherung herunterladen. Vollständiges Paket hochladen, `private/config.php` und `private/mail.php` erhalten. Unter `spiel/maintenance.php` «Paket, Inhalt und Migrationen prüfen» ausführen: ergänzt die Registrierungstabelle, bestehende Konten/Partien bleiben erhalten. Anschliessend Wartung ausschalten. In `spiel/private/mail.php` muss `enabled` auf `true` stehen. Ergänze `'public_url' => 'https://epochalon.ch/spiel/'` mit der tatsächlichen öffentlichen Spieladresse. SMTP-Test unter Verwaltung → System-Mails; danach eigene Testregistrierung durchführen. Details in MAIL_SETUP.md. Kein neues Setup nötig. Kernschema 1, Registrierungserweiterung 1, Regeln 12. Neue Sicherungen verwenden Format 2; bisheriges Format 1 bleibt importierbar. Für Rückkehr zu älterem Programmcode die Sicherung vor dem Update aufbewahren.

Version 0.20.0-vorausplanung: Während Computerzüge im Hintergrund laufen, eigene Einheiten wählen und Befehle für die nächste Runde vormerken. Die Liste links zeigt die noch nicht ausgeführten Absichten; nach Rundenabschluss werden sie am aktuellen Stand geprüft. Entscheidungen oder Konflikte halten an, danach «Prüfen und ausführen» wählen. Wege behalten ihre Vorschau. Maximal 32 lokale Vormerkungen; beim Neuladen gehen sie verloren. Reguläre bestätigte Aufträge und KI-Prüfpunkte bleiben gespeichert. Abschlussdialoge reagieren weiterhin sofort. Regeln 12, Schema 1, kein neues Setup. Zielhosting-/Sichtprüfung: C-ABNAHME.md.

MySQL-Verbindungen verwenden automatisch ausgehandelte Kompression, sofern der PDO-MySQL-Treiber die Option anbietet. Das hilft besonders bei einer entfernten Datenbank. Sollte ein Anbieter damit keine Verbindung zulassen, kann im bestehenden Rückgabearray der geschützten spiel/private/config.php der optionale Eintrag 'db_compression' => false ergänzt werden. Zugangsdaten und übrige Einträge erhalten; kein neues Setup starten.

## Versionsverlauf ansehen und ergänzen

Öffentlich: Link «Versionsverlauf» auf der Startseite oder direkt spiel/versionen.php. Beispiel: https://example.ch/epochalon/spiel/versionen.php. Im Spiel: Spielmenü → Konto → Versionsverlauf. Die Seite funktioniert auch vor Installation und ohne Anmeldung. Der Downloadlink erzeugt denselben Stand als Markdown.

Neue Version im Entwicklungsprojekt ganz oben in spiel/private/versions.json unter releases ergänzen. Beispiel:

```json
{"version":"0.16.3-beispiel","date":"2026-12-17","title":"Kurzer Titel","changes":["Neue Funktion.","Behobener Fehler."]}
```

Vorherige Einträge erhalten; Datum im Format JJJJ-MM-TT, Versionsnummer eindeutig und neueste zuerst. Nur öffentliche Informationen eintragen. VERSIONSVERLAUF.md nicht separat bearbeiten: Sie wird beim lokalen Paketbau automatisch aus den Versionsdaten erzeugt; Paketname und Manifeste übernehmen die neueste Version. Der dynamische Markdown-Download liest dieselben Daten wie die Seite. Anschliessend das neue geprüfte Upload-Paket wie bei jedem Update per FTP übertragen. Keine Build-Schritte auf dem Webspace erforderlich. Einzelne Dateien ohne passendes Paketmanifest zu ändern führt bei der Paketprüfung zu einem beabsichtigten Integritätsfehler.

## Natürlichere Küsten

Küsten zeigen jetzt kleine Einbuchtungen und unterschiedlich verteilte Felsgruppen im Wasser. Der zusätzliche Sandstreifen vor Wüstenküsten ist behoben. Die Änderung gilt nach Upload und Neuladen auch für bestehende Partien; keine neue Partie oder Migration nötig. Bei alten Grafiken den Browser mit Strg+F5 neu laden.

## Cheat-Engine und Testpartien

Als Administrator im Spiel oben «Testwerkzeuge» öffnen. Spieler erhalten keinen Zugang. Neue Testpartie mit Name, Seed, Schwierigkeit, Weltgrösse und Start-Epoche erstellen oder eine eigene reguläre Partie unverändert kopieren. Die Kopie bzw. neue Partie ist dauerhaft als TESTPARTIE gekennzeichnet. Reguläre Partien können nicht direkt bearbeitet werden.

Im Overlay Forschung und Epochen vorbereiten, Geld/Wissen/Kultur setzen, eigene Städte bearbeiten, Gebäude hinzufügen/entfernen und einen Bau kurz vor Abschluss vorbereiten. Einheiten samt Forschung erzeugen oder eigene freie Einheiten versetzen/heilen. Kartenfelder, Vorkommen und Infrastruktur setzen, beschädigen oder entfernen; Dauersicht und KI-Pause umschalten. Land/Wasser, fremde Besetzung und nötige Heimatorte bleiben geprüft. Die normale Versorgung entscheidet weiterhin, ob Anlagen tatsächlich arbeiten.

Vor einem Versuch einen Prüfpunkt benennen und merken. Höchstens zwei pro Testpartie; überzählige zuerst entfernen. «Wiederherstellen» setzt Spielzustand, Aufträge, Wissen und Zufall zurück und erhält dabei eine neue Zustandsversion. Prüfpunkte bleiben serverseitig und sind im normalen Sicherungsformat enthalten. Für eine frühere Epoche eine neue Testpartie oder einen älteren Prüfpunkt verwenden.

Rundenlauf: 1–50 Runden wählen. Wahlweise bei Bedarf die erste verfügbare Forschung verwenden und bei Meldungen anhalten. Siegentscheidungen stoppen immer. «Anhalten» oder Dialog schliessen beendet nach dem gerade laufenden, gespeicherten Teilschritt. Bei Konflikten mit einem zweiten Tab wird der aktuelle Stand neu geladen. Kleine 32 × 20-Testwelten eignen sich für schnelle Versuche; Standardwelten und zwei vollständige Prüfpunkte benötigen mehr Datenvolumen. Vor grösseren Änderungen zusätzlich eine Gesamtsicherung aufbewahren.

## Grössere, verbundene Welt

Neue Partien starten auf 160 × 100 Feldern, der 25-fachen bisherigen Fläche. Links und rechts ist die Welt verbunden: Ein Schritt über den Westrand führt an den Ostrand und umgekehrt. Karte beliebig horizontal verschieben; Auswahl und Bewegung funktionieren auch auf den wiederholten Ansichten. Nord- und Südpol bleiben begrenzt. Bestehende Partien behalten ihre alte Grösse und Begrenzung. Für die neue Welt eine neue Partie beginnen; kein erneutes Setup und keine Schema-Migration nötig.

Die grössere Welt benötigt mehr Speicher und Übertragungsvolumen. Lokale Erzeugungs-/Rundentests stehen in TESTBERICHT.md; die tatsächlichen Hosting-Limits wie bisher im Browser prüfen. Das Sicherungsformat unterstützt neu bis zu 64 MiB. Für den Import grosser Sicherungen müssen upload_max_filesize und post_max_size im Hosting-Panel mindestens die tatsächliche Dateigrösse erlauben. Bei grossen Importen auch das PHP-Laufzeitlimit im Hosting-Panel prüfen: Der lokale Test mit acht grossen Welten benötigte rund 36 Sekunden. Exportierte Sicherungen rechtzeitig aufbewahren.

## Namen neuer Städte

Siedler auswählen und unter Einheitenaktionen «Siedlung gründen» öffnen. Im Dialog den vorgeschlagenen Kunstnamen übernehmen, mit «Neuer Namensvorschlag» ersetzen oder einen eigenen Namen eingeben (1–40 Zeichen). «Siedlung gründen» bestätigt Name und Gründung gemeinsam; «Abbrechen» oder Escape schliesst ohne Gründung. Bestehende Städtenamen bleiben erhalten.

## Produktion direkt in der Stadt

Stadtansicht öffnen: Im Bereich «Bauen und Ausbilden» eine Baukategorie wählen oder «Alle Kategorien» anzeigen. Einheiten sind nach Aufgaben und Transportart, Gebäude nach ihrem Bereich gegliedert. Jede Karte zeigt die Produktionskosten; Siedler nennen zusätzlich den Bevölkerungsbedarf. Es erscheinen nur örtlich freigegebene Aufträge.

«Bauen / ausbilden» startet bei freier Produktion einen Auftrag. «Einreihen» ergänzt die Warteschlange, soweit ihre Kapazität reicht. Aktueller Auftrag, Fortschritt, Restdauer oder Pausengrund und wartende Aufträge bleiben im Stadtmodal sichtbar und lassen sich dort abbrechen beziehungsweise entfernen. Die Anzeige wird nach Bestätigung aktualisiert. Kategorien bleiben beim Aktualisieren erhalten; Fehlermeldungen erscheinen direkt in der Stadtansicht. Bei vollem Auftragsbestand oder laufendem Raumstationsprojekt sind weitere normale Aufträge gesperrt.

## Stadt fertig gebaut

Nach einem fertigen Gebäude oder einer produzierten Einheit öffnet sich die Stadtansicht automatisch und nennt das Ergebnis. «Nächsten Bau wählen» führt direkt zur bereits integrierten Produktionsauswahl. Weitere Einstellungen sind über «Weitere Stadteinstellungen» erreichbar. Mehrere fertige Städte folgen nacheinander; Schliessen oder Esc zeigt die nächste. Danach wird wieder eine freie Einheit aktiviert. Offene andere Dialoge und notwendige Forschungs-/Siegentscheidungen werden zuerst abgeschlossen.

Auf der Karte steht die Fertigmeldung bei der Stadt; in der Übersicht erscheint ein Häkchen. Diese Markierung gilt für die zuletzt abgeschlossene Runde. Bereits angezeigte Meldungen öffnen sich beim Zoomen/Neuzeichnen nicht erneut. Die Browsersitzung merkt Bestätigungen pro Installation; ohne Browserspeicher funktioniert die Erkennung bis zum nächsten Seitenladen. Produktionsfortschritt und Chronik bleiben wie bisher serverseitig gespeichert.

## Automatischer Rundenwechsel

Nach der letzten bewegten oder für diese Runde pausierten Einheit startet nach kurzer Verzögerung automatisch genau eine nächste Runde. Danach werden freie Einheiten wieder aktiviert. Warten mit X bleibt eine Zurückstellung innerhalb derselben Runde. Ohne aktive Einheiten am Anfang einer Runde oder nach dem Laden bleibt der Rundenknopf beziehungsweise Enter nötig.

Forschung und Siegentscheidungen, offene Dialoge, neue Ereignisse oder nahe fremde Kampfeinheiten halten den automatischen Ablauf an. Ebenso stoppen neue Tastatur-/Mauseingaben, Zoom, Menüöffnung und Tab-/Fensterwechsel einen geplanten Wechsel. Eine begonnene Serverrunde wird weiterhin sicher abgeschlossen; es wird keine weitere Runde automatisch angehängt. Neue Ereignisse nach einer automatischen Runde öffnen den Bericht. Bei einer Unterbrechung über «Nächste Runde» fortfahren.

## Einheitenfolge

Freie bewegliche Einheiten werden automatisch nacheinander ausgewählt und auf der Karte zentriert. Eine Einheit bleibt aktiv, solange sie noch einen zulässigen Schritt mit ihrer Restbewegung ausführen kann. Danach folgt die nächste. Laufende Arbeits-, Weg- und Beobachtungsaufträge sowie gebundene Gruppenmitglieder und Passagiere werden dabei nicht unterbrochen. Manuelles Auswählen bleibt möglich.

X beziehungsweise Num 5 («Warten») erhält die Restbewegung und stellt die Einheit hinten an. Sie kommt vor Rundenende nochmals dran. Ist keine andere Einheit mehr offen, ist sie sofort wieder aktiv; zum Überspringen dieser Runde Esc verwenden. Escape auf der Karte beziehungsweise «Diese Runde pausieren» nimmt die Einheit bis zur nächsten Runde aus der automatischen Folge; ihre Bewegung wird nicht verbraucht. In geöffneten Dialogen schliesst Escape weiterhin nur den obersten Dialog.

Enter beziehungsweise «Nächste Runde» führt zuerst zu noch offenen Einheiten, einschliesslich wartender Einheiten. Sind alle bewegt, beauftragt oder pausiert, kann die Runde beendet werden. Nach dem letzten erfolgreich abgeschlossenen Einheitenbefehl beginnt die nächste Runde automatisch und aktiviert wieder freie Einheiten. Gibt es keine aktivierbaren Einheiten, ist der manuelle Rundenknopf nötig. Einheitenlose oder ausschliesslich beschäftigte Partien laufen nicht von selbst weiter. Warten und Pausieren werden im Spielstand und in Sicherungen erhalten. Die nächste Runde aktiviert freie Einheiten erneut.

Update: Wartung einschalten, Browser-Sicherung und altes Paket behalten, neue Dateien vollständig hochladen und prüfen, Konfiguration erhalten. Kein erneutes Setup und keine Datenbankmigration; Schema bleibt 1. Zustände und Sicherungen der Regeln 1–10 bleiben lesbar; die nächste gültige Änderung übernimmt Regel 11 mit zusätzlichen Aktivierungsmarkern. Bereits verbrauchte Bewegung wird dabei nicht wiederhergestellt. Ein Rückwechsel benötigt das alte Paket zusammen mit der Sicherung vor diesem Update.

## Pflichtentscheidungen

Fehlt ein Forschungsziel, öffnet sich die Auswahl beim Spielstart/Laden und nach dem Forschungsabschluss automatisch. Wähle eine angebotene Entdeckung; bei erfolgreicher Übernahme schliesst sich der Dialog. Nach einem Sieg erscheint zuerst die Entscheidung zum freiwilligen Weiterspielen oder Archivieren. Geschlossene Pflichtdialoge öffnen sich beim nächsten Rundenversuch wieder. Ein noch offener Detaildialog behält seine Eingaben; die Forschungswahl folgt beim Schliessen. Während gespeicherter KI-Züge und nach Abschluss aller Entdeckungen erscheint keine Forschungswahl.

## Bedienung

Links stehen nur Statuswerte des Reichs und der aktuellen Auswahl. «Jahr seit Spielbeginn» zählt vorläufig die gespeicherten Runden, ohne historische Datierung.

In der Kopfzeile öffnet «Spielmenü» die Bereiche Partien, Neue Partie, Forschung, Haushalt, Diplomatie, Siegwege, Rundenbericht, Darstellung und Konto. Neue Partien werden automatisch gespeichert. «Forschung wählen» führt direkt zur verfügbaren Forschung. «Einheitenaktionen» beziehungsweise «Ortsverwaltung» öffnen die Befehle der aktuellen Auswahl. Dort lassen sich beispielsweise Siedlungen gründen, Infrastruktur planen und Bauaufträge vergeben. Die illustrierte Ortsansicht öffnet sich zusätzlich darüber. «Schliessen» oder Escape schliesst jeweils die oberste Dialogebene. Spieltasten sind bei geöffneten Dialogen gesperrt. Die nächste Runde startet über die Kopfzeile oder Enter auf der Karte.

Darstellungsoptionen, reduzierte Bewegung, Raster und PNG-Aufnahmen befinden sich unter Spielmenü → Darstellung. Profil, Verwaltung und Abmeldung liegen unter Konto.

## Update 0.12.1: feste Siegwege

Weltherrschaft, Wissenschaftssieg und Diplomatiesieg gelten gleichzeitig. Ein Siegweg genügt; weitere müssen nicht mehr erfüllt werden. Alte Spielstände und Sicherungen bleiben lesbar. Beim Laden werden alle drei Siegwege angezeigt; der nächste gültige Befehl übernimmt Regelversion 10 in den gespeicherten Zustand. Ergebnis, gewählte Fortsetzung, Stimmen und Raumstationsfortschritt bleiben erhalten. Keine rückwirkende Siegervergabe beim blossen Laden: Prüfung beim nächsten Rundenabschluss. Wartung einschalten, Browser-Sicherung und altes Paket aufbewahren, vollständig hochladen, Konfiguration erhalten und Paket im Browser prüfen. Kein erneutes Setup, kein SQL-Import und keine Datenbankmigration. Eine Rückkehr zu älterem Code benötigt das alte Paket und die Sicherung vor diesem Update.

## Upload und Voraussetzungen

Das ZIP vollständig entpacken und seinen Inhalt per FTPS/SFTP oder Hosting-Dateimanager in das Zielverzeichnis laden. ZIP und Ordner dist/upload-C-ZEITSTEMPEL enthalten dieselben Dateien. Die öffentliche index.html bleibt eigenständig mit Entwicklungsstart Q1 2027; das Spiel liegt in spiel/. Beispiel: https://example.ch/spiel/setup.php oder https://example.ch/test/spiel/setup.php. Kein URL-Rewriting nötig.

Benötigt: HTTPS, unterstütztes PHP ab 8.2 mit PDO MySQL, cURL, JSON und Sitzungen; MySQL/InnoDB/utf8mb4 und Datenbankzugang aus dem Hosting-Panel. Optional SMTP: OpenSSL und erlaubter ausgehender SMTP-Zugriff. Nur spiel/private/ benötigt Schreibrechte; Code und Grafiken sollen schreibgeschützt sein. Kein Terminal, Composer, SQL-Import, Build, Cronjob oder CDN nötig. Paketgrössen stehen im Abschlussbericht; zusätzlich Platz für PHP-Sitzungen, DB, Prüfpunkte und Sicherungskopien vorsehen.

Lokal geprüft: Apache 2.4.58, PHP 8.2.12, MySQL 8.0.42 unter Windows. Zielhosting mit HTTPS, Rechten, Speicher-, Laufzeit- und Uploadlimits separat prüfen. GD und ZIP sind nur lokale Entwicklungswerkzeuge.

## Erstinstallation

1. Leere Datenbank und Benutzer im Hosting-Panel anlegen. Benötigt werden CREATE, SELECT, INSERT, UPDATE und DELETE sowie verbindungsgebundene MySQL-Sperren (GET_LOCK).
2. spiel/private/protection-test.txt im Browser aufrufen: erwartet HTTP 403. Wird epochalon-protection-probe-v1 angezeigt, keine Geheimnisse speichern! Apache braucht AllowOverride für die mitgelieferte .htaccess, IIS die web.config. Über Hosting-Panel den Webzugriff auf private/ sperren oder Hoster kontaktieren.
3. spiel/setup.php öffnen. Einmalnachweis erzeugen und die angezeigte Datei mit genau dem angezeigten Inhalt per FTP nach spiel/private/ laden. Im selben Browser prüfen lassen. Gültig 15 Minuten; nach Prüfung gelöscht.
4. Paket und Umgebung prüfen. Anschliessend Host, Port, DB-Name, Benutzer, Passwort und optional Präfix eintragen. Der Assistent testet die Verbindung und speichert config.php atomar; vorhandene Konfiguration wird nicht überschrieben. Präfix: Kleinbuchstabe am Anfang, insgesamt höchstens 16 Kleinbuchstaben, Ziffern oder Unterstriche. Keine Zugangsdaten in URLs oder Supportmeldungen.
5. Eigenen Administratornamen und Passwort wählen, Installation starten und neun kurze Schritte im Browser fortsetzen. Passwort: 12–72 UTF-8-Bytes, keine Standardzugänge. Bei Abbruch erneut öffnen; nach Sitzungsablauf zuerst neuen FTP-Nachweis durchführen. config.php, setup-state.json und bestehende Tabellen erhalten. Ohne passenden Prüfpunkt wird keine bestehende Installation übernommen.
6. spiel/index.php öffnen und anmelden. Neue Partie wählen, Siedler auswählen, Siedlung gründen und Forschung wählen. Erst kleine Umgebung sichtbar; weitere Gebiete beim Erkunden aufdecken. Runden per Enter/Schaltfläche, Bewegung mit W/A/S/D oder Pfeiltasten; Diagonalen mit Q (NW), E (NO), Y oder Z (SW) und C (SO). X stellt zurück; Esc pausiert auf der Karte bis zur nächsten Runde. Alternativ Ziffernblock oder Maus, Num 5 wartet. Spieltasten sind in Dialogen, Eingabefeldern und auf fokussierten Schaltflächen/Links ausgesetzt. Ab T Arbeitstrupp, ab L2 Acker, ab B3 Strasse, ab H3 Kupfermine. Zur Nutzung muss die Mine mit dem Ort durch eigene Strassen verbunden sein.

Nach Installation bleibt Setup dauerhaft gesperrt. Die vorhandene lokale DB-Konfiguration ist erhalten; in frischen Paketen sind keine konkreten DB-/SMTP-Daten enthalten.

## Konten und Passwortverlust

Verwaltung → Konten verwalten: Spieler anlegen, Rollen ändern, sperren/entsperren und Sitzungen widerrufen. Registrierung bleibt geschlossen. Der letzte aktive Administrator ist geschützt. Profiländerungen verlangen aktuelles Passwort; andere Sitzungen verlieren ihre Gültigkeit. Auch Administratoren erhalten kein Spielrecht in fremden Partien. Eigene Partien lassen sich archivieren und wieder aktivieren.

Passwort vergessen: Administrator prüft die Identität, öffnet Verwaltung → Passwortreset, bestätigt mit seinem Passwort und gibt den einmal angezeigten Code vertraulich weiter. Unter spiel/reset.php zusammen mit Kontoname und neuem Passwort einlösen. Code gilt 15 Minuten, wird nur als Hash gespeichert und ist einmal verwendbar. Kein Mailserver erforderlich.

Letzter Administrator ausgesperrt: ursprüngliche private/config.php nötigenfalls aus eigener Sicherung zurückspielen, spiel/recover.php öffnen, neuen FTP-Besitznachweis durchführen und vorhandenen Administratornamen plus neues Passwort angeben. Es wird kein neues Konto angelegt. Alle Sitzungen werden widerrufen, Vorgang protokolliert und Setup bleibt gesperrt.

## System-Mails

PHPMailer ist lokal gebündelt. spiel/mail.example.php per FTP als spiel/private/mail.php kopieren und SMTP-Daten selbst eintragen. Verschlüsselung starttls oder smtps; enabled erst danach aktivieren. Verwaltung → System-Mails bietet eine Testmail mit erneuter Passwortbestätigung. Details: MAIL_SETUP.md. Mail ist optional; ohne Konfiguration bleibt das Spiel nutzbar.

## Sicherung, Aktualisierung und Wiederherstellung

Vor Update Wartung in spiel/admin.php einschalten. Unter Verwaltung → Sichern und wiederherstellen mit aktuellem Administratorpasswort die eigene JSON-Sicherung herunterladen. Sie enthält Konten mit Passwort-Hashes und Partien: vertraulich ausserhalb des Webspace aufbewahren. Bisheriges vollständiges Paket und private/config.php, mail.php, installed.json sowie setup-state.json separat per FTP sichern.

Neue Code-/Grafikdateien vollständig hochladen. Dauerhafte Konfiguration, lokale Prüfpunkte und Nutzerdaten niemals überschreiben. spiel/maintenance.php bleibt der Wartungseinstieg: anmelden, Paket/Inhalt/Migrationen prüfen. Diese Fassung verwendet Schema 1 und benötigt kein Schema-Upgrade; unbekannte Versionen werden abgewiesen. Bei Fehlern Wartung behalten, vorheriges Paket zurückladen und eigene Sicherung wiederherstellen. Erst nach Prüfung Wartung unter Verwaltung ausschalten.

Wiederherstellung unter spiel/backup.php: aktuelle Sicherung anlegen, eigene Epochalon-JSON-Datei wählen, aktuelles Administratorpasswort und WIEDERHERSTELLEN eingeben. Integrität, Format, Referenzen und Version werden vor dem Überschreiben geprüft. Höchstens 20 MiB; PHP post_max_size und upload_max_filesize im Hosting-Panel entsprechend einstellen. Keine fremden SQL-/PHP-Dateien ausführbar. Bei Erfolg sind alte Sitzungen ungültig, Wartung bleibt aktiv. Mit Zugang aus der Sicherung neu anmelden, Paket/Partie prüfen, dann Wartung ausschalten.

Für Wiederherstellung in separatem Unterordner zuerst eine frische Installation mit eigenem DB-Präfix durchführen, dort anmelden und die Sicherung importieren. Konfiguration und SMTP-Daten werden nicht aus der Sicherung übernommen. Ein solcher getrennter Import mit Fortsetzung derselben Partie wurde automatisiert geprüft.

## Paketprüfung und Hilfe

private/package-manifest.json mit hochladen. Browserprüfung kontrolliert Grösse/SHA-256, Grafiken und vollständige Forschungsdaten. Bei Übertragungsfehlern Dateien aus demselben Paket erneut hochladen. Prüfsummen sind keine Herausgebersignatur. Nur vertrauenswürdige Pakete einsetzen.

Spielhilfe in der Weltkarte enthält alle 130 aktiven Entdeckungen mit Wirkungen und Voraussetzungen. Grafiktest: spiel/referenz.html; Kontaktansicht: spiel/kontakt.php. Grenzen und offene Abnahmen: ENTWICKLUNGSSTAND.md und TESTBERICHT.md.


## Bei Grafikstartfehlern

Version 0.2.1 enthält die CSP-Kompatibilität für PixiJS und Bildladen ohne Blob-Worker. Nach Upload der vollständigen neuen Dateien mit Strg+F5 neu laden. Die lokale Installation ist bereits korrigiert. Für die unsafe-eval-Meldung ist keine WebGL-Umstellung nötig. Keine DB-Migration erforderlich; config.php und mail.php erhalten.


Version 0.2.2 behebt zusätzlich den EncodingError bei Rohstoff-SVGs durch direkte lokale Bilddekodierung. Nach Update mit Strg+F5 neu laden. DB- und Mail-Konfiguration erhalten; keine Migration erforderlich.

Version 0.2.3 aktualisiert sichtbare Kartenblöcke bereits während des Ziehens und vereinfacht die grosse Übersicht. Vollständiges Paket hochladen und mit Strg+F5 neu laden. Keine Datenbankmigration. Der Stand bleibt bis zur visuellen und Leistungsabnahme als A-Kandidat gekennzeichnet.

## Update auf 0.3.0-b-antike

Vorher Wartung einschalten, eine Browser-Sicherung exportieren und bisheriges Paket aufbewahren. Neues vollständiges Paket hochladen, config.php und mail.php erhalten, im stabilen Wartungseinstieg prüfen. Kein Datenbankschemawechsel und keine erneute Installation. Mit Strg+F5 neu laden. Bestehende Spielstände werden beim nächsten gültigen Spielbefehl auf Regelversion 2 ergänzt; alte Sicherungen bleiben importierbar. Das vorherige Paket kann Spielstände mit Regelversion 2 nicht lesen. Für Rückkehr das alte Paket und die Sicherung vor diesem Update gemeinsam verwenden.

Neue Spielmöglichkeiten: H5 erschliesst Eisen mit einem Bergwerk und realem Strassenanschluss. Schmiede und Berufssoldaten benötigen angeschlossenes Eisen. B5 baut Brücken auf Flussfeldern, B6 legt Wasserleitungen vom Ort zur Quelle. Das angeschlossene Brunnenhaus erweitert Wohnraum. Mit V5 an zwei eigenen Fähranlegern einen Arbeitstrupp auswählen und eine Fährlinie über höchstens drei erkundete Wasserfelder beauftragen. Überfahrten dauern eine Runde und werden gespeichert; die Wegplanung berücksichtigt bestehende Fähren. Das Rathaus erlaubt drei Bauaufträge insgesamt und zwei Handwerker. Einen Arzt im eigenen Ort dauerhaft niederlassen: einmalig +2 Gesundheit, vorläufig höchstens ein Arzt pro Ort. Leuchttürme beobachten nahe Wasserfelder dauerhaft.

Weitere B-Inhalte folgen gemäss B-FAHRPLAN.md; der Paketstand ist keine vollständige Abnahme von A oder B. Neue Installation beginnt weiterhin mit spiel/setup.php, bestehende mit spiel/index.php.

## Bei JSON-Ladefehler unter index.php/assets/

Version 0.3.1 korrigiert die gemeinsame Pixi-Basisadresse. Das vollständige neue Paket hochladen, DB- und Mail-Konfiguration erhalten, anschliessend spiel/index.php mit Strg+F5 neu laden. Netzwerkatlas und Grafiken werden nun aus spiel/assets/ geladen. Keine Datenbankmigration oder neue Installation erforderlich. Lokal sind die Dateien bereits korrigiert.

## Update auf 0.4.0-b-mittelalter

Wartung einschalten, Browser-Sicherung exportieren und bisheriges Paket aufbewahren. Neues Paket vollständig hochladen, config.php und mail.php erhalten, im Wartungseinstieg prüfen und mit Strg+F5 neu laden. Kein Datenbankschemawechsel, keine erneute Installation. Bestehende Zustände werden beim nächsten gültigen Spielbefehl auf Regelversion 3 ergänzt. Rückkehr zu altem Code benötigt den Datenstand der Sicherung vor dem Update.

Neue Bedienung: Mühlkanäle und Kanalisation als zusammenhängende eigene Anlagen zur Wasserquelle bauen. Wassermühlen werden erst mit Mühlkanal angeboten. Schleusen können vom Ufer über die entsprechend beschriftete Aktion am benachbarten Gewässer errichtet werden. Kartografenschiffe erkunden weiter, Hochseesegler transportieren vier Einheiten über Ozeane, Patrouillenschiffe können kämpfen. Hospital, Marinestützpunkt und Akademie verbessern Versorgung/Ausbildung.

Einen Gelehrten im eigenen Ort auswählen und dauerhaft niederlassen (vorläufig höchstens einer pro Ort). Universität, Druckerei und Bank wirken automatisch; Rundungsreste bleiben beim Speichern erhalten. Ortsansicht zeigt die letzte Abrechnung und den aktuellen Wasser-/Abwasseranschluss.

Für Diplomatie einen Gesandten neben einen sichtbaren fremden Ort führen und Botschaft anbieten. Bis zur Antwort ist er reserviert. Eingehende Angebote erscheinen im Diplomatiebereich; Annehmen oder Ablehnen wählen. Nach Annahme wird der Gesandte verbraucht und Angriffe zwischen Partnern sind ausgesetzt. Bei zwei bekannten Märkten mit realem Landweg ein Handelsabkommen im eigenen Ort anbieten. Beide Seiten müssen zustimmen. Bei Wegeunterbruch pausiert der Ertrag. Botschaft auflösen beendet auch die zugehörigen Handelsabkommen und hebt den Schutz vor Angriffen auf.

Visuelle Beurteilung und Zielhosting-Prüfung erfolgen manuell durch den Betreiber. Funktionaler Restumfang von B steht in B-FAHRPLAN.md. Einstieg bleibt spiel/setup.php für neue und spiel/index.php für bestehende Installationen. Keine Veröffentlichung wurde vorgenommen.

## Update auf 0.5.0-b-neuzeit

Wartung einschalten, Browser-Sicherung exportieren und bisheriges Paket aufbewahren. Neues Paket vollständig hochladen; private/config.php und gegebenenfalls private/mail.php erhalten. Stabiler Wartungseinstieg: spiel/admin.php. Paket prüfen und mit Strg+F5 neu laden. Kein Schemawechsel, keine Neuinstallation. Zustände und Sicherungen der Regelversionen 1–3 bleiben lesbar; der nächste gültige Befehl ergänzt Regelversion 4. Älterer Code kann neue Zustände nicht lesen. Zur Rückkehr altes Paket und Sicherung vor dem Update gemeinsam verwenden. Die früheren Updateabschnitte dokumentieren die Vorgängerversionen.

## Update auf 0.6.0-b-industrie

Wartung einschalten, Browser-Sicherung exportieren und bisheriges Paket aufbewahren. Neues vollständiges Paket hochladen; private/config.php und gegebenenfalls private/mail.php erhalten. Stabiler Wartungseinstieg: spiel/admin.php. Paket prüfen und mit Strg+F5 neu laden. Kein Schemawechsel, keine Neuinstallation. Alte Zustände und Sicherungen der Regelversionen 1–4 bleiben importierbar. Der nächste gültige Spielbefehl ergänzt Regelversion 5 und rechnet Restbewegung genau einmal von Halb- auf Sechstelpunkte um. Eine Rückkehr zu älterem Code braucht das alte Paket und die Sicherung vor dem Update. Frühere Updateabschnitte sind Versionshistorie.

## Update auf 0.7.0-b-information

Wartung einschalten, Browser-Sicherung exportieren und bisheriges Paket aufbewahren. Neues vollständiges Paket hochladen, private/config.php und gegebenenfalls private/mail.php erhalten. Stabiler Einstieg: spiel/admin.php. Paket prüfen und mit Strg+F5 neu laden. Schema bleibt 1, keine Neuinstallation. Zustände/Sicherungen der Regelversionen 1–5 bleiben lesbar, nächste gültige Änderung ergänzt Version 6. Restbewegung wird dabei nicht erneut skaliert. Rückkehr zu älterem Code braucht altes Paket und Sicherung vor dem Update. Stromprioritäten, Seehandelsreste, Aufklärungsrunden und temporäre Sicht werden mitgespeichert.

## Siegwege und Weiterspielen · 0.10.0

Weltherrschaft, Wissenschaftssieg und Diplomatiesieg sind immer aktiv und können nicht ausgewählt oder ausgeschaltet werden. Sobald eine dieser Bedingungen erfüllt ist, gewinnt die betreffende Zivilisation. Danach ist freiwilliges Weiterspielen möglich.

Weltherrschaft: Keine fremde Zivilisation besitzt noch Orte oder Siedler. Wissenschaft: alle Entdeckungen erforschen und in einem freien eigenen Ort mit versorgtem autonomem Labor die Forschungsstation im All bauen. Vier Stufen kosten zusammen 600 Produktion. Das Projekt nutzt die gesamte Ortsproduktion; normale Bauten sind gesperrt. Pausieren erhält Fortschritt, ein Ortswechsel verwirft nur den Fortschritt der laufenden Stufe. Fehlende Versorgung pausiert automatisch.

Diplomatie: G12 und Konferenzzentrum, aktive Botschaften mit allen verbliebenen Zivilisationen über zehn Runden; dann Weltgemeinschaft unter eigener Führung beantragen. Jede Zivilisation muss ausdrücklich zustimmen. Ein vorübergehender Konferenzpakt genügt nicht. Die angenommene Gemeinschaft verhindert dauerhaft gegenseitige Angriffe. Voraussetzungen, Stimmen und Fristen stehen in der Siegübersicht.

Siege werden am vollständigen Rundenabschluss gemeldet. Danach «Freiwillig weiterspielen» oder «Partie abschliessen und archivieren» wählen. Die Entscheidung und das erste Siegergebnis bleiben gespeichert und in Sicherungen erhalten. Esc schliesst nur den Dialog; die Entscheidung bleibt in der Siegübersicht verfügbar. Archivierte Partien können wieder geöffnet werden.

Update: Wartung und Browser-Sicherung wie oben; Konfiguration erhalten. Kein neues Schema und kein erneutes Setup. Alte Partien erhalten die drei Siegwege ohne rückwirkenden Sieg, Prüfung ab nächstem Rundenabschluss. Nach vollständigem Upload Strg+F5. Vor Rückkehr zu älterem Code die Sicherung vor diesem Update verwenden.

## Abnahme C und Grafikprüfung · 0.11.0

Die automatische Prüfung verwendet ein echtes entpacktes Upload-ZIP. C-ABNAHME.md enthält die noch offenen manuellen Schritte für das Zielhosting. Nach Update mit Strg+F5 neu laden. Unter Verwaltung Wartung ausdrücklich einschalten beziehungsweise «Wartung geprüft ausschalten» wählen; wiederholtes Senden schaltet nicht zurück. Freigabe bleibt bei unvollständigem Paket, unbekanntem Schema oder unwirksamem Webschutz gesperrt. Datei- und DB-Sperren verhindern parallele Wartung. Kein neues Datenbankschema.

Als Administrator Verwaltung → Grafik- und Leistungstest öffnen (spiel/graphics.php). Die vollständig sichtbare 200 × 120-Testwelt ist nicht gespeichert und verschickt keine Spielbefehle. Gerät eintragen, Tab im Vordergrund lassen, Bildzeiten messen und JSON-Bericht speichern. PHP-Testwelt mindestens 128M memory_limit; lokale Messung rund 64 MiB Spitze. Diese Werte sind keine Speicherzusage für beliebige grosse Partien. Heap-/Texturwerte im Browserbericht sind nur soweit verfügbar beziehungsweise Schätzungen.

Für die sechs Kartenaufnahmen: Referenzszene spiel/referenz.html und eine tatsächliche eigene Testpartie jeweils bei 32, 128 und 256 Pixeln je Feld über «Ansicht als PNG speichern» exportieren. Ausschnitt mit der Maus verschieben; die normale Spielkarte bietet dafür den Abschnitt «Kartenaufnahme». Aufnahmen enthalten den sichtbaren Kartenausschnitt. Grafikdiagnose und Referenz verwenden lokale gebündelte Dateien; keine Bilddienste oder Entwicklungsordner nötig.

Die neue Paketprüfung verhindert keine Fehler des Zielhostings: HTTPS/Zertifikat, private/ HTTP 403, nur private/ schreibbar, unterstütztes PHP, PDO MySQL/InnoDB/utf8mb4 und Sperren dort selbst prüfen. Für Sicherungen bis 20 MiB upload_max_filesize entsprechend und post_max_size mit zusätzlicher Reserve einstellen. Platz für aktuelles und vorheriges Paket sowie Daten/Sicherungen vorsehen. Kein realer Mailversand oder Veröffentlichung wurde durchgeführt.
