// DANE FIRMY – uzupełnij wartości w nawiasach kwadratowych.
// Pojawiają się w nagłówku, stopce, na stronie Kontakt i w klauzuli RODO przy formularzu.
export default defineAppConfig({
  firma: {
    nazwa: 'Czerwona Kropka',
    telefon: '601 713 846',
    telefonLink: 'tel:+48601713846', // ten sam numer: +48 i same cyfry
    email: 'marcin_piechota@o2.pl',
    adres: '[ULICA NUMER, KOD MIEJSCOWOŚĆ]',
    godzinyPracy: ['[np. pon.–pt.: 7:00–17:00]', '[np. sob.: 8:00–13:00]'],
    obszarDzialania: 'Szczecin',
    // Administrator danych osobowych: pełna nazwa firmy, adres siedziby, NIP
    administratorDanych: 'Czerwona Kropka [PEŁNA NAZWA Z CEIDG/KRS, ADRES SIEDZIBY, NIP]',
  },
})
