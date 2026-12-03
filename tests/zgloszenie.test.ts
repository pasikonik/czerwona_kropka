import { test } from 'node:test'
import assert from 'node:assert/strict'
import { walidujZgloszenie } from '../shared/zgloszenie.ts'

const poprawne = {
  imieNazwisko: 'Jan Kowalski',
  telefon: '+48 600-123-456',
  email: 'jan@example.pl',
  adres: 'ul. Polna 1, Łódź',
  termin: '2026-12-10',
  rodzaj: 'Gruz betonowy',
  objetosc: '1–3 m³',
  opis: '',
  zgodaRodo: true,
}

test('poprawne zgłoszenie przechodzi walidację', () => {
  const w = walidujZgloszenie(poprawne, '2026-12-03')
  assert.equal(w.ok, true)
  assert.deepEqual(w.bledy, {})
})

test('puste zgłoszenie ma błąd przy każdym wymaganym polu, ale nie przy opisie', () => {
  const w = walidujZgloszenie({}, '2026-12-03')
  assert.equal(w.ok, false)
  assert.deepEqual(Object.keys(w.bledy).sort(), [
    'adres', 'email', 'imieNazwisko', 'objetosc', 'rodzaj', 'telefon', 'termin', 'zgodaRodo',
  ])
})

test('odrzuca złe dane i wartości spoza listy', () => {
  const w = walidujZgloszenie({
    ...poprawne,
    telefon: '123',
    email: 'jan@',
    termin: '2026-12-02', // wczoraj
    rodzaj: 'Azbest',
    opis: 'x'.repeat(2001),
    zgodaRodo: 'true', // tylko prawdziwe true z checkboxa
  }, '2026-12-03')
  assert.deepEqual(Object.keys(w.bledy).sort(), ['email', 'opis', 'rodzaj', 'telefon', 'termin', 'zgodaRodo'])
})

test('przycina spacje i akceptuje dzisiejszą datę', () => {
  const w = walidujZgloszenie({ ...poprawne, imieNazwisko: '  Jan Kowalski  ', termin: '2026-12-03' }, '2026-12-03')
  assert.equal(w.ok, true)
  assert.equal(w.dane.imieNazwisko, 'Jan Kowalski')
})
