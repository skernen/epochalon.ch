'use strict';
const fs=require('node:fs');
const prepend=(file,body)=>fs.writeFileSync(file,body+'\n\n'+fs.readFileSync(file,'utf8'));
prepend('ENTWICKLUNGSSTAND.md',`## Aktuell: 0.16.1-naturkuesten · 2026-12-16

Natürlichere Küsten: drei Varianten mit kleinen unregelmässigen Einbuchtungen, erhaltenen abgerundeten Ecken und sparsamen Felsgruppen. Felsen bestehen aus passenden Land-/Wasserhälften und ragen tatsächlich in das angrenzende Wasserfeld. Grössere freie Abschnitte wechseln mit einzelnen Steinen und kleinen Gruppen. Auswahl über Feldkoordinaten, ohne Änderung des Spielzufalls; stabil nach Laden, bei Kamerakopien und über die Zylindernaht.

Wüstenartefakt behoben: Sandübergänge wurden bislang auch auf benachbarte Wasserfelder gelegt und erzeugten einen abgesetzten Sandstreifen im Meer. Sand-/Schneeränder werden jetzt ausschliesslich auf trockenem, bekanntem Land gezeichnet. Die Sandtextur selbst bleibt erhalten. Bestehende Partien erhalten die Darstellung nach Neuladen, keine Migration oder neue Partie nötig.

108 Küsten-/Felsmotive, davon 76 zusätzliche Motive in einem neuen 1188 × 1188-Atlas. 1209 Manifestmotive insgesamt. Automatische Geometrie-/Pixel-/Atlasprüfungen, 2659 Naturküsten-/Wüsten-/Nahtprüfungen sowie bestehende Oberflächen-/Kamera-/Anschlusstests bestanden. Zusammengesetzte Vorschau lokal geprüft: nachweise/naturkuesten-vorschau.png. Neues ZIP/Upload separat geprüft (nachweise/naturkuesten-paket.json). Keine visuelle Browser- oder Zielhosting-Abnahme.`);
prepend('TESTBERICHT.md',`## 0.16.1-naturkuesten · 2026-12-16

2659 Naturküsten-/Wüsten-/Nahtprüfungen bestanden: keine Sandübergänge auf Tief-/Flachwasser, Eis, unbekannten Feldern oder Kanälen; trockene Landübergänge bleiben erhalten. Fels-Wasserhälften verwenden Seite und Variante des tatsächlich benachbarten Landfelds. Keine Dekoration aus unerforschtem Land. Zylinderübergang, begrenzte Welt, stabile Varianten nach JSON-Laden, registrierte Maskenvarianten sowie Zusatzatlasgrenzen/-vollständigkeit geprüft.

1882527 Geometrie-/Pixel-/Atlasprüfungen bestanden: alle 108 Quellmotive und jede verkleinerte Atlasfläche einschliesslich zwei Pixeln Randwiederholung, freie Feldmitte, erhaltene Rundungen, weiche Alphakante, passende Nachbarkanten, messbar wechselnde Uferbreite sowie offene und felsige Profile. Die Zahl umfasst die einzelnen Pixelvergleiche. Acht der zwölf Wasserprofile sind absichtlich transparent für freie Küstenabschnitte; vier tragen passende Felsgruppen.

Weitere Regression: 5421 Anschluss-/Topologie-/Atlas-/Ladeprüfungen, 33 Zylinder-/Render-, 158 Status-/Overlay-, 16 Cheat-Oberflächen-, zehn Stadtbeschriftungs- und 15 Grafikdiagnoseprüfungen sowie Kamera/Maus/Zoom und Asset-Pfade bestanden. JavaScript-/PHP-Werkzeuge syntaxgeprüft. Zusammengesetzte Vorschau aus produktiven Masken lokal angesehen, einschliesslich Wüstenküsten und -buchten. Kein Browser-Screenshot. Paket auf Bytegleichheit, Geheimnisausschluss, Referenzen, Bilddekodierung und Atlasgrenzen geprüft. Keine PHP-Spielregeländerung und kein neuer vollständiger HTTP-Lauf; der vorherige Cheat-HTTP-Nachweis gehört zu 0.16.0. Visuelle/Zielhosting-Abnahme bleibt beim Betreiber.`);
prepend('ENTSCHEIDUNGEN.md',`## 2026-12-16 · Unregelmässige Küsten und Wüstenkorrektur

Uferbreite wird durch mehrere überlagerte, deterministische Wellen verändert. Die Störung läuft an den Feldenden weich auf null aus, damit Nachbarfelder und vorhandene tangentiale Rundungen anschliessen. Drei Koordinatenvarianten vermeiden identische Küstenabschnitte ohne Zugriff auf den gespeicherten Zufallszustand. Diagonale Buchten werden ebenfalls leicht variiert; ihre Achsenanschlüsse bleiben unverändert.

Felskonturen verwenden vorhandene eigene gemalte Felsentexturen mit eigener technischer Silhouette, Licht von links oben und kurzem Schatten. Je Seiten-/Variantenkombination sind zwei Drittel frei, ein Drittel enthält eine kleine Gruppe mit wechselnden Abständen/Grössen. Motive werden an der Feldgrenze in Land- und Wasserteil zerlegt. Wasserteil richtet sich nach der Variante des Nachbarlands, auch an der Zylindernaht. Keine übergrossen Sprites oder zusätzlichen Trefferflächen.

Der feine Sandstreifen im Meer war ein Darstellungsfehler in der Nachbarmaske, kein Überhang der Sandtextur. Sand-/Schneeränder bleiben auf bekanntes trockenes Land beschränkt. Wasser, Eis und Kanäle erhalten keine solchen Flächenübergänge. Keine Änderung von Terrain, Bewegung, Forschung, Weltwissen, Regeln 12 oder Schema 1.`);
prepend('GRAFIKEN.md',`## Naturküsten · 0.16.1-naturkuesten

108 Motive aus drei Varianten der 16 Küsten- und 16 Buchtenmasken plus zwölf Wasserhälften für Felsen. Vorhandene 32 Basismotive bleiben als Variante null kompatibel; 76 zusätzliche Motive liegen in coastal-details.png/json (1188 × 1188, 128er Frames, zwei Pixel Randwiederholung). Manifestversion 17, insgesamt 1209 Motive. Originale Wasser-, Sand- und Felsentexturen wiederverwendet; keine zusätzlichen externen Quellen oder Dienste.

Editierbare Formen: tools/coastal-shapes.php. Export: tools/natural-coasts.php. Diesen Export nach älteren Küsten-/Netzgeneratoren ausführen; er ersetzt auch die kompatiblen Basismotive und aktualisiert ihre Atlasflächen. Vorschau: node tools/coast-preview-data.cjs, dann PHP tools/natural-coast-preview.php. Die Vorschau nutzt die produktiven JavaScript-Masken und Dateien; Ergebnis nachweise/naturkuesten-vorschau.png. Automatikprüfungen: tests/natural-coasts.cjs und tests/rounded-coasts.php.`);
prepend('C-ABNAHME.md',`## Naturküsten und Wüsten · 0.16.1-naturkuesten

Manuell: Nach Upload Browser neu laden, bei alten Texturen Strg+F5. Wüste direkt an Tief-/Flachwasser sowie Wüstenbuchten ansehen: kein abgesetzter Sandstreifen auf Wasserfeldern. Übergänge zwischen Wüste und anderem Land bleiben. Lange Küsten, Inseln und Buchten bei mehreren Zoomstufen prüfen: kleine Einbuchtungen, erhaltene Rundungen, wechselnde freie Abschnitte/Felsgruppen. Felsen müssen an Land-/Wassergrenze zusammenpassen, auch über die Zylindernaht; keine hellen Alpharänder oder Klickblockierung. Neue Darstellung in bereits gespeicherter Partie prüfen.`);
prepend('B-FAHRPLAN.md',`## Stand 0.16.1-naturkuesten · 2026-12-16

Unregelmässige Küsten mit sparsamen Felsgruppen und passenden Wasserhälften; fehlerhafter Sandübergang auf Meer beseitigt. Reine Darstellungsänderung, wirksam in bestehenden Partien. Balance, weitere KI-Verfeinerung sowie visuelle/Zielhosting-Abnahme bleiben offen.`);
let guide=fs.readFileSync('KURZANLEITUNG.md','utf8').replace('Version 0.16.0-testwerkzeuge','Version 0.16.1-naturkuesten');guide=guide.replace('## Cheat-Engine und Testpartien','## Natürlichere Küsten\n\nKüsten zeigen jetzt kleine Einbuchtungen und unterschiedlich verteilte Felsgruppen im Wasser. Der zusätzliche Sandstreifen vor Wüstenküsten ist behoben. Die Änderung gilt nach Upload und Neuladen auch für bestehende Partien; keine neue Partie oder Migration nötig. Bei alten Grafiken den Browser mit Strg+F5 neu laden.\n\n## Cheat-Engine und Testpartien');fs.writeFileSync('KURZANLEITUNG.md',guide);
