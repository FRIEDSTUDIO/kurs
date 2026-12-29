# Kursanmeldung MACH MAL

Seite: https://friedstudio.github.io/kurs/

## So funktioniert es
- Die Kurse stehen direkt in `index.html` im Block `const KURSE = [ … ]`.
- Bei einer Anmeldung schickt der kostenlose Dienst **Web3Forms** die Anmeldung an info@machmal.studio.
- Die Buchungsbestätigung an den Teilnehmer schickt ihr selbst (einfach auf die Mail antworten).
- Eine Tabelle gibt es nicht. Ihr zählt die Anmeldungen im Postfach.

## Einmalig: Zugangsschlüssel
1. Auf web3forms.com bei „Create your Access Key“ info@machmal.studio eintragen.
2. Der Schlüssel kommt per Mail. Ihn in `index.html` bei `const WEB3FORMS_KEY = '';` eintragen (oder Claude schicken).

## Kurs schließen oder ändern
Bescheid geben, oder in `index.html` selbst ändern:
- Kurs ausgebucht: `ausgebucht: true`
- Neuer Kurs: einen Block kopieren und anpassen. Das Foto kommt in den Ordner `bilder`.

## Anleitungsvideo
- Seite für den QR-Code: https://friedstudio.github.io/kurs/video/
- Video austauschen: `video/zitrone-in-oel.mp4` durch eine neue Datei mit gleichem Namen ersetzen (unter 100 MB, sonst nimmt GitHub sie nicht an).
