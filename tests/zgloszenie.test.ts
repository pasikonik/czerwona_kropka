import { test } from 'node:test'
import assert from 'node:assert/strict'
import { walidujZgloszenie, nipPoprawny, szacunekCeny, m3Kontenera, RODZAJE_GRUZU } from '../shared/zgloszenie.ts'

const DZIS = '2026-12-03'
const poprawne = {
  kodPocztowy: '70-001',
  miejscowosc: 'Szczecin',
  adres: 'ul. Polna 1',
  miejsce: 'Na posesji (teren prywatny)',
  termin: '2026-12-10',
  pora: 'Dowolna pora',
  rodzaj: 'Gruz czysty (beton, cegła, ceramika, kamień)',
  objetosc: 'Kontener 5 m³',
  czasWynajmu: '2–3 dni',
  typKlienta: 'Osoba prywatna',
  imieNazwisko: 'Jan Kowalski',
  telefon: '+48 600-123-456',
  email: 'jan@example.pl',
  opis: '',
  zgodaZakazy: true,
  zgodaRodo: true,
}
const firma = { ...poprawne, typKlienta: 'Firma', nazwaFirmy: 'Budex sp. z o.o.', nip: 'PL 123-456-32-18', bdo: '000123456' }

test('poprawne zgłoszenie osoby prywatnej przechodzi walidację', () => {
  const w = walidujZgloszenie(poprawne, DZIS)
  assert.equal(w.ok, true)
  assert.deepEqual(w.bledy, {})
})

test('puste zgłoszenie ma błąd przy każdym wymaganym polu, ale nie przy uwagach', () => {
  const w = walidujZgloszenie({}, DZIS)
  assert.deepEqual(Object.keys(w.bledy).sort(), [
    'adres', 'czasWynajmu', 'email', 'imieNazwisko', 'kodPocztowy', 'miejsce', 'miejscowosc', 'objetosc', 'pora',
    'rodzaj', 'telefon', 'termin', 'typKlienta', 'zgodaRodo', 'zgodaZakazy',
  ])
})

test('odrzuca złe dane i wartości spoza listy', () => {
  const w = walidujZgloszenie({
    ...poprawne,
    kodPocztowy: '9-001',
    telefon: '123',
    email: 'jan@',
    termin: '2026-12-02', // wczoraj
    rodzaj: 'Azbest',
    objetosc: 'Kontener 40 m³',
    opis: 'x'.repeat(2001),
    zgodaRodo: 'true', // tylko prawdziwe true z checkboxa
  }, DZIS)
  assert.deepEqual(Object.keys(w.bledy).sort(), ['email', 'kodPocztowy', 'objetosc', 'opis', 'rodzaj', 'telefon', 'termin', 'zgodaRodo'])
})

test('normalizuje kod pocztowy, przycina spacje i akceptuje dzisiejszą datę', () => {
  const w = walidujZgloszenie({ ...poprawne, kodPocztowy: '70001', imieNazwisko: '  Jan Kowalski  ', termin: DZIS }, DZIS)
  assert.equal(w.ok, true)
  assert.equal(w.dane.kodPocztowy, '70-001')
  assert.equal(w.dane.imieNazwisko, 'Jan Kowalski')
})

test('firma: wymaga nazwy i poprawnego NIP, normalizuje NIP', () => {
  const ok = walidujZgloszenie(firma, DZIS)
  assert.equal(ok.ok, true)
  assert.equal(ok.dane.nip, '1234563218')

  const zle = walidujZgloszenie({ ...firma, nazwaFirmy: '', nip: '1234563219', bdo: '12AB' }, DZIS)
  assert.deepEqual(Object.keys(zle.bledy).sort(), ['bdo', 'nazwaFirmy', 'nip'])
})

test('osoba prywatna: dane firmy są pomijane, nawet jeśli zostały w formularzu', () => {
  const w = walidujZgloszenie({ ...firma, typKlienta: 'Osoba prywatna', nip: 'zły' }, DZIS)
  assert.equal(w.ok, true)
  assert.equal(w.dane.nazwaFirmy, '')
  assert.equal(w.dane.nip, '')
  assert.equal(w.dane.bdo, '')
})

test('suma kontrolna NIP', () => {
  assert.equal(nipPoprawny('1234563218'), true)
  assert.equal(nipPoprawny('1234567890'), false)
  assert.equal(nipPoprawny('123456321'), false)
})

test('szacunek ceny: 200 zł/m³ dla gruzu czystego, cena podstawowa „od” dla reszty', () => {
  const nbsp = (t: string) => t.replace(/\u00a0/g, ' ')
  const czysty = szacunekCeny(RODZAJE_GRUZU[0], 'Kontener 5 m³')
  assert.equal(czysty?.kwota, 1000)
  assert.equal(czysty?.podstawowa, false)
  assert.equal(nbsp(czysty!.tekst), 'ok. 1000 zł')

  const zmieszany = szacunekCeny(RODZAJE_GRUZU[1], 'Kontener 10 m³')
  assert.equal(zmieszany?.podstawowa, true)
  assert.equal(nbsp(zmieszany!.tekst), 'od 2000 zł')

  assert.equal(szacunekCeny(RODZAJE_GRUZU[0], 'Big-Bag (ok. 1 m³)')?.kwota, 200)
  assert.equal(szacunekCeny(RODZAJE_GRUZU[0], 'Nie wiem – proszę o doradzenie'), null)
  assert.equal(szacunekCeny('', 'Kontener 5 m³'), null)
  assert.equal(m3Kontenera('Kontener 6,5 m³'), 6.5)
})
