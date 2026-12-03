// Pola formularza i walidacja – wspólne dla przeglądarki i serwera, żeby reguły były w jednym miejscu.

export const RODZAJE_GRUZU = [
  'Gruz betonowy',
  'Gruz ceglany',
  'Gruz mieszany (beton, cegła, ceramika)',
  'Ziemia / grunt',
  'Odpady remontowe mieszane',
  'Inny (opisz w uwagach)',
] as const

export const OBJETOSCI = [
  'do 1 m³ (kilka worków)',
  '1–3 m³',
  '3–5 m³',
  '5–7 m³',
  '7–10 m³',
  'powyżej 10 m³',
  'Nie wiem – proszę o wycenę',
] as const

export interface Zgloszenie {
  imieNazwisko: string
  telefon: string
  email: string
  adres: string
  termin: string // RRRR-MM-DD
  rodzaj: string
  objetosc: string
  opis: string
  zgodaRodo: boolean
}

export type BledyZgloszenia = Partial<Record<keyof Zgloszenie, string>>

// Dzisiejsza data w Polsce jako RRRR-MM-DD (niezależnie od strefy czasowej serwera).
export const dzisiaj = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Warsaw' })

const tekst = (v: unknown) => (typeof v === 'string' ? v.trim() : '')

export function walidujZgloszenie(wejscie: Partial<Record<keyof Zgloszenie, unknown>>, dzis = dzisiaj()) {
  const dane: Zgloszenie = {
    imieNazwisko: tekst(wejscie.imieNazwisko),
    telefon: tekst(wejscie.telefon),
    email: tekst(wejscie.email),
    adres: tekst(wejscie.adres),
    termin: tekst(wejscie.termin),
    rodzaj: tekst(wejscie.rodzaj),
    objetosc: tekst(wejscie.objetosc),
    opis: tekst(wejscie.opis),
    zgodaRodo: wejscie.zgodaRodo === true,
  }
  const bledy: BledyZgloszenia = {}

  if (dane.imieNazwisko.length < 3) bledy.imieNazwisko = 'Podaj imię i nazwisko.'
  else if (dane.imieNazwisko.length > 100) bledy.imieNazwisko = 'Imię i nazwisko może mieć najwyżej 100 znaków.'

  if (!dane.telefon) bledy.telefon = 'Podaj numer telefonu.'
  else if (!/^\+?\d{9,15}$/.test(dane.telefon.replace(/[\s()-]/g, '')))
    bledy.telefon = 'Podaj poprawny numer telefonu, np. 600 123 456.'

  if (!dane.email) bledy.email = 'Podaj adres e-mail.'
  else if (dane.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(dane.email))
    bledy.email = 'Podaj poprawny adres e-mail, np. jan@example.pl.'

  if (dane.adres.length < 5) bledy.adres = 'Podaj adres odbioru gruzu (ulica, numer, miejscowość).'
  else if (dane.adres.length > 200) bledy.adres = 'Adres może mieć najwyżej 200 znaków.'

  if (!/^\d{4}-\d{2}-\d{2}$/.test(dane.termin)) bledy.termin = 'Wybierz preferowany termin odbioru.'
  else if (dane.termin < dzis) bledy.termin = 'Termin odbioru nie może być w przeszłości.'

  if (!(RODZAJE_GRUZU as readonly string[]).includes(dane.rodzaj)) bledy.rodzaj = 'Wybierz rodzaj gruzu.'
  if (!(OBJETOSCI as readonly string[]).includes(dane.objetosc)) bledy.objetosc = 'Wybierz szacowaną objętość.'

  if (dane.opis.length > 2000) bledy.opis = 'Opis może mieć najwyżej 2000 znaków.'

  if (!dane.zgodaRodo) bledy.zgodaRodo = 'Zgoda na przetwarzanie danych jest wymagana, abyśmy mogli obsłużyć zgłoszenie.'

  return { dane, bledy, ok: Object.keys(bledy).length === 0 }
}
