# Epochalon – Entdeckungsbaum v0.2

## Auftrag an den Programmieragenten

Implementiere die rundenbasierte Forschung pro Zivilisation, die Auswahl der nächsten Entdeckung und den automatisch erzeugten Hilfeartikel. Verwende für Menschen und Computergegner dieselbe Verfügbarkeitsprüfung. Halte Forschungsdaten, Spielstand und Darstellung getrennt, damit später weitere Spieler und Inhalte hinzukommen können.

Lade `Epochalon-Entdeckungsbaum.json` als Datenquelle. Der vollständige Katalog steht auch am Ende dieses Dokuments. Falls dir nur das Markdown vorliegt, übernimm die Tabellen mit ihren IDs und direkten Voraussetzungen. Die SVG v0.2 zeigt den Ausgangszustand als visuelle Referenz.

## Regeln und Datenmodell

- Jede Zivilisation startet ohne abgeschlossene Forschung. Zuerst stehen F und T zur Wahl. Beide dürfen in beliebiger Reihenfolge erforscht werden.
- Jeder Eintrag in `nodes` besitzt eine dauerhafte `id`, einen deutschen Anzeigenamen `name`, den Zweigschlüssel `branch`, die Epoche `era` und eine Liste `needs`. Bei den Startoptionen sind Zweig und Epoche null. Die Namen der Zweige stehen in `branches`. Die Liste `eras` legt die Anzeigereihenfolge fest.
- Alle IDs in `needs` müssen abgeschlossen sein (UND). Eine leere Liste bedeutet sofort verfügbar. Alle direkten Voraussetzungen sind explizit angegeben. Leite keine weiteren Bedingungen aus Reihenfolge, ID oder Epoche ab.
- Die acht Epochen gruppieren den Entwurf für die Anzeige. Eine Regel für den Epochenwechsel der gesamten Zivilisation bleibt offen.
- Pro Zivilisation läuft höchstens eine Forschung. Wissen bleibt nach dem Abschluss erhalten. Die nächste Auswahl umfasst höchstens acht Einträge. Zeige alle gültigen Optionen. Bei mehr als acht liegt ein Datenfehler vor.

## Ablauf und Spielstand

Speichere je Zivilisation die Datenversion, die Menge abgeschlossener IDs, die aktive ID oder null und die bisher investierten Wissenspunkte. Speichere die Auswahl und den Hilfestatus als abgeleitete Werte nur im flüchtigen Zustand.

~~~text
kandidaten(abgeschlossen):
    return alle Einträge n, für die gilt
        n.id ist nicht in abgeschlossen
        UND jede ID aus n.needs ist in abgeschlossen

auswahl(spielstand):
    falls spielstand.aktiv gesetzt ist: return []
    return kandidaten(spielstand.abgeschlossen)
~~~

1. Prüfe beim Start eines Forschungsauftrags erneut, ob die gewählte ID in der aktuellen Auswahl liegt. Lehne ungültige Aufträge ohne Zustandsänderung ab.
2. Verbuch den Wissensgewinn genau einmal pro ausgewerteter Runde. Das Öffnen der Hilfe, Laden eines Spielstands oder Verstreichen von Echtzeit erzeugt keinen Fortschritt.
3. Bei Abschluss füge die aktive ID einmalig zur Menge abgeschlossener IDs hinzu, beende den Auftrag und aktualisiere Auswahl und Hilfe gemeinsam. Neu erfüllte Voraussetzungen gelten sofort für die nächste Wahl.
4. Sind alle Entdeckungen abgeschlossen, zeige «Alle Entdeckungen erforscht» und fordere keine weitere Auswahl an. Bei unvollständigem Baum ohne aktive oder verfügbare Forschung melde einen Datenfehler.

## Automatische Spielhilfe

Erzeuge die Hilfe aus allen Einträgen und ihren Beziehungen. Zeige die beiden Startoptionen separat und gruppiere den Rest nach Epoche und Zweig. Verlinke alle direkten Voraussetzungen. Ermittle Folgeentwicklungen durch Umkehrung der Beziehungen. Die normale Auswahlliste zeigt nur aktuell wählbare Entdeckungen.

| Status | Bedingung in Prüfreihenfolge | Darstellung |
|---|---|---|
| Erforscht | ID ist abgeschlossen | Grün mit Häkchen |
| In Arbeit | ID ist aktiv | Gelb mit Fortschrittsanzeige |
| Erforschbar | Alle Voraussetzungen erfüllt | Gelb mit Text |
| Gesperrt | Mindestens eine Voraussetzung fehlt | Grau mit fehlenden IDs |

«In Arbeit» ist ein Darstellungsvorschlag. Während einer laufenden Forschung bleiben weitere Kandidaten in der Hilfe sichtbar. Die nächste Wahl öffnet sich erst nach Abschluss.

## Validierung und Erweiterung

Prüfe vor Spielbeginn eindeutige IDs, gültige Zweige und Epochen, vorhandene Referenzen, doppelte Voraussetzungen und Zyklen. Prüfe die Erreichbarkeit aller Knoten durch topologische Sortierung. Bestehende IDs bleiben bei Erweiterungen stabil. Wenn sich Voraussetzungen ändern, versioniere die Daten und plane eine Migration älterer Spielstände.

**Nachweis der Obergrenze in v0.2.** Jeder Zweig ist eine durchgehende Kette. Deshalb kann nur der erste noch offene Eintrag jeder Kette zur Wahl stehen. Ohne Startwissen gibt es zwei Optionen. Nach genau einer Startentdeckung sind höchstens vier Zweige und die zweite Startoption verfügbar. Nach beiden gilt die Grenze von acht Zweigen. Zusätzliche Voraussetzungen können die Auswahl nur verkleinern.

Bei einer Erweiterung prüfe, ob diese Kettenstruktur erhalten bleibt. Für frei verzweigte Graphen entspricht die grösste mögliche Auswahl der grössten Menge paarweise voneinander unabhängiger Knoten unter Berücksichtigung aller indirekten Voraussetzungen. Berechne diese Breite beispielsweise über maximales bipartites Matching auf der transitiven Hülle. Weise Daten mit einer Breite über acht zurück.

## Abnahmetests

Vergleiche die ID-Mengen ohne Rücksicht auf ihre Reihenfolge. In diesen Beispielen läuft kein Auftrag. Die gleichen Fälle stehen unter `examples` in der JSON-Datei.

| Abgeschlossen | Erwartete Auswahl | Anzahl |
|---|---|---:|
| Keine | F, T | 2 |
| F | T, L1, W1, G1, K1 | 5 |
| T | F, H1, B1, V1, M1 | 5 |
| F, T | L1, H1, B1, V1, W1, G1, M1, K1 | 8 |
| F, T, L1, L2 | H1, B1, V1, W1, G1, M1, K1 | 7 |
| F, T, L1, L2, B1, B2 | L3, H1, V1, W1, G1, M1, K1 | 7 |

- L3 (Bewässerung) benötigt L2 und B2. Prüfe beide Fälle mit jeweils nur einer erfüllten Voraussetzung.
- Starte F bei Spieler A. Ein zweiter Auftrag wird abgelehnt. Spieler B kann weiterhin F oder T wählen. Nach Speichern und Laden bleiben die Zustände getrennt.
- Prüfe den vollständigen Durchlauf mit 130 eindeutigen Abschlüssen. Die Hilfe enthält von Anfang an alle 130 Einträge.

## Offene Spielentscheidungen

Forschungskosten, Wissensgewinn pro Runde, Restpunkte beim Abschluss, Wechsel laufender Aufträge, konkrete Freischaltungen und Schwierigkeitsmodifikatoren sind noch offen. Verwende für Tests separat konfigurierte Beispielwerte. Eine fehlende Kostenangabe bedeutet keinen automatischen Abschluss.

## Vollständiger Katalog

Die letzte Spalte nennt alle unmittelbar erforderlichen IDs. Ein Strich steht für eine leere Liste.

### Startoptionen

| ID | Entdeckung | Epoche | Voraussetzungen (alle) |
|---|---|---|---|
| F | Beherrschung des Feuers | – | – |
| T | Erste Werkzeuge | – | – |

### L – Ernährung

| ID | Entdeckung | Epoche | Voraussetzungen (alle) |
|---|---|---|---|
| L1 | Garen von Nahrung | Frühzeit | F |
| L2 | Ackerbau | Frühzeit | L1 |
| L3 | Bewässerung | Altertum | L2, B2 |
| L4 | Pflugwirtschaft | Altertum | L3, H3 |
| L5 | Fruchtwechsel | Antike | L4 |
| L6 | Fruchtbarmachung | Antike | L5 |
| L7 | Dreifelderwirtschaft | Mittelalter | L6 |
| L8 | Saatgutauswahl | Mittelalter | L7 |
| L9 | Pflanzenzüchtung | Neuzeit | L8, W8 |
| L10 | Agrarchemie | Neuzeit | L9, W9 |
| L11 | Mineraldünger | Industriezeitalter | L10, H10 |
| L12 | Motorisierter Anbau | Industriezeitalter | L11, B11 |
| L13 | Präzisionsbewässerung | Informationszeitalter | L12, B12 |
| L14 | Sensorgestützter Anbau | Informationszeitalter | L13, W13 |
| L15 | Autonome Feldarbeit | Plausible Zukunft | L14, H14 |
| L16 | Geschlossene Agrarkreisläufe | Plausible Zukunft | L15, K15 |

### H – Handwerk

| ID | Entdeckung | Epoche | Voraussetzungen (alle) |
|---|---|---|---|
| H1 | Steinbearbeitung | Frühzeit | T |
| H2 | Töpferei | Frühzeit | H1, F |
| H3 | Kupferverarbeitung | Altertum | H2 |
| H4 | Bronzeverarbeitung | Altertum | H3 |
| H5 | Eisenverarbeitung | Antike | H4 |
| H6 | Schmiedekunst | Antike | H5 |
| H7 | Feinmechanik | Mittelalter | H6, W4 |
| H8 | Präzisionswerkzeuge | Mittelalter | H7 |
| H9 | Werkzeugmaschinen | Neuzeit | H8 |
| H10 | Dampfmaschine | Neuzeit | H9, W9 |
| H11 | Massenproduktion | Industriezeitalter | H10 |
| H12 | Elektrotechnik | Industriezeitalter | H11, W10 |
| H13 | Elektronik | Informationszeitalter | H12 |
| H14 | Industrieroboter | Informationszeitalter | H13, W13 |
| H15 | Adaptive Fertigung | Plausible Zukunft | H14, W14 |
| H16 | Selbstreparierende Maschinen | Plausible Zukunft | H15, W15 |

### B – Infrastruktur

| ID | Entdeckung | Epoche | Voraussetzungen (alle) |
|---|---|---|---|
| B1 | Hüttenbau | Frühzeit | T |
| B2 | Erdbau | Frühzeit | B1 |
| B3 | Strassenbau | Altertum | B2, H1 |
| B4 | Steinbau | Altertum | B3 |
| B5 | Brückenbau | Antike | B4, W4 |
| B6 | Wasserleitungen | Antike | B5, H2 |
| B7 | Mühlkanäle | Mittelalter | B6, L3 |
| B8 | Schleusen | Mittelalter | B7 |
| B9 | Kanalnetze | Neuzeit | B8 |
| B10 | Eisenbahn | Neuzeit | B9, H10 |
| B11 | Motorisierter Verkehr | Industriezeitalter | B10, H11 |
| B12 | Stromnetze | Industriezeitalter | B11, H12 |
| B13 | Elektrische Bahnen | Informationszeitalter | B12 |
| B14 | Digitale Verkehrslenkung | Informationszeitalter | B13, W13 |
| B15 | Intelligente Stromnetze | Plausible Zukunft | B14, W14 |
| B16 | Autarke Stadtquartiere | Plausible Zukunft | B15, L15 |

### V – Schifffahrt

| ID | Entdeckung | Epoche | Voraussetzungen (alle) |
|---|---|---|---|
| V1 | Flossbau | Frühzeit | T |
| V2 | Einbaum | Frühzeit | V1 |
| V3 | Ruderboote | Altertum | V2 |
| V4 | Segelschifffahrt | Altertum | V3 |
| V5 | Fährverbindungen | Antike | V4, B3 |
| V6 | Küstennavigation | Antike | V5, W3 |
| V7 | Seekarten | Mittelalter | V6 |
| V8 | Hochseeschifffahrt | Mittelalter | V7 |
| V9 | Präzisionsnavigation | Neuzeit | V8, H8 |
| V10 | Dampfschifffahrt | Neuzeit | V9, H10 |
| V11 | Motorschiffe | Industriezeitalter | V10, B11 |
| V12 | Funknavigation | Industriezeitalter | V11, H12 |
| V13 | Containerverkehr | Informationszeitalter | V12, B12 |
| V14 | Satellitennavigation | Informationszeitalter | V13, W13 |
| V15 | Autonome Schiffe | Plausible Zukunft | V14, W14 |
| V16 | Emissionsfreie Schifffahrt | Plausible Zukunft | V15, B15 |

### W – Wissenschaft

| ID | Entdeckung | Epoche | Voraussetzungen (alle) |
|---|---|---|---|
| W1 | Naturbeobachtung | Frühzeit | F |
| W2 | Zählen | Frühzeit | W1 |
| W3 | Kalender | Altertum | W2 |
| W4 | Geometrie | Altertum | W3 |
| W5 | Astronomie | Antike | W4 |
| W6 | Algebra | Antike | W5, G4 |
| W7 | Universitäten | Mittelalter | W6, G6 |
| W8 | Buchdruck | Mittelalter | W7, H6 |
| W9 | Experimentelle Physik | Neuzeit | W8 |
| W10 | Elektromagnetismus | Neuzeit | W9 |
| W11 | Rechentechnik | Industriezeitalter | W10, H9 |
| W12 | Programmierbare Rechner | Industriezeitalter | W11, H12 |
| W13 | Informatik | Informationszeitalter | W12, H13 |
| W14 | Maschinelles Lernen | Informationszeitalter | W13 |
| W15 | Erklärbare KI | Plausible Zukunft | W14 |
| W16 | Autonome Forschung | Plausible Zukunft | W15, H15 |

### G – Gesellschaft

| ID | Entdeckung | Epoche | Voraussetzungen (alle) |
|---|---|---|---|
| G1 | Arbeitsteilung | Frühzeit | F |
| G2 | Tauschhandel | Frühzeit | G1 |
| G3 | Vorratsverwaltung | Altertum | G2, W2 |
| G4 | Schrift | Altertum | G3 |
| G5 | Gesetzgebung | Antike | G4 |
| G6 | Staatsverwaltung | Antike | G5 |
| G7 | Diplomatie | Mittelalter | G6 |
| G8 | Bankwesen | Mittelalter | G7, W6 |
| G9 | Handelsgesellschaften | Neuzeit | G8, V8 |
| G10 | Versicherungswesen | Neuzeit | G9 |
| G11 | Sozialversicherung | Industriezeitalter | G10, H11 |
| G12 | Internationale Organisationen | Industriezeitalter | G11 |
| G13 | Globale Handelsnetze | Informationszeitalter | G12, V13 |
| G14 | Digitale Verwaltung | Informationszeitalter | G13, W13 |
| G15 | Digitale Mitbestimmung | Plausible Zukunft | G14 |
| G16 | Politiksimulationen | Plausible Zukunft | G15, W15 |

### M – Militärwesen

| ID | Entdeckung | Epoche | Voraussetzungen (alle) |
|---|---|---|---|
| M1 | Gemeinsame Wache | Frühzeit | T |
| M2 | Organisierte Verteidigung | Frühzeit | M1, G1 |
| M3 | Kriegerverbände | Altertum | M2 |
| M4 | Befehlshierarchie | Altertum | M3, G4 |
| M5 | Berufsheer | Antike | M4, G5 |
| M6 | Versorgungstrupps | Antike | M5, B3 |
| M7 | Flottenorganisation | Mittelalter | M6, V4 |
| M8 | Militärakademien | Mittelalter | M7, W7 |
| M9 | Stehendes Heer | Neuzeit | M8 |
| M10 | Generalstab | Neuzeit | M9 |
| M11 | Bahnlogistik | Industriezeitalter | M10, B10 |
| M12 | Motorisierte Verbände | Industriezeitalter | M11, B11 |
| M13 | Luftstreitkräfte | Informationszeitalter | M12, H12 |
| M14 | Satellitenaufklärung | Informationszeitalter | M13, V14 |
| M15 | Autonome Aufklärung | Plausible Zukunft | M14, W14 |
| M16 | Vernetzte Schutzverbände | Plausible Zukunft | M15, K14 |

### K – Gesundheit

| ID | Entdeckung | Epoche | Voraussetzungen (alle) |
|---|---|---|---|
| K1 | Pflanzenheilkunde | Frühzeit | F |
| K2 | Wundversorgung | Frühzeit | K1, T |
| K3 | Geburtshilfe | Altertum | K2 |
| K4 | Heilkunde | Altertum | K3, G4 |
| K5 | Anatomie | Antike | K4 |
| K6 | Ärzteschulen | Antike | K5 |
| K7 | Hospitäler | Mittelalter | K6, B4 |
| K8 | Öffentliche Hygiene | Mittelalter | K7, B6 |
| K9 | Impfungen | Neuzeit | K8 |
| K10 | Mikrobiologie | Neuzeit | K9, H8 |
| K11 | Keimfreie Chirurgie | Industriezeitalter | K10 |
| K12 | Antibiotika | Industriezeitalter | K11 |
| K13 | Intensivmedizin | Informationszeitalter | K12, H13 |
| K14 | Genommedizin | Informationszeitalter | K13, W13 |
| K15 | Regenerative Medizin | Plausible Zukunft | K14 |
| K16 | Gezüchtete Ersatzorgane | Plausible Zukunft | K15, H15 |
