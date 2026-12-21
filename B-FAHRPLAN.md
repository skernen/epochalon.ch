## Stand 0.16.2-versionsverlauf · 2026-12-16

Öffentlicher, zentral erweiterbarer Versionsverlauf mit Markdown-Download und automatischer Paketversionspflege. Neue Arbeitsschritte künftig als neuen Eintrag ergänzen. Balance, KI-Verfeinerung sowie visuelle und Zielhosting-Abnahme bleiben offen.

## Stand 0.16.1-naturkuesten · 2026-12-16

Unregelmässige Küsten mit sparsamen Felsgruppen und passenden Wasserhälften; fehlerhafter Sandübergang auf Meer beseitigt. Reine Darstellungsänderung, wirksam in bestehenden Partien. Balance, weitere KI-Verfeinerung sowie visuelle/Zielhosting-Abnahme bleiben offen.

## Stand 0.16.0-testwerkzeuge · 2026-12-16

Cheat-Engine für reproduzierbare Epochen-, Zustands- und Verlaufstests implementiert. Nur eigene gekennzeichnete Admin-Testpartien; sichere Kopien, Prüfpunkte, Rundenläufe und Audit. Keine Migration. Werkzeuge erleichtern die weiterhin offenen Balance-, KI-, visuellen und Zielhostingprüfungen; sie sind kein Beleg einer abschliessenden Balance.

## Stand 0.15.0-zylinderwelt · 2026-12-16

Neue Welt 160 × 100, horizontal verbunden. Regeln 12, Schema 1. Bestehende begrenzte Partien erhalten ihre Ausmasse/Topologie. Nahtübergang für Serverregeln, KI, Netzanschlüsse und interaktive Darstellung umgesetzt. Weiter offen: allgemeine Balance für längere Wege und grössere Welt, weitere KI-Verfeinerung, visuelle Browser-/Leistungs- und Zielhosting-Abnahme.

## Stand 0.14.2-kuesten · 2026-12-16

Küstenecken und diagonale Buchten abgerundet, Quellgrafiken/Atlanten aktualisiert, auch in der Kartenübersicht sichtbar. Keine Änderung von Spielregeln oder Speicherung. Balance, weitere KI-Verfeinerung und visuelle/Zielhosting-Abnahme bleiben offen.

## Stand 0.14.1-stadtnamen · 2026-12-16

Neue Städte sind bei Gründung frei benennbar, mit erneut erzeugbaren Kunstnamen aus zufälligen Silben. Serverseitige Prüfung und Speicherung im bisherigen Gründungsbefehl. Regeln 11, Schema 1; keine Migration. Allgemeine Balance, KI-Verfeinerung sowie visuelle und Zielhosting-Abnahme bleiben offen.

## Stand 0.14.0-stadtproduktion · 2026-12-16

Kategorisierte Produktion ist in die Stadtansicht integriert. Bestehende Ortsbefehle, Baufortschritt und Warteschlange bleiben serverseitig verbindlich. Oberflächen-/Kategorienprüfungen bestanden. Regelversion 11, Schema 1; keine neue Migration. Allgemeine Balance, weitergehende KI-Verfeinerung und visuelle/Zielhosting-Abnahme bleiben offen.

## Stand 0.13.0-einheitenfolge · 2026-12-16

Automatische eigene Einheitenfolge, Zurückstellen mit erhaltener Bewegung und Escape-Pause bis zur nächsten Runde sind implementiert. Persistenz, Wiederherstellung, Versions-/Eigentumsschutz und normale Oberflächenabläufe geprüft. Regeln 11, Schema 1. Allgemeine Balance, weitergehende KI-Verfeinerung und visuelle/Zielhosting-Abnahme bleiben offen.

## Stand 0.12.1-siegwege · 2026-12-16

Alle drei Siegwege sind feste Bestandteile jeder Partie; eine Auswahl ist entfernt. Es genügt ein erreichter Sieg. Freiwillige Fortsetzung bleibt erhalten. Regelversion 10, Schema 1, Inhalte und Grafiken unverändert. Automatische Umstellung alter Zustände/Sicherungen und neue Upload-HTTP-Prüfung bestanden. Allgemeine Balance, weitergehende KI-Verfeinerung und manuelle visuelle/Zielhosting-Abnahme bleiben wie bisher offen.

# Etappe B · 0.11.0-c-pruefung

Alle 130 Entdeckungen, 163 Originalfreischaltungen und 60 Ablösungen sind implementiert. Sieben zusätzliche Fördervarianten ergeben 170 Regeln. Acht Epochen, 1133 Spielmotive, Regelversion 9, unverändert Schema 1. Nach Forschungsende läuft das Spiel weiter.

## Auslieferungsprüfung C

Automatisierter lokaler Paket-/Betriebsnachweis: 201 HTTP-Prüfungen direkt aus entpacktem Upload-ZIP, exakte Datei-/Asset-/Referenzprüfung und gesicherter Wartungseinstieg. Spielregeln 9 und Schema 1 unverändert. Manuelle Sicht-/Bedienungs-/Leistungs- und Zielhosting-Abnahme gemäss C-ABNAHME.md bleibt offen. C ist noch nicht vollständig abgenommen.

## Siege und Fortsetzung

Weltherrschaft, Wissenschaft mit bemannter Forschungsstation im All und ausdrückliche einstimmige Weltgemeinschaft sind umgesetzt. Siegwege bei neuer Partie einzeln wählbar, alle drei standardmässig aktiv. Nach Ergebnis abschliessen/archivieren oder freiwillig weiterspielen; erster Sieger bleibt gespeichert. Forschung allein und normale Konferenzabkommen sind kein Sieg. Bedienung, Voraussetzungen und Projektkosten stehen in der Spielhilfe und KURZANLEITUNG.md. 62 neue Regel-, 17 Oberflächen- und 172 HTTP-Prüfungen bestanden. Seed 2027, Einsteiger, zwei KI-Gegner: 130 Entdeckungen bis Runde 248, Projektstart 253, bemannte Raumstation und Wissenschaftssieg Runde 266, freiwillige Fortsetzung bis Runde 268.

## Im vorausgegangenen Netzausbau geschlossen

- Grundlegende strategische KI-Netzplanung: eigene bekannte Landkorridore, fehlende Eisen-/Kohle-/Kupferquellen und Rohstoffe blockierter Bauaufträge. Strassen und Brücken zuerst; Bahn, Strom, Daten und elektrische Gleise folgen bei nutzbaren Voraussetzungen.
- Baustellen werden zwischen Arbeitern reserviert; laufende Wege bleiben bestehen. Planung verwendet sichtbare oder zuletzt bekannte Felder, meidet fremde/unbekannte Korridore und prüft echte Aufträge am Ziel erneut.
- Zusätzliche Arbeiter gelangen per Zug oder Schiff zu eigenen Orten ohne Arbeiter. Der einzige örtliche Arbeiter wird nicht exportiert. Ein gespeichertes Transportziel steuert Aussteigen und Fortsetzung; bei Verlust des Ziels sucht die KI einen sicheren eigenen Ort. Händler bewegen sich zu verbundenen Märkten und richten normale Handelsrouten ein.
- Bauliche Prioritäten berücksichtigen Nahrung, Wohnraum, Energie und Netzknoten. Unnütze Zugproduktion ohne erreichbaren zweiten Bahnhof entfällt; Flugzeugzahl ist begrenzt. Schutzverbände fahren zu entfernten bekannten Schäden.
- 624 Anschluss-/Randgrafiken für Schiene/Elektrifizierung, Strom, Daten, Bewässerung, Kanäle, diagonale Küstenecken und Sand-/Schneeränder. Neun gemalte Landschaftsformen ergänzen die Karte. Pixel-/Atlas-/Topologietests statt unbelegter visueller Browserabnahme.
- Dijkstra-Wegsuche verwendet eine Prioritätswarteschlange. Darstellungs- und Betriebsregeln bleiben serverseitig; Kamerabewegung erzeugt keine Serveranfragen.

## Fortgeltende Systeme

Rohstoffzugang gilt pro realem Verbrauchernetz, auch über nutzbare bilaterale Verträge mit lokalen Partnerquellen; kein rekursiver Reexport. Verbrauch, Baukosten, Forschung, Sicht und Zufall bleiben serverseitig. Arbeitslisten, Abstimmungen, Stromspeicher, Aufklärung, Schäden und laufende Runden bleiben gespeichert. Ausfälle aktivieren nutzbare Vorgänger; Strassen und Schienen dürfen koexistieren. Zahlenwerte bleiben dokumentierte Arbeitsvorgaben.

## Offene Abnahme und weitere Verfeinerung

1. Der Betreiber prüft zusammengesetzte Karte/Ortsansicht, sämtliche Gelände- und Anschlusskombinationen, Schatten/Anker/Farben, Maus/Tastatur und sechs Zoomaufnahmen. Motiv- und Topologieprüfungen ersetzen keine Sichtabnahme. Richtungs-, Brücken- und Vegetationsrandvarianten können nach Sichtbefund weitere eigene Grafiken benötigen.
2. Die allgemeine Balance ist noch nicht abschliessend bewertet. Langzeitläufe prüfen Invarianten und Reproduzierbarkeit, keine vollständige strategische Gleichwertigkeit. Die drei Siegwege sind definiert und umgesetzt; ihre Zahlenwerte bleiben Arbeitsvorgaben. Ergebnisse und Grenzen: TESTBERICHT.md.
3. KI-Verfeinerung: koordinierte militärische Gruppen, strategische Expansion über See und mehrere priorisierte Güterketten. Die jetzt implementierte Transportplanung verteilt Arbeiter und richtet Handelsverbindungen ein; sie ist kein allgemeiner Logistikoptimierer.
4. C: anderer Hosting-Unterordner, HTTPS, PHP-Supportstand, Rechte/Sperren, Speicher-/Laufzeit-/Uploadlimits, Wiederherstellung und Framezeiten/Speicherbedarf auf 200 × 120 Feldern manuell nachweisen. Keine Veröffentlichung ohne eigenen Auftrag.

## Nächste Sitzung

Manuelle Befunde auswerten, festgestellte Varianten-/Bedienlücken korrigieren und die Balance anhand langer Partien verfeinern. Keine weiteren Forschungsstufen fehlen. Vor Updates Wartung einschalten, Paket und Browser-Sicherung behalten sowie private Konfiguration erhalten. Kein neues Setup; bei Rückkehr zu älterem Code die Sicherung vor diesem Update verwenden.

## Stand 0.17.0-performance · 2026-12-16

KI-Netzplanung, Zustandskopien und Karten-Normalisierung beschleunigt. Vollständige Vergleichszustände und Pfade bleiben identisch zur bisherigen Version. Keine geänderten Spielregeln; weitere Balance und KI-Verfeinerung sowie Zielhosting-Abnahme bleiben offen.

