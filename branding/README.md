# Epochalon · Logo und Favicons

Das offene Tor, der aufsteigende Weg und die aufgehende Sonne stehen für Gründung, Entwicklung und den Wechsel der Epochen. Farben: Nachtpetrol und warmes Gold. Die Bildmarke wurde mit dem eingebauten OpenAI Imagegen erzeugt; kein Bilddienst ist im Betrieb nötig.

## Dateien

- epochalon-mark.png: Bildmarke, 1024 × 1024, transparente Aussenkanten.
- epochalon-logo-gold.png: Bild-/Wortmarke für dunkle Hintergründe, transparent.
- epochalon-logo-dunkel.png: Bild-/Wortmarke für helle Hintergründe, transparent.
- epochalon-logo-source.png: unverändertes generiertes Original, nur Entwicklungsprojekt und Grafik-ZIP.
- prompt.txt: vollständiger verwendeter Generatorprompt.
- manifest.json: Masse, Prüfsummen und Herkunft der Exporte.

Die PNG-Schriftzüge wurden lokal mit Georgia Bold gerendert. Die Schriftdatei wird nicht verteilt und ist im Spielbetrieb nicht nötig. Die Wortmarke enthält ausschliesslich «Epochalon». Der lokale reproduzierbare Export steht in tools/branding.php und benötigt PHP GD mit Freetype sowie C:/Windows/Fonts/georgiab.ttf. Kleine transparente Reste innerhalb des generierten dunklen Abzeichens werden beim Export mit Petrol unterlegt; der Alphakanal an den Aussenkanten bleibt erhalten.

## Favicons

favicon.ico enthält 16, 32 und 48 Pixel mit 32-Bit-PNG-Bilddaten. icons/ enthält PNG mit 16, 32, 48, 96, 192 und 512 Pixeln, apple-touch-icon.png mit 180 Pixeln und maskable-512.png mit Sicherheitsabstand für Gerätezuschnitte. Apple- und Maskable-Icons haben einen deckenden petrolfarbenen Hintergrund. site.webmanifest referenziert die Mobilgeräte-Icons relativ zum jeweiligen Installationsverzeichnis. Ein Manifest mit Icons allein macht das Spiel noch nicht zu einer offlinefähigen App.

Öffentliche Website und Spiel besitzen eigene lokale Kopien; die öffentliche Startseite bleibt dadurch unabhängig vom Spiel. Logo, Favicon-, Apple- und Manifest-Verweise sind in der Startseite, im Spiel, in der Referenzszene und in der gemeinsamen Ausgabe für Anmeldung, Setup und Verwaltung eingebunden. Der angekündigte Entwicklungsstart Q1 2027 bleibt erhalten.

Nur die Exportdateien werden ins normale FTP-Paket aufgenommen. Das separate Grafik-ZIP enthält zusätzlich Original und Prompt. Es wird nichts veröffentlicht und kein Spielstand geändert. Weitere Spielstufen sind vorerst zurückgestellt.
