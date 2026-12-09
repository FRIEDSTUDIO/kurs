# Kursanmeldung MACH MAL – Einrichtung (ca. 15 Minuten)

## So funktioniert es
- **Website** (`index.html` + Ordner `fonts`) liegt auf GitHub Pages, so wie die Projektor-App.
- **Google-Tabelle mit Skript** (`apps-script/Code.gs`) ist das „Backend“:
  - Im Blatt **Kurse** pflegt ihr Termine, Preise und Plätze. Die Website zeigt sie automatisch an.
  - Im Blatt **Anmeldungen** landet jede Anmeldung.
  - Bei jeder Anmeldung gehen zwei E-Mails raus: eine Bestätigung an den Teilnehmer und eine Info an euch.
  - Freie Plätze werden mitgezählt. Ausgebuchte Kurse lassen keine Anmeldung mehr zu.
- Kostenlos. Die Mails gehen über euer Google-Konto raus: bis 100 Mails pro Tag mit einem normalen Konto, 1.500 mit Google Workspace.

## 1. Google-Tabelle anlegen
1. Unter sheets.google.com eine neue Tabelle anlegen und z. B. „Kursanmeldungen“ nennen. Am besten mit dem Konto, von dem die Mails kommen sollen.
2. Menü **Erweiterungen → Apps Script** öffnen.
3. Den Inhalt von `Code.gs` komplett hineinkopieren und den vorhandenen Code ersetzen.
4. Oben im Block `CONFIG` eintragen:
   - eure E-Mail-Adresse,
   - Storno- und Mitbringtext.
5. Speichern. Oben im Auswahlfeld **setup** wählen und **Ausführen** klicken.
   - Google fragt nach Berechtigungen. Konto wählen → „Erweitert“ → „Zu … wechseln (unsicher)“ → Zulassen. Das ist normal bei eigenen Skripten.
   - Danach gibt es die Blätter **Kurse** (mit 2 Beispielkursen) und **Anmeldungen**.

## 2. Als Web-App veröffentlichen
1. Rechts oben **Bereitstellen → Neue Bereitstellung** wählen.
2. Beim Zahnrad den Typ **Web-App** wählen.
3. Einstellungen:
   - **Ausführen als:** Ich
   - **Zugriff:** Jeder
4. **Bereitstellen** klicken und die **Web-App-URL** kopieren (endet auf `/exec`).

> Wenn ihr später am Skript etwas ändert, geht ihr auf **Bereitstellen → Bereitstellungen verwalten → Bearbeiten (Stift) → Version: Neue Version**. Dann bleibt die URL gleich.

## 3. URL in die Website eintragen
In `index.html` diese Zeile suchen:
```
const SCRIPT_URL = '';
```
Die URL zwischen die Anführungszeichen setzen. Solange das Feld leer ist, läuft die Seite im **Demo-Modus**: Sie zeigt Beispielkurse und verschickt nichts.

## 4. Online stellen (GitHub Pages)
1. Auf GitHub (FRIEDSTUDIO) ein neues Repository anlegen, `kurs`.
2. `index.html`, `datenschutz.html` und die Ordner `fonts` und `bilder` hochladen.
3. **Settings → Pages → Branch: main** einstellen. Die Seite ist dann unter `friedstudio.github.io/kurs` erreichbar.
4. Optional: eine eigene Domain (z. B. kurse.machmal.studio) unter Settings → Pages verbinden.

## 5. Testen
Mit eurer eigenen Adresse anmelden und prüfen:
- Bestätigung im Postfach (auch im Spam-Ordner nachsehen),
- Info-Mail an euch,
- neue Zeile im Blatt **Anmeldungen**.

Die Testzeile danach löschen, sonst zählt sie als belegter Platz.

## Kurse pflegen (Blatt „Kurse“)
| Spalte | Beispiel | Hinweis |
|---|---|---|
| ID | ZIT-0117 | eindeutig, kurz |
| Titel | Zitrone in Öl | |
| Datum | So, 17.01.2027 | so schreiben, wie es angezeigt werden soll (TT.MM. muss drin sein) |
| Uhrzeit | 14:00 – 16:00 | |
| Ort | | leer = Standardadresse aus CONFIG |
| Preis (€) | 59 | pro Person |
| Plätze | 12 | |
| Beschreibung | 1–2 Sätze | |
| Kursinhalt | eine Zeile pro Punkt | erscheint im Reiter „Kursinhalt“ |
| Zahlung | eine Zeile pro Punkt | leer = Standardtext aus CONFIG |
| Bild | bilder/objekt-in-oel.jpg | Foto in den Ordner `bilder` auf GitHub laden und hier den Pfad eintragen. Querformat 4:3, ca. 1200 px breit. Leer = „Foto folgt“ |
| Aktiv | ja / nein | „nein“ blendet den Kurs aus |

- **Ausgebucht zeigen (Verknappung):** Plätze auf 0 setzen. Der Kurs bleibt sichtbar, der Button ist grau. Ohne Datum steht dort „Ausgebucht – neuer Termin folgt“.
- **Stornierung:** Im Blatt „Anmeldungen“ in der Spalte *Status* „storniert“ eintragen. Der Platz wird dann wieder frei.

## Rechtliches
- `datenschutz.html` enthält Anbieter (Impressum), Stornoregel, Zahlung und Datenschutz. Der Footer und die Checkbox im Formular verlinken direkt dorthin.
- Statt „Tally“ steht dort jetzt Google, weil die Anmeldungen über Google gespeichert und verschickt werden.
- Die Schrift ist lokal eingebunden, es gibt also keine Verbindung zu Google Fonts.
