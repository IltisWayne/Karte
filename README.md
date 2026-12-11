# Ressourcenkarte Münnerstadt – Version 1.0

Eine Karte für Münnerstadt und Umgebung, die auch ohne Internet funktioniert. Sie zeigt Orte der Stadt und eigene Orte und hilft, im Ernstfall Wasser, Medizin, Schutz und Versorgung zu finden.

Adresse: https://iltiswayne.github.io/Karte/

## Wichtig zum Datenschutz

- Eigene Orte sind standardmäßig **privat**. Sie liegen nur im Browser des jeweiligen Geräts und werden nie hochgeladen.
- Die Seite darf technisch nur Daten von ihrer eigenen Adresse laden (Sicherheitsrichtlinie). Kartenbilder kommen nur von den eingestellten Kartendiensten.
- Dieses Repository ist öffentlich. Hier liegen nur die App und öffentliche Kartendaten, keine privaten Einträge.

## Bedienung in Kürze

| Funktion | Wo |
|---|---|
| Mein Standort anzeigen | ◎ links auf der Karte |
| Ort an meinem Standort eintragen | 📍 links auf der Karte |
| Ort an beliebiger Stelle eintragen | lange auf die Karte drücken (PC: Rechtsklick) |
| Entdeckungsauftrag | 🎯 links auf der Karte oder „🎯 Entdecken“ |
| Notfallmodus | Schalter unter dem Titel |
| Offline-Vorrat laden | „Offline-Vorrat“ (im WLAN automatisch) |
| Drucken / PDF | „🖨️ Drucken“ |
| Sicherung (mit Passwort) | „Meine Daten sichern und laden“ |

## Empfohlene Routine

1. Einmal im Monat im WLAN die App öffnen. Der Vorrat aktualisiert sich dann.
2. Nach neuen Einträgen eine verschlüsselte Sicherung speichern und eine Kopie auf einen USB-Stick legen.
3. Das Notfallblatt ausdrucken und bei den Notfallsachen aufbewahren.

## Dateien

- `index.html`: die App
- `sw.js`: Service Worker für den Offline-Betrieb und den Notfallmodus
- `basemap_tiles/`: Offline-Straßenkarte, gezeichnet aus OpenStreetMap (Stand Dezember 2026)
- `relief_tiles/`: Geländerelief
- `quests.json`: 756 Orte für die Entdeckungsaufträge aus OpenStreetMap
- `leaflet.js`, `leaflet.css`, `images/`: Kartenbibliothek Leaflet 1.9.4

## Quellen und Lizenzen

- Kartendaten: © OpenStreetMap-Mitwirkende, Lizenz ODbL
- Gelände: © Bayerische Vermessungsverwaltung (geodaten.bayern.de)
- Einträge der Stadt: muennerstadt.de
- Leaflet: BSD-2-Clause, © Vladimir Agafonkin
