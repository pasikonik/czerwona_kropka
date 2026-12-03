// Pola formularza i walidacja – wspólne dla przeglądarki i serwera, żeby reguły były w jednym miejscu.
// Listy wyboru możesz dopasować do oferty firmy (zmiana działa od razu w formularzu i na serwerze).

// Podział czysty / zmieszany jest kluczowy dla wyceny – utylizacja gruzu zmieszanego jest droższa.
export const RODZAJE_GRUZU = [
  'Gruz czysty (beton, cegła, ceramika, kamień)',
  'Gruz zmieszany (z tynkiem, drewnem, folią, styropianem)',
  'Ziemia / grunt',
  'Odpady remontowe zmieszane',
  'Papa',
  'Inny (opisz w uwagach)',
] as const

// Dopasuj do kontenerów, którymi firma faktycznie dysponuje.
export const KONTENERY = [
  'Big-Bag (ok. 1 m³)',
  'Kontener 3 m³',
  'Kontener 5 m³',
  'Kontener 7 m³',
  'Kontener 10 m³',
  'Nie wiem – proszę o doradzenie',
] as const

// Cena za 1 m³ gruzu czystego. Dla pozostałych rodzajów to cena podstawowa („od”) – dokładną firma potwierdza.
export const CENA_ZA_M3 = 200

// m³ odczytane z nazwy kontenera, np. 'Kontener 5 m³' → 5, 'Big-Bag (ok. 1 m³)' → 1; bez m³ (np. 'Nie wiem') → null.
export function m3Kontenera(kontener: string) {
  const m = kontener.match(/(\d+(?:[.,]\d+)?)\s*m³/)
  return m ? Number(m[1].replace(',', '.')) : null
}

export const formatZl = (kwota: number) =>
  new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN', maximumFractionDigits: 0 }).format(kwota)

export function szacunekCeny(rodzaj: string, kontener: string) {
  const m3 = m3Kontenera(kontener)
  if (!rodzaj || m3 === null) return null
  const kwota = Math.round(m3 * CENA_ZA_M3)
  const podstawowa = rodzaj !== RODZAJE_GRUZU[0]
  return { kwota, podstawowa, tekst: `${podstawowa ? 'od' : 'ok.'} ${formatZl(kwota)}` }
}

export const CZASY_WYNAJMU = ['1 dzień', '2–3 dni', '4–7 dni', 'ponad 7 dni'] as const

// Kontener na drodze publicznej wymaga zezwolenia na zajęcie pasa drogowego.
export const MIEJSCA = ['Na posesji (teren prywatny)', 'Na drodze publicznej (ulica, chodnik, pobocze)'] as const
export const PAS_DROGOWY = MIEJSCA[1]

export const PORY = ['Dowolna pora', 'Przed południem', 'Po południu'] as const

export const TYPY_KLIENTA = ['Osoba prywatna', 'Firma'] as const
export const FIRMA = TYPY_KLIENTA[1]

export interface Zgloszenie {
  // Wymagane: tylko to, bez czego nie oddzwonimy. Resztę klient może podać albo ustalimy przez telefon.
  imieNazwisko: string
  telefon: string
  miejscowosc: string
  zgodaRodo: boolean
  // Opcjonalne – sprawdzane tylko, jeśli zostały wypełnione.
  rodzaj: string
  objetosc: string // wielkość kontenera
  kodPocztowy: string // 00-000
  adres: string // ulica i numer
  miejsce: string // gdzie postawić kontener
  termin: string // data podstawienia, RRRR-MM-DD
  pora: string
  czasWynajmu: string
  email: string
  typKlienta: string
  nazwaFirmy: string
  nip: string // same cyfry
  bdo: string
  opis: string
}

export type BledyZgloszenia = Partial<Record<keyof Zgloszenie, string>>

// Dzisiejsza data w Polsce jako RRRR-MM-DD (niezależnie od strefy czasowej serwera).
export const dzisiaj = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Warsaw' })

const tekst = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
// Puste pole opcjonalne jest w porządku; wypełnione musi być z listy.
const zListyLubPuste = (lista: readonly string[], v: string) => !v || lista.includes(v)

// NIP: 10 cyfr, ostatnia to suma kontrolna (wagi 6,5,7,2,3,4,5,6,7 modulo 11).
export function nipPoprawny(nip: string) {
  if (!/^\d{10}$/.test(nip)) return false
  const suma = [6, 5, 7, 2, 3, 4, 5, 6, 7].reduce((s, w, i) => s + w * Number(nip[i]), 0) % 11
  return suma !== 10 && suma === Number(nip[9])
}

export function walidujZgloszenie(wejscie: Partial<Record<keyof Zgloszenie, unknown>>, dzis = dzisiaj()) {
  const typKlienta = tekst(wejscie.typKlienta) || TYPY_KLIENTA[0]
  const firma = typKlienta === FIRMA
  const kod = tekst(wejscie.kodPocztowy).replace(/\s/g, '')
  const dane: Zgloszenie = {
    imieNazwisko: tekst(wejscie.imieNazwisko),
    telefon: tekst(wejscie.telefon),
    miejscowosc: tekst(wejscie.miejscowosc),
    zgodaRodo: wejscie.zgodaRodo === true,
    rodzaj: tekst(wejscie.rodzaj),
    objetosc: tekst(wejscie.objetosc),
    kodPocztowy: /^\d{5}$/.test(kod) ? `${kod.slice(0, 2)}-${kod.slice(2)}` : kod,
    adres: tekst(wejscie.adres),
    miejsce: tekst(wejscie.miejsce),
    termin: tekst(wejscie.termin),
    pora: tekst(wejscie.pora) || PORY[0],
    czasWynajmu: tekst(wejscie.czasWynajmu),
    email: tekst(wejscie.email),
    typKlienta,
    // Dane firmy tylko dla firm – nie przechowujemy niepotrzebnych danych (RODO).
    nazwaFirmy: firma ? tekst(wejscie.nazwaFirmy) : '',
    nip: firma ? tekst(wejscie.nip).replace(/^PL/i, '').replace(/[\s-]/g, '') : '',
    bdo: firma ? tekst(wejscie.bdo).replace(/\s/g, '') : '',
    opis: tekst(wejscie.opis),
  }
  const bledy: BledyZgloszenia = {}

  // Wymagane
  if (dane.imieNazwisko.length < 2) bledy.imieNazwisko = 'Podaj imię.'
  else if (dane.imieNazwisko.length > 100) bledy.imieNazwisko = 'Imię może mieć najwyżej 100 znaków.'

  if (!dane.telefon) bledy.telefon = 'Podaj numer telefonu.'
  else if (!/^\+?\d{9,15}$/.test(dane.telefon.replace(/[\s()-]/g, '')))
    bledy.telefon = 'Podaj poprawny numer telefonu, np. 600 123 456.'

  if (dane.miejscowosc.length < 2) bledy.miejscowosc = 'Podaj miejscowość.'
  else if (dane.miejscowosc.length > 100) bledy.miejscowosc = 'Nazwa miejscowości może mieć najwyżej 100 znaków.'

  if (!dane.zgodaRodo) bledy.zgodaRodo = 'Zgoda na przetwarzanie danych jest wymagana, abyśmy mogli obsłużyć zgłoszenie.'

  // Opcjonalne – błąd tylko przy złej wartości
  if (!zListyLubPuste(RODZAJE_GRUZU, dane.rodzaj)) bledy.rodzaj = 'Wybierz rodzaj gruzu z listy.'
  if (!zListyLubPuste(KONTENERY, dane.objetosc)) bledy.objetosc = 'Wybierz wielkość kontenera z listy.'
  if (dane.kodPocztowy && !/^\d{2}-\d{3}$/.test(dane.kodPocztowy)) bledy.kodPocztowy = 'Kod pocztowy wpisz w formacie 00-000.'
  if (dane.adres.length > 200) bledy.adres = 'Adres może mieć najwyżej 200 znaków.'
  if (!zListyLubPuste(MIEJSCA, dane.miejsce)) bledy.miejsce = 'Wybierz miejsce z listy.'
  if (dane.termin && !/^\d{4}-\d{2}-\d{2}$/.test(dane.termin)) bledy.termin = 'Wybierz datę z kalendarza.'
  else if (dane.termin && dane.termin < dzis) bledy.termin = 'Data podstawienia nie może być w przeszłości.'
  if (!zListyLubPuste(PORY, dane.pora)) bledy.pora = 'Wybierz porę z listy.'
  if (!zListyLubPuste(CZASY_WYNAJMU, dane.czasWynajmu)) bledy.czasWynajmu = 'Wybierz czas wynajmu z listy.'
  if (dane.email && (dane.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(dane.email)))
    bledy.email = 'Podaj poprawny adres e-mail, np. jan@example.pl.'
  if (!zListyLubPuste(TYPY_KLIENTA, dane.typKlienta)) bledy.typKlienta = 'Wybierz: osoba prywatna czy firma.'
  if (dane.nazwaFirmy.length > 200) bledy.nazwaFirmy = 'Nazwa firmy może mieć najwyżej 200 znaków.'
  if (dane.nip && !nipPoprawny(dane.nip)) bledy.nip = 'Ten NIP jest nieprawidłowy – sprawdź cyfry.'
  if (dane.bdo && !/^\d{1,9}$/.test(dane.bdo)) bledy.bdo = 'Numer BDO to do 9 cyfr.'
  if (dane.opis.length > 2000) bledy.opis = 'Uwagi mogą mieć najwyżej 2000 znaków.'

  return { dane, bledy, ok: Object.keys(bledy).length === 0 }
}
