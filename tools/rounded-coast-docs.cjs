'use strict';
const fs=require('node:fs');
const prepend=(file,body)=>fs.writeFileSync(file,body+'\n\n'+fs.readFileSync(file,'utf8'));
prepend('ENTWICKLUNGSSTAND.md',`## Aktuell: 0.14.2-kuesten · 2026-12-16

Küstenvorsprünge besitzen tangential abgerundete Ecken statt rechtwinklig zusammentreffender Randstreifen. Diagonale Buchten passen zur gleichen Uferbreite. Weiche Alpharänder und vorhandene gemalte Wasser-/Sandtexturen; 32 Quellmotive und deren gepackte Atlasbereiche einschliesslich Randwiederholung erneuert. Küstenecken bleiben auch in der Kartenübersicht sichtbar; Referenzszene nutzt dieselben Motive. Spielregeln 11 und Schema 1 unverändert, keine Migration.

558149 Geometrie-/Pixel-/Atlasprüfungen, 5421 Anschluss-/Topologie-/Ladeprüfungen, 158 Status-/Overlay-, zehn Stadtbeschriftungs- und 15 Grafikdiagnoseprüfungen bestanden. Zusammengesetzte Kontaktansicht nachweise/kuesten-gerundet.png lokal geprüft; keine Browser- oder Zielhosting-Abnahme. Aktuelles ZIP/Upload separat geprüft (nachweise/kuesten-paket.json). Kein neuer vollständiger HTTP-Lauf bei dieser reinen Darstellungsänderung.`);
prepend('TESTBERICHT.md',`## 0.14.2-kuesten · 2026-12-16

tests/rounded-coasts.php: 558149 Prüfungen bestanden. Alle 32 Küstenmotive dekodiert, Quellmasse/freie Feldmitte geprüft und sämtliche Atlaspixel samt zwei Pixeln Randwiederholung mit der verkleinerten Quelle verglichen. Konvexe Rundung hinter dem geraden Ufer, begrenzter Landverlust, konkave Bucht, weiche Alphakante und passende Alphaanschlüsse an gerade Nachbarufer geprüft. Küstenecken in der Kartenübersicht strukturell geprüft.

Zusätzlich 5421 Anschluss-/Topologie-/Atlas-/Ladeprüfungen, 158 Status-/Overlay-, zehn Stadtbeschriftungs- und 15 Grafikdiagnoseprüfungen bestanden. Geänderte JavaScript-Dateien syntaxgeprüft. Sechs zusammengesetzte Küstenbeispiele (Insel, Vorsprung, Bucht, Diagonale, Meerenge und gerade Küste) in nachweise/kuesten-gerundet.png lokal angesehen. Kein Browser-Screenshot. Neues Paket separat auf Bytegleichheit, Grafikdekodierung, Atlasgrenzen und Referenzen geprüft; nachweise/kuesten-paket.json. Die historischen 224 HTTP-Prüfungen gehören zu 0.14.1; hier keine Spielregel-/PHP-Laufzeitänderung und kein erneuter HTTP-Lauf. Visuelle und Zielhosting-Abnahme bleiben manuell.`);
for(const [file,section] of [
 ['ENTSCHEIDUNGEN.md',`## 2026-12-16 · Gerundete Küsten

Bestehende 16 vierseitige Küstenmasken und 16 diagonale Buchtenmasken beibehalten. Bei zwei benachbarten Wasserkanten wird die Landkontur tangential mit Radius 40 Quellpixeln hinter dem 18 Pixel breiten Ufer gerundet. Buchten verwenden denselben Wasser-/Strandabstand statt des bisherigen überbreiten diagonalen Ausschnitts. Vier Pixel Alphaauslauf und weicher Wasser-/Sandübergang, Export weiterhin 256 × 256 mit 128er Atlasframes und zwei Pixeln Randwiederholung. Kartenraster, Feldregeln und Bewegungsprüfung bleiben unverändert; Rundung ist Darstellung. Sand-/Schneeränder liegen vor der Küste, Flüsse darüber. Küstenrundungen bleiben unabhängig von der Detailstufe sichtbar.`],
 ['GRAFIKEN.md',`## Gerundete Küsten · 0.14.2-kuesten

32 vorhandene Küsten-/Buchtenmotive neu exportiert; technische Masken aus eigenen gemalten Wasser-/Sandtexturen. Reproduzierbar mit tools/rounded-coasts.php; nach einer Neugenerierung durch tools/transitions.php oder tools/network-assets.php diesen Küstenexport erneut ausführen. Er aktualisiert ausschliesslich die registrierten Küstenframes inklusive Atlasrand und Manifestherkunft. Keine zusätzliche Laufzeitbibliothek. Kontaktansicht: tools/coast-preview.php → nachweise/kuesten-gerundet.png. Geometrie-/Atlasprüfung: tests/rounded-coasts.php.`],
 ['C-ABNAHME.md',`## Gerundete Küsten · 0.14.2-kuesten

Manuell: Inseln, Landvorsprünge, Buchten, diagonale Küsten und Meerengen bei 32/128/256 Pixeln je Feld ansehen. Ecken sollen leicht gerundet und die Strandstreifen an Nachbarfeldern durchgehend sein. Auf Kachelnähte, helle Alpharänder und Überlagerungen mit Flussmündungen, Sand/Schnee und Infrastruktur achten. Zoomübersicht und Referenzszene ebenfalls prüfen.`],
 ['B-FAHRPLAN.md',`## Stand 0.14.2-kuesten · 2026-12-16

Küstenecken und diagonale Buchten abgerundet, Quellgrafiken/Atlanten aktualisiert, auch in der Kartenübersicht sichtbar. Keine Änderung von Spielregeln oder Speicherung. Balance, weitere KI-Verfeinerung und visuelle/Zielhosting-Abnahme bleiben offen.`]
])prepend(file,section);
let guide=fs.readFileSync('KURZANLEITUNG.md','utf8').replace('Version 0.14.1-stadtnamen','Version 0.14.2-kuesten');fs.writeFileSync('KURZANLEITUNG.md',guide);
