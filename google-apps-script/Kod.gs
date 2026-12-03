/**
 * Zgłoszenia ze strony → zakładka „Zgłoszenia” w tym arkuszu + powiadomienie e-mail.
 * Ten plik wklejasz w edytorze Apps Script arkusza (Rozszerzenia → Apps Script).
 * Instrukcja krok po kroku: README.md projektu, sekcja „Arkusz Google”.
 */

// Ten sam długi, losowy ciąg co NUXT_GOOGLE_SCRIPT_SEKRET w pliku .env strony.
const SEKRET = 'WKLEJ_TUTAJ_SEKRET_Z_PLIKU_ENV';

// Gdzie wysyłać powiadomienia, np. 'biuro@firma.pl' albo 'a@firma.pl,b@firma.pl'.
// Puste = konto Google, na którym działa skrypt.
const EMAIL_POWIADOMIEN = '';

const NAGLOWKI = ['Data zgłoszenia', 'Status', 'Imię i nazwisko', 'Telefon', 'E-mail', 'Adres odbioru',
  'Preferowany termin', 'Rodzaj gruzu', 'Objętość', 'Opis / uwagi', 'Zgoda RODO'];
const STATUSY = ['Nowe', 'Potwierdzone', 'Zrealizowane', 'Anulowane'];

function doPost(e) {
  let z;
  try {
    z = JSON.parse(e.postData.contents);
  } catch (err) {
    return odpowiedz({ ok: false, blad: 'Nieprawidłowe dane' });
  }
  if (SEKRET.length < 20 || SEKRET.indexOf('WKLEJ') === 0 || z.sekret !== SEKRET) {
    return odpowiedz({ ok: false, blad: 'Nieprawidłowy sekret' });
  }

  const arkusz = SpreadsheetApp.getActiveSpreadsheet();
  const zakladka = arkusz.getSheetByName('Zgłoszenia') || przygotujZakladke(arkusz);
  // Apostrof wymusza tekst: chroni numery typu +48 / 0048 i blokuje wstrzyknięcie formuł (=, +, -, @).
  const tekst = (v) => "'" + String(v == null ? '' : v);
  zakladka.appendRow([
    new Date(), STATUSY[0], tekst(z.imieNazwisko), tekst(z.telefon), tekst(z.email), tekst(z.adres),
    tekst(z.termin), tekst(z.rodzaj), tekst(z.objetosc), tekst(z.opis), z.zgodaRodo === true ? 'Tak' : 'Nie',
  ]);

  // Zgłoszenie jest już zapisane – błąd wysyłki e-maila (np. wyczerpany dzienny limit) nie może go cofnąć.
  try {
    MailApp.sendEmail({
      to: EMAIL_POWIADOMIEN || Session.getEffectiveUser().getEmail(),
      replyTo: z.email,
      name: 'Formularz zgłoszeń',
      subject: 'Nowe zgłoszenie: ' + z.imieNazwisko + ', termin ' + z.termin,
      body: [
        'Nowe zgłoszenie wywozu gruzu ze strony.',
        '',
        'Imię i nazwisko: ' + z.imieNazwisko,
        'Telefon: ' + z.telefon,
        'E-mail: ' + z.email,
        'Adres odbioru: ' + z.adres,
        'Preferowany termin: ' + z.termin,
        'Rodzaj gruzu: ' + z.rodzaj,
        'Objętość: ' + z.objetosc,
        'Opis / uwagi: ' + (z.opis || '—'),
        '',
        'Wszystkie zgłoszenia: ' + arkusz.getUrl(),
        'Odpowiedz na tę wiadomość, aby napisać do klienta.',
      ].join('\n'),
    });
  } catch (err) {
    console.error('Nie udało się wysłać powiadomienia e-mail: ' + err);
  }

  return odpowiedz({ ok: true });
}

function przygotujZakladke(arkusz) {
  const zakladka = arkusz.insertSheet('Zgłoszenia', 0);
  zakladka.appendRow(NAGLOWKI);
  zakladka.getRange(1, 1, 1, NAGLOWKI.length).setFontWeight('bold');
  zakladka.setFrozenRows(1);
  zakladka.getRange('B2:B').setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(STATUSY, true).build(),
  );
  return zakladka;
}

function odpowiedz(dane) {
  return ContentService.createTextOutput(JSON.stringify(dane)).setMimeType(ContentService.MimeType.JSON);
}
