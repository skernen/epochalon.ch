'use strict';
const fs=require('node:fs');
const prepend=(file,body)=>fs.writeFileSync(file,body+'\n\n'+fs.readFileSync(file,'utf8'));
prepend('ENTWICKLUNGSSTAND.md',`## Aktuell: 0.15.0-zylinderwelt · 2026-12-16

Neue Partien starten mit 160 × 100 Feldern (16 000 statt bisher 640, 25-fache Fläche) und horizontal geschlossener Welt. West- und Ostrand sind benachbart, Pole bleiben begrenzt. Der Generator verteilt grössere und zahlreichere Landmassen sowie Flüsse über die volle Breite, ohne künstlichen Rand-Ozean. Startabstand in grossen Welten mindestens 20 Felder einschliesslich des Nahtübergangs.

Gemeinsame Koordinaten-/Distanzregeln für Bewegung, schnellste Wege, Diagonalsperren, Sicht, Stadtgründung/Bewirtschaftung, Versorgung/Verkehr/Strom/Daten, Schiffe/Passagiere/Fähren, Gruppen, Diplomatie, Aufklärung, Kampf und KI. Die Kartenkamera zeichnet nur sichtbare Blöcke und setzt Landschaft/Orte/Einheiten links und rechts fort; Auswahl und Mausbewegung beziehen sich auf dieselbe verbindliche Einheit. Routen und Animationen nutzen den kurzen Nahtübergang.

Regeln 12, Schema 1: bestehende Partien werden beim Laden/Befehl ergänzt, behalten aber ihre bisherigen Ausmasse und Begrenzung. Kein erneutes Setup und keine Schema-Migration. Neue Grösse/Topologie gilt für neue Partien. 36 Welt-/Zylindertests, 33 Kamera-/Anschluss-/Renderprüfungen und 39 grosse Runden-/Ladeprüfungen bestanden. Weitere Prüfungen und Paketnachweise siehe TESTBERICHT.md. Visuelle und Zielhosting-Abnahme bleiben manuell.`);
prepend('ENTSCHEIDUNGEN.md',`## 2026-12-16 · Grosse Zylinderwelt

Neue Standardgrösse 160 × 100 gegenüber bisher 32 × 20: 25-fache Fläche bei weiterhin zwei KI-Gegnern. Quadratische Felder und acht Nachbarn bleiben. Horizontale Koordinaten werden modulo Breite normalisiert, gespeicherte Koordinaten sind stets 0 bis Breite−1. Kürzeste horizontale Differenz gilt für Reichweiten und Abstände; bei exakt halbem Umfang gewinnt die positive Richtung. Keine vertikale Wiederholung. Der Generator berücksichtigt diese Entfernung und erzwingt an Ost/West keinen Ozean. Grössere Karte erhält proportional mehr Inselkeime und Flüsse, Startabstand 20 Felder.

Regelversion 12 verhindert, dass ältere Pakete neue Zylinderpartien mit begrenzten Regeln laden. Bestehende Partien ohne wrapX werden wiederholbar mit wrapX=false ergänzt; Grösse, Gelände, Aufträge, Bewegung und Wissen bleiben erhalten. Bestehende Welten werden nicht nachträglich vergrössert oder verbunden, weil dies Landmassen, Entfernungen und bereits laufende Aufträge verändern würde. Keine MySQL-Schemaänderung. Sicherungen unterstützen Regeln 1–12.

Kamera behält unbeschränkte horizontale Sichtkoordinaten und zeichnet passende Kopien derselben kanonischen Felder/Objekte. Die Kopien erzeugen weder Spielobjekte noch Befehle. Mausziele und Bewegungsanimation werden auf den kürzesten Übergang abgebildet. Netze, Küsten, Grenzen und Routen verwenden dieselbe Topologie. Kamerabewegung bleibt ohne Serveranfrage. Automatische Aktivierung/Fokussierung wählt die nächste sichtbare Weltkopie.

Vorhandene gezielte Regelszenarien bleiben ausdrücklich auf ihrer bisherigen begrenzten 32 × 20-Testkarte (tests/small-world.php), damit ihre vorgegebenen Feldnummern/Startbedingungen erhalten bleiben. Neue Standardwelt und Nahtverhalten werden separat sowie über HTTP geprüft. Lokale Werkzeuge/Tests sind kein Hosting-Betriebsweg.`);
prepend('TESTBERICHT.md',`## 0.15.0-zylinderwelt · 2026-12-16

36 PHP-Zylinder-/Weltprüfungen bestanden: neue Grösse/Topologie, gleicher Seed, Startabstände, Land über die Naht, begrenzte Pole, kürzeste Entfernung, Bewegung/Restpunkte/kanonische Position, Wege/Diagonalsperren, Sicht, Bewirtschaftung/Stadtabstand, Versorgungsnetz, Schiffe samt Passagieren, elektrische Bahn/Strom, Fähre, Gruppe, Botschaft und Eroberung. Nichtkanonische gespeicherte Positionen/ungültige Topologie werden abgewiesen. Alte begrenzte Partien bleiben nach wiederholter Ergänzung unverändert; Laden/Befehle bleiben deterministisch.

33 JavaScript-Kamera-/Anschluss-/Renderprüfungen bestanden: Küsten/Buchten und alle sechs Netzarten über die Naht, gegenseitige Anschlüsse und gesperrte Diagonalen, wiederholte Sichtblöcke/Kopien über verschiedene Zoomstufen, produktive Basiskarte zeichnet Städte/Einheiten auf der gegenüberliegenden Kopie ohne Datenänderung. Bestehende Kameraprüfung erweitert: tatsächlicher Mausklick wählt dieselbe Einheit auf der Kartenkopie, anschliessender Klick sendet kurzen Nahtschritt. Weiterhin keine Kamera-API-Anfrage, Mausanker und Bündelung nach Bild.

39 grosse Runden-/Ladeprüfungen bestanden (nachweise/zylinder-profil.json): Seeds 2027/99/601, je zwölf reguläre Runden mit zwei KI-Gegnern, je drei Städte, anschliessender Rundenabschluss nach JSON-Laden exakt identisch. Erzeugung lokal etwa 0,7–0,9 Sekunden; zwölf Runden etwa 11–15 Sekunden. Ein neuer Zustand umfasst etwa 3,7 MB, sichtbare Antwort etwa 0,63 MB. Dies sind CLI-Werte unter Windows/PHP 8.2.12, keine Browser-Bildzeiten oder Zusage für das Zielhosting.

Weitere bestandene Regression: 21 Grund-, 157 Simulations-, 68 Antike-, 69 Mittelalter-, 67 Neuzeit-, 71 Industrie-, 73 Informations-, 89 Zukunfts-, 70 Sieg-, 26 Strategie- und 35 Aktivierungsprüfungen; 129 Ortsnamen-, 158 Status-/Overlay-, 193 Kategorien-, 115 Tastatur-, 17 Befehlsabschluss-, zehn Stadtbeschriftungs-, 17 Siegoberflächen-, 15 Grafikdiagnose- sowie 5421 Anschluss-/Topologieprüfungen. Asset-Pfade und Syntax geprüft. Vollständiger HTTP-/Paketnachweis wird separat für denselben Laufzeitstand ergänzt. Keine visuelle Browser- oder Zielhosting-Abnahme.`);
prepend('B-FAHRPLAN.md',`## Stand 0.15.0-zylinderwelt · 2026-12-16

Neue Welt 160 × 100, horizontal verbunden. Regeln 12, Schema 1. Bestehende begrenzte Partien erhalten ihre Ausmasse/Topologie. Nahtübergang für Serverregeln, KI, Netzanschlüsse und interaktive Darstellung umgesetzt. Weiter offen: allgemeine Balance für längere Wege und grössere Welt, weitere KI-Verfeinerung, visuelle Browser-/Leistungs- und Zielhosting-Abnahme.`);
prepend('C-ABNAHME.md',`## Grosse Zylinderwelt · 0.15.0-zylinderwelt

Manuell: Neue Partie anlegen und 160 × 100 Felder prüfen. Kamera weit nach links/rechts ziehen: Welt muss wiederholt durchgehend erscheinen. Einheit über Ost-/Westrand per Tastatur und Maus bewegen, auswählen, Wegvorschau/Animation ansehen und neu laden. Küsten, Strassen/Schienen, Strom/Daten, Staatsgrenzen und Nebel an der Naht bei mehreren Zoomstufen prüfen. Keine doppelt ausgewählten/gebuchten Objekte. Nord/Süd bleibt begrenzt. Alten Spielstand öffnen: bisherige Grösse und Begrenzung bleiben erhalten. Browser-Bildzeiten, Speicherbedarf und Zielhosting-Limits separat prüfen.`);
prepend('GRAFIKEN.md',`## Zylinderkarte · 0.15.0-zylinderwelt

Keine neuen Motive nötig. Sichtbare horizontale Kopien beziehen Terrain und Objektgrafiken aus denselben kanonischen Feldern. Anschlussmasken für Küsten/Buchten, Verkehrsnetze, Strom und Daten berücksichtigen den Übergang. Detailstufen, Sichtmaske, Markierungen und Fertigmeldungen erscheinen auf den sichtbaren Kopien. Routen und Bewegungsanimation laufen kurz über die Naht. Referenzszene bleibt eine begrenzte 12 × 8-Grafikprobe.`);
let guide=fs.readFileSync('KURZANLEITUNG.md','utf8').replace('Version 0.14.2-kuesten','Version 0.15.0-zylinderwelt').replace('Spielregeln 11','Spielregeln 12');
guide=guide.replace('## Namen neuer Städte',`## Grössere, verbundene Welt

Neue Partien starten auf 160 × 100 Feldern, der 25-fachen bisherigen Fläche. Links und rechts ist die Welt verbunden: Ein Schritt über den Westrand führt an den Ostrand und umgekehrt. Karte beliebig horizontal verschieben; Auswahl und Bewegung funktionieren auch auf den wiederholten Ansichten. Nord- und Südpol bleiben begrenzt. Bestehende Partien behalten ihre alte Grösse und Begrenzung. Für die neue Welt eine neue Partie beginnen; kein erneutes Setup und keine Schema-Migration nötig.

Die grössere Welt benötigt mehr Speicher und Übertragungsvolumen. Lokale Erzeugungs-/Rundentests stehen in TESTBERICHT.md; die tatsächlichen Hosting-Limits wie bisher im Browser prüfen. Das bestehende Sicherungsformat hat weiterhin ein Gesamtlimit von 20 MiB; exportierte Sicherungen rechtzeitig aufbewahren.

## Namen neuer Städte`);fs.writeFileSync('KURZANLEITUNG.md',guide);
