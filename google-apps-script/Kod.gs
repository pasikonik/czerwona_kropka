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

// [nagłówek kolumny, pole zgłoszenia] – kolejność kolumn w arkuszu i w e-mailu.
const POLA = [
  ['Data podstawienia', 'termin'],
  ['Pora', 'pora'],
  ['Kontener', 'objetosc'],
  ['Czas wynajmu', 'czasWynajmu'],
  ['Rodzaj gruzu', 'rodzaj'],
  ['Szacowana cena', 'szacowanaCena'],
  ['Kod pocztowy', 'kodPocztowy'],
  ['Ulica i numer', 'adres'],
  ['Miejsce postawienia', 'miejsce'],
  ['Imię i nazwisko', 'imieNazwisko'],
  ['Telefon', 'telefon'],
  ['E-mail', 'email'],
  ['Typ klienta', 'typKlienta'],
  ['Nazwa firmy', 'nazwaFirmy'],
  ['NIP', 'nip'],
  ['Nr BDO', 'bdo'],
  ['Dojazd i uwagi', 'opis'],
];
const NAGLOWKI = ['Data zgłoszenia', 'Status']
  .concat(POLA.map((p) => p[0]), ['Zgoda RODO']);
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
  const takNie = (v) => (v === true ? 'Tak' : 'Nie');
  zakladka.appendRow([new Date(), STATUSY[0]].concat(
    POLA.map((p) => tekst(z[p[1]])),
    [takNie(z.zgodaRodo)],
  ));

  // Zgłoszenie jest już zapisane – błąd wysyłki e-maila (np. wyczerpany dzienny limit) nie może go cofnąć.
  try {
    const wiadomosc = {
      to: EMAIL_POWIADOMIEN || Session.getEffectiveUser().getEmail(),
      name: 'Formularz zgłoszeń',
      subject: 'Zamówienie kontenera: '
        + [z.imieNazwisko, 'tel. ' + z.telefon, z.adres, z.objetosc, z.termin].filter(Boolean).join(', '),
      body: ['Nowe zamówienie kontenera ze strony.', '']
        .concat(POLA.filter((p) => z[p[1]]).map((p) => p[0] + ': ' + z[p[1]]), [
          '',
          'Wszystkie zgłoszenia: ' + arkusz.getUrl(),
        ], z.email ? ['Odpowiedz na tę wiadomość, aby napisać do klienta.'] : [])
        .join('\n'),
    };
    if (z.email) wiadomosc.replyTo = z.email; // e-mail klienta jest opcjonalny
    MailApp.sendEmail(wiadomosc);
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

// Uruchom raz z edytora (wybierz „autoryzuj” → Uruchom), żeby nadać skryptowi uprawnienia do arkusza i e-maili.
// Przy zgodzie zaznacz wszystkie uprawnienia – bez nich formularz dostanie błąd „Nie masz uprawnień”.
function autoryzuj() {
  console.log('Arkusz: ' + SpreadsheetApp.getActiveSpreadsheet().getName()
    + ', pozostały dzienny limit e-maili: ' + MailApp.getRemainingDailyQuota());
}
