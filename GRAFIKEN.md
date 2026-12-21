## Zusammengesetzte Stadtansicht · 0.30.0-stadtansicht

Keine neuen Rasterdateien oder Lizenzen. Stadtansicht verwendet die bestehenden Motive content-<Bau-ID>.png für alle tatsächlichen Bauten, forest.png für Grünanlagen, terrain-grass.png und terrain-water.png für Hintergrundflächen. Dekorative Wohnbebauung nutzt content-B1-B1.png/content-B4-B1.png, in der letzten Epoche zusätzlich content-B16-B1.png; ältere Architektur bleibt gemischt sichtbar. Innerörtliche Strassen/Platz werden als eigene technische SVG-Formen gezeichnet. Lizenz-/Quellnachweise der vorhandenen PNGs bleiben im Asset-Manifest gültig. Szene-Layout und Ebenen in tools/city-scene-source.js, Styling in spiel/assets/style.css. Anordnung, Dateien und Grenzen automatisiert geprüft; tatsächliche zusammengesetzte Browseransicht und Zoom manuell.

## Naturküsten · 0.16.1-naturkuesten

108 Motive aus drei Varianten der 16 Küsten- und 16 Buchtenmasken plus zwölf Wasserhälften für Felsen. Vorhandene 32 Basismotive bleiben als Variante null kompatibel; 76 zusätzliche Motive liegen in coastal-details.png/json (1188 × 1188, 128er Frames, zwei Pixel Randwiederholung). Manifestversion 17, insgesamt 1209 Motive. Originale Wasser-, Sand- und Felsentexturen wiederverwendet; keine zusätzlichen externen Quellen oder Dienste.

Editierbare Formen: tools/coastal-shapes.php. Export: tools/natural-coasts.php. Diesen Export nach älteren Küsten-/Netzgeneratoren ausführen; er ersetzt auch die kompatiblen Basismotive und aktualisiert ihre Atlasflächen. Vorschau: node tools/coast-preview-data.cjs, dann PHP tools/natural-coast-preview.php. Die Vorschau nutzt die produktiven JavaScript-Masken und Dateien; Ergebnis nachweise/naturkuesten-vorschau.png. Automatikprüfungen: tests/natural-coasts.cjs und tests/rounded-coasts.php.

## Zylinderkarte · 0.15.0-zylinderwelt

Keine neuen Motive nötig. Sichtbare horizontale Kopien beziehen Terrain und Objektgrafiken aus denselben kanonischen Feldern. Anschlussmasken für Küsten/Buchten, Verkehrsnetze, Strom und Daten berücksichtigen den Übergang. Detailstufen, Sichtmaske, Markierungen und Fertigmeldungen erscheinen auf den sichtbaren Kopien. Routen und Bewegungsanimation laufen kurz über die Naht. Referenzszene bleibt eine begrenzte 12 × 8-Grafikprobe.

## Gerundete Küsten · 0.14.2-kuesten

32 vorhandene Küsten-/Buchtenmotive neu exportiert; technische Masken aus eigenen gemalten Wasser-/Sandtexturen. Reproduzierbar mit tools/rounded-coasts.php; nach einer Neugenerierung durch tools/transitions.php oder tools/network-assets.php diesen Küstenexport erneut ausführen. Er aktualisiert ausschliesslich die registrierten Küstenframes inklusive Atlasrand und Manifestherkunft. Keine zusätzliche Laufzeitbibliothek. Kontaktansicht: tools/coast-preview.php → nachweise/kuesten-gerundet.png. Geometrie-/Atlasprüfung: tests/rounded-coasts.php.

## Logo und Favicons · 0.6.1-b-industrie

Eigenständige Bild-/Wortmarke mit offenem Tor, aufsteigendem Weg und Sonne. Eingebautes Imagegen verwendet; Original und vollständiger Prompt in branding/epochalon-logo-source.png und branding/prompt.txt. Export mit PHP GD/Freetype: tools/branding.php. Gerenderte PNG-Wortmarken in Gold und Dunkel sowie Bildmarke in branding/; keine Schriftdatei nötig oder verteilt. Masse, Prüfsummen und Herkunft in branding/manifest.json. Kontaktansicht nachweise/logo-kontakt.png auf hellem und dunklem Grund lokal angesehen.

ICO mit 16/32/48 Pixeln; PNG 16/32/48/96/192/512, Apple 180, Maskable 512 und lokale Webmanifeste. Eigenständige Kopien für öffentliche Website und Spiel. Integration in Startseite, Anmeldung, Setup, Verwaltung, Spiel und Referenzszene. Dekodierung, ICO-Einträge, Manifestreferenzen und identische Icon-Kopien mit tools/branding-check.php geprüft. Weitere Spielstufen bleiben zurückgestellt.

# Grafiken

Eingebautes OpenAI-imagegen verwendet, keine API-Schlüssel oder Bilddienste für den Spielbetrieb. Stilreferenz: bereitgestellte grafikvorlage.png. Ergebnis: spiel/assets/atlas-source.png; freigestellte Exporte: forest.png, mountain.png, village.png, mine.png, settler.png, worker.png, warrior.png, boat.png im selben Ordner. Manifest: manifest.json. Editierbarer Export: tools/assets.ps1.

Verwendeter Prompt:

> Create a production game sprite atlas, 4 columns by 2 rows with exactly equal square cells, no padding between cells. Use provided image only as painting style reference: realistic gouache tempera, near overhead landscapes, buildings slightly frontal, light upper left. Transparent background. Each isolated subject centered entirely inside its cell, no overlap. Row 1: leafy tree cluster; rocky snowy mountain; small ancient red roof village; timber copper mine entrance. Row 2: standing travelling settler with walking stick; field worker with hoe; ancient spear warrior; wooden sailboat. No circles, text, grid, UI, ground bases. All eight subjects entire silhouettes including shadows. Save image.

Die Quelle enthielt einen hellen Hintergrund. Der Export entfernt randverbundene fast weisse Bereiche, behält innere weisse Motive wie Segel. Visuelle Endkontrolle auf hellem/dunklem Grund und gegebenenfalls erneute Generierung mit besserem Alpha steht aus. Malqualität der Motive folgt der Referenz; Anschlüsse fehlen noch.

Zweite Generierung: terrain-source.png, neun Exporte terrain-*.png, je 256 × 256. Exportskript tools/terrain.php. Verwendeter Prompt:

> Production seamless historical strategy game terrain texture atlas. Exactly 3 columns and 3 rows of equal square texture cells, all cells touching without gutters, no dividing lines, no text. Each cell a full-bleed near overhead painted natural ground texture: row1 warm green meadow grassland, dry golden steppe, fine warm desert sand; row2 grey green tundra, white snow, bluish glacier ice; row3 marsh green wetland, turquoise shallow sea, deep navy ocean. Gouache and tempera realistic miniature map painting, fine subtle organic texture, no objects, no trees, no buildings, no rocks or mountains, no shadows or gradients across cells, homogeneous materials with repeatable edges. 1536x1536 atlas, same palette as historical gouache strategy map.

PixiJS wird lokal gebündelt; Lizenz siehe spiel/assets/vendor/PIXI-LICENSE.txt. Technische Grundlage: https://pixijs.com/8.x/guides/components/renderers.

## Erweiterter Grafiksatz · 0.2.0-a-candidate

Zusätzliche echte Bildgenerierungen: buildings-source.png (5 × 5 Motive) und units-source.png (4 × 4 Motive). Beide Quellen bleiben lokal editierbar im Entwicklungsprojekt, werden wie die ersten Rohatlanten aus dem FTP-Paket ausgeschlossen. Exporte: tools/content-assets.php; Rand-/Alpha-Bereinigung lokal. 43 inhaltlich zugeordnete PNG-Dateien für alle Freischaltungen des A-Szenarios. Einheiten 256 × 256, Ortsbauten 512 × 512; technische Infrastruktur mit eigenständigen unterscheidbaren Aufsätzen.

Stilbrief beider Generierungen: historische Gouache/Tempera gemäss grafikvorlage.png, Licht links oben, Norden oben, Landschaft annähernd von oben, Gebäude/Figuren leicht frontal, klare freigestellte Silhouette, keine Schrift, Raster, Sockel, Einheitenkreise oder Bedienoberfläche.

Gebäudeauftrag: quadratisches 5 × 5 Produktionsatlas mit getrennten antiken Motiven für Feuerstelle, Kochhaus, Vorratsspeicher, Bauernhaus, Handwerksplatz, Metallwerkstatt, Schmelze, Töpferei, Hütten, Steinviertel, Heilgarten, Heilstube, Schule, Schreiberhaus, Chronikhaus, Kultstätte, Versammlungsplatz, Markt, Bootssteg, Werft, Kaserne sowie Holzbrücke, Kupfermine, Steinbruch und Acker. Gleiche Perspektive, Motiv ganz in der Zelle, transparente Hintergründe.

Einheitenauftrag: quadratisches 4 × 4 Produktionsatlas. Reihen: Arbeitstrupp, Bautrupp, Späher, Landvermesser; Händler, Kräuterheiler, Sanität, Siedler; Ortswache, Miliz, Speerkämpfer, Soldat; Floss ohne Segel, Einbaum, Ruderboot, kleines Küstensegelboot. Historisch plausible einfache Kleidung/Ausrüstung; keine Markierungsringe, keine Texte, keine überlappenden Zellen.

tools/transitions.php erzeugt eigene technische Formen: 16 Küsten-, 16 Fluss- und 256 Strassenanschlussmasken. Netzwerkatlas networks.png/json mit 128-Pixel-Ausschnitten und zwei Pixeln Randwiederholung; Einzeldateien 256 Pixel für Kontaktansicht. tools/icons.php erzeugt 18 eigene SVG-Symbole einschliesslich zehn Rohstoffen. Insgesamt 366 Manifestmotive.

Manifest enthält Inhalts-ID, Quelle, Datei, Atlas/Ausschnitt, Masse, Anker, Ebene, Variante und Herkunft/Lizenz. PNG-Dekodierung, SVG-Masse und Atlasgrenzen automatisch geprüft. Keine Laufzeit-Bildgenerierung. Vollständige Kontaktansicht spiel/kontakt.php auf hellem/dunklem Grund, Referenzszene spiel/referenz.html mit denselben modularen Basismotiven wie die Zufallswelt.

Die ursprüngliche Aussage fehlender Anschlüsse ist durch diesen Export überholt. Noch offen sind endgültige visuelle Kontrolle von Farbsäumen, Alpha, Kachelnähten, komplexen Küstenecken und zusammengesetzter aktueller Karte/Ortsansicht sowie die geforderten Zoom-Screenshots. Die Computersteuerung wurde durch Escape gestoppt; deshalb kein visuelles Prüfergebnis behauptet.

## Antike-Motive · 0.3.0-b-antike

Eingebautes image_gen mit echtem transparentem Hintergrund verwendet; kein API-Schlüssel oder externer Bilddienst im Spielbetrieb. Editierbare Quelle: spiel/assets/antiquity-source.png. 20 echte PNG-Exporte: spiel/assets/content-ID.png für die IDs aus antiquityRules() in spiel/private/antiquity.php. Exportwerkzeug tools/antiquity-assets.php, Alpha-Reste über 115/127 entfernt; Motivalpha bleibt erhalten. Ortsbauten 512 × 512, Einheiten/Infrastruktur 256 × 256. Quelle vom Upload-Paket ausgeschlossen, optimierte Exporte samt Manifest enthalten. Frühere Exporte bleiben erhalten. Lokal auf hellem/dunklem Grund kontrolliert; keine auffälligen weissen Säume in der Kontaktansicht, keine Browserabnahme behauptet. Kontaktübersicht aller 386 Motive: spiel/kontakt.php.

Vollständiger Generierungsprompt:

> Use case: historical-scene. Asset type: production sprite atlas for Epochalon strategy game. Create ONE high-resolution 5 columns by 4 rows atlas, 20 equal square cells, true transparent alpha background. Hand-painted realistic gouache and tempera, miniature near-overhead map viewpoint, buildings and people seen slightly from front, light from upper left, soft short shadows. Clear complete separated silhouettes fully inside each cell with generous transparent margins. No text, numbers, grid, ground bases, rings, user interface or modern objects. Ancient Mediterranean/central European stone and timber architecture, red earthen tile roofs, warm natural muted colors. Precisely row-major cell contents: Row1: modest field barn with grain baskets; small irrigated reclaimed sandy farm bed with stone-lined water ditch; iron mine with wooden pithead and grey ore heap; stone blacksmith forge with anvil and bellows; timber bridge oriented horizontally with visible railings. Row2: stone water conduit with clay pipes; round well house with bucket and tiled roof; simple river ferry raft with rope and mooring posts; ferry landing wooden dock with small roof shelter; ancient stone lighthouse with burning beacon. Row3: ancient observatory with armillary instrument; calculation school with clay tablets; small courthouse with columns; town hall with open portico; professional ancient soldier with iron spear and rectangular shield. Row4: supply soldier with laden pack mule; supply post with covered crates; anatomical study house with courtyard; physician school with herb baskets and scrolls; ancient physician in linen robes carrying medical satchel. Equal scale within building/figure categories, consistent perspective, entirely original game illustration.

## Mittelalter · 0.4.0

Eingebautes image_gen verwendet, echte Dateien lokal gespeichert. Quelle: spiel/assets/medieval-source.png; vollständiger Prompt: tools/medieval-prompt.txt. Exportquelle: tools/medieval-assets.php. 20 Inhaltsmotive als spiel/assets/content-ID.png für medievalRules() und zusätzlicher Ortskern spiel/assets/city-medieval.png. Gebäude 512 × 512, Einheiten/Infrastruktur 256 × 256. Alphakanal erhalten, nahezu unsichtbare Randreste normalisiert. Der Ortskern kombiniert das bisherige Dorf mit neuer Wohnarchitektur und erhält ältere Bauten sichtbar. Versioniertes Manifest nun mit 407 Motiven.

Nachweis: nachweise/mittelalter-kontakt.png auf hellem und dunklem Grund. Es handelt sich um eine lokale Motivkontaktansicht, keine Browserabnahme. Rohatlas/Prompt bleiben im Entwicklungsprojekt; Upload enthält optimierte PNGs und Manifest. Lizenz/Herkunft pro Eintrag dokumentiert. Kein Bilddienst im Betrieb, kein CDN. Visuelle Gesamtprüfung durch den Betreiber.

## Neuzeit · 0.5.0-b-neuzeit

19 Inhaltsmotive und ein Ortskern mit eingebautem Imagegen erzeugt. Prompt: tools/modern-prompt.txt. Unveränderte generierte Quelle: spiel/assets/modern-source.png. Reproduzierbarer Zuschnitt, Alpha-Normalisierung, Entfernung kleiner Atlasreste und PNG-Export: tools/modern-assets.php. Bauten/Ortskern 512 × 512, Einheiten/Infrastruktur 256 × 256. Ortskern enthält das ältere Dorfmotiv. Labormotive unten gegen Reste der nächsten Atlaszeile beschnitten.

Manifestversion 4 mit 427 Motiven. Jede neue Freischaltung besitzt ihre ID und eigene Datei. Kontaktbild auf hellem/dunklem Grund: nachweise/neuzeit-kontakt.png, erzeugt durch tools/modern-contact.php und lokal angesehen. Quelle/Prompt bleiben im Entwicklungsprojekt; Upload enthält optimierte PNG und Manifest. Kein Bilddienst im Betrieb nötig. Endgültige Prüfung von Perspektive, Zuschnitten, Anschlussvarianten, Bewegungen und zusammengesetzten Ansichten übernimmt der Betreiber.

## Industrie · 0.6.0-b-industrie

Eingebautes Imagegen für 22 Originalfreischaltungen, Kohlebergwerk und Ortskern verwendet. Prompt: tools/industrial-prompt.txt. Unveränderte Quelle: spiel/assets/industrial-source.png. Reproduzierbarer Alpha-/PNG-Export: tools/industrial-assets.php, Kontaktbild: tools/industrial-contact.php → nachweise/industrie-kontakt.png. Manifestversion 5, insgesamt 451 Motive. Bauten und Ortskern 512 × 512, Einheiten und Infrastruktur 256 × 256. Der Ortskern erhält das ältere Dorfmotiv als sichtbare ältere Architektur. Kontaktbild auf hellem/dunklem Grund lokal angesehen; geringe Atlasreste werden beim Export entfernt. Quellen und Prompt bleiben im Entwicklungsprojekt, optimierte PNG und Manifest im FTP-Paket. Kein Bilddienst im Betrieb nötig. Endgültige Prüfung der Perspektive, Anschlüsse, Bewegung, Zoomstufen und zusammengesetzten Ansichten übernimmt der Betreiber manuell.

## Informationszeitalter · 0.7.0-b-information

Eingebautes Imagegen für 20 neue Freischaltungen und einen Ortskern verwendet. Prompt: tools/information-prompt.txt. Unveränderte Quelle: spiel/assets/information-source.png. Reproduzierbarer Export: tools/information-assets.php; Kontaktansicht: tools/information-contact.php → nachweise/information-kontakt.png. Manifestversion 6, 472 Spielmotive. Bauten/Ortskern 512 × 512, Einheiten/Infrastruktur 256 × 256. Der Generator lieferte sichtbare Zellentrenner und einen hellen Hintergrund: Export erkennt Trennlinien, schneidet innerhalb der Zellen und entfernt randverbundenes Weiss, ohne eingeschlossene helle Bildteile zu löschen. Kontaktbild auf hellem/dunklem Grund lokal angesehen. Quellen/Prompt bleiben im Entwicklungsprojekt, optimierte PNG im FTP-Paket. Logo und Favicons bleiben unverändert. Manuelle Prüfung der zusammengesetzten Ansichten, Perspektive, Zoom und Bewegung bleibt beim Betreiber.

## Zukunft · 0.8.0-b-zukunft

Eingebautes Imagegen verwendet. Vollständiger Prompt: tools/future-prompt.txt. Unveränderte generierte Quelle: spiel/assets/future-source.png (6 × 5 Zellen). 19 Originalfreischaltungen, sechs zusätzliche Fördermotive und ein Ortskern exportiert: tools/future-assets.php. Bauten/Ortskern 512 × 512, Einheiten/Infrastruktur 256 × 256. Reproduzierbarer Zuschnitt, Alpha-Normalisierung und Entfernung kleiner Nachbarfragmente. Bisheriges Dorf bleibt im neuen Ortskern sichtbar.

Manifestversion 7 mit 498 Motiven; jede neue Definition hat ihre Inhalts-ID und PNG. Lokale Kontaktansicht auf hellem/dunklem Grund: nachweise/zukunft-kontakt.png, Export tools/future-contact.php. Quelle und Prompt bleiben im Entwicklungsprojekt; Upload enthält optimierte Grafiken, Herkunft und Manifest. Kein Bilddienst für den Betrieb. Logo/Favicons bleiben erhalten. Varianten-/Anschlussvollständigkeit und zusammengesetzte Browseransichten sind noch nicht visuell abgenommen.

## Anschluss- und Landschaftsausbau · 0.9.0-b-netze

tools/network-assets.php erzeugt 624 eigene technische Motive: 256 Schienen- und 256 Elektrogleisanschlüsse, je 16 Strom-, Daten-, Bewässerungs- und Kanalanschlüsse sowie je 16 diagonale Küstenecken, Sand- und Schneeränder. Richtungsbits N=1, NO=2, O=4, SO=8, S=16, SW=32, W=64, NW=128. Innen-/Aussenküsten kombinieren die bisherigen Kanten mit neuen Eckmotiven. Schäden, fremde Netze, Überschwemmungen und unzulässige Diagonalen unterbrechen Anschlüsse passend zum Regelmodell.

256-Pixel-Einzeldateien net-*/edge-*; optimierte 128-Pixel-Ausschnitte mit zwei Pixeln Randwiederholung in connections-0/1/2.png samt JSON. Jeder Atlas 1980 × 1980, bewusst unter 2048 Pixeln. Kontakt: nachweise/netze-kontakt.png, Werkzeug tools/network-contact.php. Die technischen Formen sind keine neu generierten Gemälde; sie verbinden die vorhandenen gemalten Motive.

Eingebautes Imagegen erzeugte landscape-source.png. Vollständiger Prompt tools/landscape-prompt.txt, reproduzierbarer Export tools/landscape-assets.php, Kontakt nachweise/landschaft-kontakt.png. Neun PNGs 256 × 256: Hügel, Felsen, nacktes/schneebedecktes Gebirge, Nadel-/Laub-/Regenwald, Palmen und lichte Baumgruppe. Transparenz erhalten, fast unsichtbare Alphareste normalisiert. Kontaktbilder auf hellem/dunklem Grund lokal angesehen; keine Browser-Sichtabnahme behauptet.

Manifestversion 8, insgesamt 1131 Motive. Sämtliche neuen optimierten Grafiken und Atlanten werden lokal ausgeliefert. Bildquelle/Prompts bleiben im Entwicklungsprojekt; Laufzeit ohne Bilddienst/CDN. Das vollständige Varianten-/Perspektiv-/Bedienungsurteil der zusammengesetzten Ansichten bleibt beim Betreiber.

## Sieganzeige · 0.10.0-b-sieg

Zwei eigene SVG-Grafiken, keine neue Bildgenerierung: space-station.svg (512 × 512, Orbitalstation mit Solarmodulen und Erde) und icon-victory.svg (128 × 128, Siegzeichen). Reproduzierbare editierbare Quelle tools/victory-assets.cjs. Beide werden in der normalen Sieg-/Projektanzeige verwendet und sind als eigene Vektorgrafiken im Manifest verzeichnet. Manifestversion 9, 1133 Motive. Kein externer Dienst, keine Schrift oder Laufzeitabhängigkeit. Visuelle Gesamtprüfung bleibt beim Betreiber.

## Abnahmehilfen und Referenz · 0.11.0-c-pruefung

Keine neuen Motive; weiterhin 1133 Manifesteinträge. Referenzszene jetzt 96 Rasterfelder mit denselben PNG-/Atlasmotiven und derselben EpochalonNetworks.surfaceMask-Berechnung für Fluss/Küste/Strasse wie die Weltkarte, dazu vorhandene Brücke, Anleger, Dorf, Mine, Äcker und drei transparente Einheitenmarkierungen einschliesslich Segelboot. Editierbare Szene tools/c-reference-source.js, frühere Szene im Entwicklungsprojekt erhalten. Zoom/Verschieben und drei PNG-Exportstufen integriert; 25 automatische Struktur-/Referenzprüfungen. Keine visuelle Browserabnahme behauptet.

Administrativer Browser-Leistungstest spiel/graphics.php mit paketgebundenem JSON-Bericht; normale Spielkarte und Referenzszene mit PNG-Export. 15 automatisierte Steuerungs-/Exportprüfungen. Alle 1159 Grafikdateien im ZIP vollständig dekodiert, vier Atlasblätter auf Manifest-/Framekonsistenz geprüft. Zielhosting, Zusammensetzung, Alpharänder, Kachelnähte, sechs Zoomaufnahmen und echte Browserzeiten bleiben manuell nach C-ABNAHME.md zu prüfen.
## Feldstege · 0.25.0

Asset-Manifest 18 ergänzt content-V3-I1 als Infrastrukturverknüpfung zum vorhandenen eigenen Stegmotiv content-V3-B2.png. Feldstege werden in der Infrastruktur-Ebene auf der Karte gezeichnet. Echte lokale PNG-Datei und Herkunft/Lizenz bleiben erhalten, kein externer Dienst. Visuelle Lage und Überlappungen auf dem Zielhosting manuell prüfen.

