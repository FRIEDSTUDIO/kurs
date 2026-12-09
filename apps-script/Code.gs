/**
 * MACH MAL – Kursanmeldung (Backend)
 * ------------------------------------------------------------
 * Läuft als Google Apps Script in einer Google-Tabelle.
 *  - Tabellenblatt "Kurse":        hier pflegt ihr eure Kurse
 *  - Tabellenblatt "Anmeldungen":  wird automatisch befüllt
 *  - Bei jeder Anmeldung: Bestätigung an Teilnehmer + Info an euch
 *
 * Einrichtung: siehe ANLEITUNG.md
 */

// ===== HIER ANPASSEN =========================================
const CONFIG = {
  TEAM_EMAIL:    'info@machmal.studio',         // an diese Adresse gehen neue Anmeldungen
  ABSENDER_NAME: 'MACH MAL',
  ANBIETER:      'MACH MAL · Ferdinand Kaiser · Industriestraße 25, 86919 Utting',
  ORT_STANDARD:  'Ort wird noch bekannt gegeben',   // wenn im Blatt "Kurse" kein Ort steht
  ZAHLUNG:       'Vor Kursbeginn schicken wir dir eine E-Mail mit dem Zahlungsangebot. Du kannst dann per PayPal-Link oder per Überweisung zahlen, oder bar zu Kursbeginn.',
  STORNO:        'Bis 48 Stunden vor Kursbeginn kannst du kostenlos stornieren, bereits gezahlte Beträge erstatten wir voll. Danach ist keine Erstattung möglich, du kannst aber jederzeit eine Ersatzperson schicken. Fällt der Kurs aus, bekommst du den Betrag komplett zurück. Zum Stornieren einfach auf diese E-Mail antworten.',
  MITBRINGEN:    'Alle Materialien sind im Kurs enthalten. Bitte Kleidung tragen, die schmutzig werden darf.',
  // Standardtext für den Reiter "Zahlung" auf der Website (pro Kurs in Spalte "Zahlung" überschreibbar).
  // Jede Zeile = ein Punkt. Format "Titel: Text".
  ZAHLUNG_WEB:   'Anmelden: Formular ausfüllen und absenden.\nBuchungsbestätigung: Kommt sofort per E-Mail.\nBezahlen: Vor Kursbeginn schicken wir dir eine E-Mail mit dem Zahlungsangebot. Du zahlst per PayPal-Link, per Überweisung oder bar zu Kursbeginn.\nStornierung: Bis 48 Stunden vor Kursbeginn kostenlos.',
  FARBE:         '#22398C'
};
// =============================================================

const SHEET_KURSE = 'Kurse';
const SHEET_ANM   = 'Anmeldungen';
const KURS_HEAD = ['ID', 'Titel', 'Untertitel', 'Datum', 'Uhrzeit', 'Ort', 'Preis (€)', 'Plätze', 'Beschreibung', 'Kursinhalt', 'Zahlung', 'Bild', 'Aktiv'];
const ANM_HEAD  = ['Zeitpunkt', 'Kurs-ID', 'Kurs', 'Datum', 'Vorname', 'Nachname', 'E-Mail', 'Telefon', 'Personen', 'Nachricht', 'Status'];

/** Einmal manuell ausführen: legt die beiden Tabellenblätter mit Beispielkursen an. */
function setup() {
  const ss = SpreadsheetApp.getActive();
  let k = ss.getSheetByName(SHEET_KURSE);
  if (!k) {
    k = ss.insertSheet(SHEET_KURSE);
    k.appendRow(KURS_HEAD);
    k.appendRow(['ZIT', 'Zitrone in Öl', '', '', '', '', '', 0,
      'Alla prima in zwei Stunden: Tonwerte sehen, Flächen setzen, verblenden. Für Einsteiger.',
      'Tonwerte und Farbtöne richtig sehen\nFlächen statt Linien malen\nNass in nass verblenden\nAlle Materialien inklusive\nDein Bild nimmst du mit nach Hause', '', 'bilder/zitrone-in-oel.jpg', 'ja']);
    k.appendRow(['AMM-1222', 'Ammersee Landschaften', 'Abstrakte Postkarten in Acryl', 'Di, 22.12.2026', '19:00 Uhr', 'Utting, genaue Adresse folgt', 38, 12,
      'Landschaften vom Ammersee, frei und abstrakt im Postkartenformat gemalt.',
      'Landschaft auf Flächen und Farben reduzieren\nMehrere Postkarten in Acryl malen\nAlle Materialien inklusive\nDeine Karten nimmst du mit nach Hause', '', 'bilder/ammersee-landschaften.jpg', 'ja']);
    k.appendRow(['OBJ-0114', 'Objekt in Öl', '', 'Do, 14.01.2027', '', '', '', 12,
      'Ein Alltagsobjekt alla prima in Öl: Tonwerte sehen, Flächen setzen, verblenden. Für Einsteiger.',
      'Tonwerte und Farbtöne richtig sehen\nFlächen statt Linien malen\nNass in nass verblenden\nAlle Materialien inklusive\nDein Bild nimmst du mit nach Hause', '', 'bilder/objekt-in-oel.jpg', 'ja']);
    k.getRange(1, 1, 1, KURS_HEAD.length).setFontWeight('bold').setBackground('#E8ECF7');
    k.getRange('D:D').setNumberFormat('@');   // Datum als Text, wie eingegeben
    k.setFrozenRows(1);
    k.autoResizeColumns(1, KURS_HEAD.length);
  }
  let a = ss.getSheetByName(SHEET_ANM);
  if (!a) {
    a = ss.insertSheet(SHEET_ANM);
    a.appendRow(ANM_HEAD);
    a.getRange(1, 1, 1, ANM_HEAD.length).setFontWeight('bold').setBackground('#E8ECF7');
    a.setFrozenRows(1);
  }
}

/** Liefert die aktiven Kurse inkl. freier Plätze an die Website. */
function doGet() {
  return json_({ ok: true, kurse: kurse_() });
}

/** Nimmt eine Anmeldung von der Website entgegen. */
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const d = JSON.parse(e.postData.contents || '{}');
    if (d.website) return json_({ ok: true });            // Spam-Falle (verstecktes Feld)

    const vorname  = clean_(d.vorname, 60);
    const nachname = clean_(d.nachname, 60);
    const email    = clean_(d.email, 120).toLowerCase();
    const telefon  = clean_(d.telefon, 40);
    const nachricht = clean_(d.nachricht, 1000);
    const personen = Math.max(1, Math.min(10, parseInt(d.personen, 10) || 1));

    if (!vorname || !nachname) return json_({ ok: false, fehler: 'Bitte gib deinen Namen an.' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json_({ ok: false, fehler: 'Bitte prüfe deine E-Mail-Adresse.' });
    if (!d.einwilligung) return json_({ ok: false, fehler: 'Bitte bestätige die Datenschutzhinweise.' });

    const kurs = kurse_().find(function (x) { return x.id === d.kursId; });
    if (!kurs) return json_({ ok: false, fehler: 'Dieser Kurs ist nicht mehr verfügbar.' });
    if (personen > kurs.frei) {
      return json_({ ok: false, fehler: kurs.frei > 0
        ? 'Es sind nur noch ' + kurs.frei + ' Plätze frei.'
        : 'Dieser Kurs ist leider ausgebucht.' });
    }

    SpreadsheetApp.getActive().getSheetByName(SHEET_ANM).appendRow([
      new Date(), kurs.id, kurs.titel, kurs.datum, vorname, nachname, email, telefon, personen, nachricht, 'angemeldet'
    ]);

    const anm = { vorname: vorname, nachname: nachname, email: email, telefon: telefon, personen: personen, nachricht: nachricht };
    mailTeilnehmer_(kurs, anm);
    mailTeam_(kurs, anm);

    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, fehler: 'Technischer Fehler. Bitte versuch es später noch einmal oder schreib uns eine E-Mail.' });
  } finally {
    lock.releaseLock();
  }
}

// ---------- Daten ----------

function kurse_() {
  const ss = SpreadsheetApp.getActive();
  const kRows = ss.getSheetByName(SHEET_KURSE).getDataRange().getValues().slice(1);
  const aRows = ss.getSheetByName(SHEET_ANM).getDataRange().getValues().slice(1);

  const belegt = {};
  aRows.forEach(function (r) {
    if (String(r[10]).toLowerCase() === 'storniert') return;
    belegt[r[1]] = (belegt[r[1]] || 0) + (Number(r[8]) || 0);
  });

  return kRows
    .filter(function (r) { return r[0] && String(r[12]).toLowerCase().trim() !== 'nein'; })
    .map(function (r) {
      const plaetze = Number(r[7]) || 0;
      return {
        id: String(r[0]).trim(),
        titel: String(r[1]),
        untertitel: String(r[2] || ''),
        datum: datum_(r[3]),
        uhrzeit: r[4] ? zeit_(r[4]) : (r[3] ? 'Uhrzeit folgt' : ''),
        ort: String(r[5] || CONFIG.ORT_STANDARD),
        preis: Number(r[6]) || 0,
        plaetze: plaetze,
        frei: Math.max(0, plaetze - (belegt[String(r[0]).trim()] || 0)),
        beschreibung: String(r[8] || ''),
        inhalt: String(r[9] || ''),
        zahlung: String(r[10] || CONFIG.ZAHLUNG_WEB),
        bild: String(r[11] || '').trim()
      };
    });
}

function datum_(v) {
  if (v instanceof Date) {
    const tage = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
    return tage[v.getDay()] + ', ' + Utilities.formatDate(v, 'Europe/Berlin', 'dd.MM.yyyy');
  }
  return String(v);
}
function zeit_(v) {
  return v instanceof Date ? Utilities.formatDate(v, 'Europe/Berlin', 'HH:mm') + ' Uhr' : String(v);
}

// ---------- E-Mails ----------

function mailTeilnehmer_(k, a) {
  const summe = k.preis * a.personen;
  const zeilen = [
    ['Kurs', k.titel + (k.untertitel ? ' – ' + k.untertitel : '')],
    ['Datum', k.datum],
    ['Uhrzeit', k.uhrzeit],
    ['Ort', k.ort],
    ['Personen', a.personen],
    ['Kursbeitrag', euro_(summe) + (a.personen > 1 && k.preis ? ' ('  + a.personen + ' × ' + euro_(k.preis) + ')' : '')]
  ];
  const inhalt =
    '<p style="margin:0 0 16px">Hallo ' + esc_(a.vorname) + ',</p>' +
    '<p style="margin:0 0 24px">vielen Dank für deine Anmeldung. Dein Platz ist für dich reserviert. Hier sind alle Details:</p>' +
    tabelle_(zeilen) +
    block_('Zahlung', CONFIG.ZAHLUNG) +
    block_('Mitbringen', CONFIG.MITBRINGEN) +
    block_('Stornierung', CONFIG.STORNO) +
    '<p style="margin:28px 0 0">Wir freuen uns auf dich.<br><strong>Dein MACH MAL Team</strong></p>';

  MailApp.sendEmail({
    to: a.email,
    subject: 'Buchungsbestätigung: ' + k.titel + ' am ' + k.datum,
    htmlBody: rahmen_('Danke für deine Anmeldung.', inhalt),
    body: textVersion_(a, k, summe),
    name: CONFIG.ABSENDER_NAME,
    replyTo: CONFIG.TEAM_EMAIL
  });
}

function mailTeam_(k, a) {
  const frei = k.frei - a.personen;
  const zeilen = [
    ['Kurs', k.titel + ' (' + k.id + ')'],
    ['Datum', k.datum + ', ' + k.uhrzeit],
    ['Name', a.vorname + ' ' + a.nachname],
    ['E-Mail', a.email],
    ['Telefon', a.telefon || '–'],
    ['Personen', a.personen],
    ['Betrag', euro_(k.preis * a.personen)],
    ['Nachricht', a.nachricht || '–'],
    ['Noch frei', frei + ' von ' + k.plaetze]
  ];
  MailApp.sendEmail({
    to: CONFIG.TEAM_EMAIL,
    subject: 'Neue Anmeldung: ' + k.titel + ' – ' + a.vorname + ' ' + a.nachname + ' (' + a.personen + ')',
    htmlBody: rahmen_('Neue Anmeldung', tabelle_(zeilen) +
      '<p style="margin:24px 0 0;color:#5A6072;font-size:13px">Alle Anmeldungen stehen in der Google-Tabelle. Antworten geht direkt an die Teilnehmerin / den Teilnehmer.</p>'),
    name: 'Kursanmeldung Website',
    replyTo: a.email
  });
}

function rahmen_(titel, inhalt) {
  return '' +
  '<div style="background:#F3F1EC;padding:32px 12px;font-family:Helvetica,Arial,sans-serif;color:#1E2433">' +
  '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden">' +
  '<tr><td style="background:' + CONFIG.FARBE + ';padding:26px 32px">' +
    '<div style="color:#DDE85E;font-size:13px;font-weight:bold;letter-spacing:2px">MACH MAL</div>' +
    '<div style="color:#ffffff;font-size:24px;font-weight:bold;margin-top:6px">' + esc_(titel) + '</div>' +
  '</td></tr>' +
  '<tr><td style="padding:30px 32px;font-size:15px;line-height:1.55">' + inhalt + '</td></tr>' +
  '<tr><td style="padding:18px 32px;border-top:1px solid #ECEAE4;font-size:12px;color:#8A8F9C">' +
    esc_(CONFIG.ANBIETER) + ' · ' + esc_(CONFIG.TEAM_EMAIL) +
  '</td></tr></table></div>';
}

function tabelle_(zeilen) {
  return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:15px">' +
    zeilen.map(function (z) {
      return '<tr><td style="padding:9px 0;border-bottom:1px solid #ECEAE4;color:#5A6072;width:120px;vertical-align:top">' + esc_(z[0]) +
             '</td><td style="padding:9px 0;border-bottom:1px solid #ECEAE4;font-weight:bold">' + esc_(String(z[1])).replace(/\n/g, '<br>') + '</td></tr>';
    }).join('') + '</table>';
}

function block_(titel, text) {
  return '<div style="margin-top:22px"><div style="font-size:12px;font-weight:bold;letter-spacing:1.5px;color:' + CONFIG.FARBE +
         ';text-transform:uppercase;margin-bottom:4px">' + esc_(titel) + '</div><div>' + esc_(text).replace(/\n/g, '<br>') + '</div></div>';
}

function textVersion_(a, k, summe) {
  return 'Hallo ' + a.vorname + ',\n\nvielen Dank für deine Anmeldung.\n\n' +
    'Kurs: ' + k.titel + '\nDatum: ' + k.datum + '\nUhrzeit: ' + k.uhrzeit + '\nOrt: ' + k.ort +
    '\nPersonen: ' + a.personen + '\nKursbeitrag: ' + euro_(summe) + '\n\n' +
    CONFIG.ZAHLUNG + '\n\n' + CONFIG.MITBRINGEN + '\n\n' + CONFIG.STORNO + '\n\nDein MACH MAL Team';
}

// ---------- Hilfsfunktionen ----------

function euro_(n) { if (!n) return 'wird noch bekannt gegeben'; return n.toFixed(2).replace('.', ',').replace(',00', '') + ' €'; }
function clean_(v, max) { return String(v || '').trim().slice(0, max); }
function esc_(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
