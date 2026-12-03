import { test } from 'node:test'
import assert from 'node:assert/strict'
import { walidujZgloszenie, nipPoprawny, szacunekCeny, m3Kontenera, RODZAJE_GRUZU } from '../shared/zgloszenie.ts'

const DZIS = '2026-12-03'
const minimum = { imieNazwisko: 'Jan', telefon: '600 123 456', miejscowosc: 'Szczecin', zgodaRodo: true }
const pelne = {
  ...minimum,
  rodzaj: 'Gruz czysty (beton, cegła, ceramika, kamień)',
  objetosc: 'Kontener 5 m³',
  kodPocztowy: '70-001',
  adres: 'ul. Polna 1',
  miejsce: 'Na posesji (teren prywatny)',
  termin: '2026-12-10',
  pora: 'Przed południem',
  czasWynajmu: '2–3 dni',
  email: 'jan@example.pl',
  typKlienta: 'Osoba prywatna',
  opis: 'brama 2,5 m',
}
const firma = { ...pelne, typKlienta: 'Firma', nazwaFirmy: 'Budex sp. z o.o.', nip: 'PL 123-456-32-18', bdo: '000123456' }

test('wystarczą imię, telefon, miejscowość i zgoda RODO', () => {
  const w = walidujZgloszenie(minimum, DZIS)
  assert.deepEqual(w.bledy, {})
  assert.equal(w.dane.pora, 'Dowolna pora') // domyślne wartości
  assert.equal(w.dane.typKlienta, 'Osoba prywatna')
})

test('puste zgłoszenie: błędy tylko przy czterech wymaganych polach', () => {
  const w = walidujZgloszenie({}, DZIS)
  assert.deepEqual(Object.keys(w.bledy).sort(), ['imieNazwisko', 'miejscowosc', 'telefon', 'zgodaRodo'])
})

test('pełne zgłoszenie przechodzi walidację', () => {
  assert.deepEqual(walidujZgloszenie(pelne, DZIS).bledy, {})
})

test('opcjonalne pola: błąd tylko przy złej wartości', () => {
  const w = walidujZgloszenie({
    ...minimum,
    kodPocztowy: '7-001',
    email: 'jan@',
    termin: '2026-12-02', // wczoraj
    rodzaj: 'Azbest',
    objetosc: 'Kontener 40 m³',
    opis: 'x'.repeat(2001),
  }, DZIS)
  assert.deepEqual(Object.keys(w.bledy).sort(), ['email', 'kodPocztowy', 'objetosc', 'opis', 'rodzaj', 'termin'])
})

test('wymagane: zły telefon i zgoda tylko jako prawdziwe true', () => {
  const w = walidujZgloszenie({ ...minimum, telefon: '123', zgodaRodo: 'true' }, DZIS)
  assert.deepEqual(Object.keys(w.bledy).sort(), ['telefon', 'zgodaRodo'])
})

test('normalizuje kod pocztowy, przycina spacje i akceptuje dzisiejszą datę', () => {
  const w = walidujZgloszenie({ ...pelne, kodPocztowy: '70001', imieNazwisko: '  Jan  ', termin: DZIS }, DZIS)
  assert.equal(w.ok, true)
  assert.equal(w.dane.kodPocztowy, '70-001')
  assert.equal(w.dane.imieNazwisko, 'Jan')
})

test('firma: dane opcjonalne, ale NIP musi być poprawny, jeśli podany', () => {
  const ok = walidujZgloszenie(firma, DZIS)
  assert.equal(ok.ok, true)
  assert.equal(ok.dane.nip, '1234563218')

  assert.equal(walidujZgloszenie({ ...minimum, typKlienta: 'Firma' }, DZIS).ok, true)

  const zle = walidujZgloszenie({ ...firma, nip: '1234563219', bdo: '12AB' }, DZIS)
  assert.deepEqual(Object.keys(zle.bledy).sort(), ['bdo', 'nip'])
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
  const nbsp = (t: string) => t.replace(/ /g, ' ')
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
