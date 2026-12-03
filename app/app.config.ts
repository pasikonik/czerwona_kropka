// DANE FIRMY – uzupełnij wartości w nawiasach kwadratowych.
// Pojawiają się w nagłówku, stopce, na stronie Kontakt i w klauzuli RODO przy formularzu.
export default defineAppConfig({
  firma: {
    nazwa: 'Czerwona Kropka',
    telefon: '[TELEFON]', // np. '+48 600 000 000'
    email: '[E-MAIL]', // np. 'biuro@twojafirma.pl'
    adres: '[ULICA NUMER, KOD MIEJSCOWOŚĆ]',
    godzinyPracy: ['[np. pon.–pt.: 7:00–17:00]', '[np. sob.: 8:00–13:00]'],
    obszarDzialania: '[np. Łódź i okolice do 30 km]',
    // Administrator danych osobowych: pełna nazwa firmy, adres siedziby, NIP
    administratorDanych: 'Czerwona Kropka [PEŁNA NAZWA Z CEIDG/KRS, ADRES SIEDZIBY, NIP]',
  },
})
