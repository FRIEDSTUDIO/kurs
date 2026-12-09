# Kursanmeldung MACH MAL

Seite: https://friedstudio.github.io/kurs/

## So funktioniert es
- Die Kurse stehen direkt in `index.html` im Block `const KURSE = [ … ]`.
- Bei einer Anmeldung schickt der kostenlose Dienst **FormSubmit** zwei E-Mails:
  - die Anmeldung an info@machmal.studio,
  - eine Buchungsbestätigung an den Teilnehmer.
- Eine Tabelle gibt es nicht. Ihr zählt die Anmeldungen im Postfach.

## Einmalig: Freischalten
Die allererste Anmeldung löst bei FormSubmit eine Aktivierungsmail an info@machmal.studio aus. Dort einmal auf **Activate Form** klicken. Erst danach kommen Anmeldungen an und Bestätigungen raus.

Am besten macht ihr also selbst eine Testanmeldung, aktiviert das Formular und testet danach noch einmal.

## Kurs schließen oder ändern
Bescheid geben, oder in `index.html` selbst ändern:
- Kurs ausgebucht: `ausgebucht: true`
- Neuer Kurs: einen Block kopieren und anpassen. Das Foto kommt in den Ordner `bilder`.
