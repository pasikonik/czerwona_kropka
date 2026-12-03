import { walidujZgloszenie } from '#shared/zgloszenie'

export default defineEventHandler(async (event) => {
  const body = await readBody(event).catch(() => null)
  if (!body || typeof body !== 'object') {
    setResponseStatus(event, 400)
    return { ok: false, komunikat: 'Nieprawidłowe dane formularza.' }
  }

  // Antyspam: wypełnione ukryte pole albo wysyłka szybciej niż 3 s po otwarciu formularza = bot.
  // Odpowiadamy „sukcesem”, żeby bot nie próbował dalej, ale niczego nie zapisujemy.
  if (body.strona_www || !(Number(body.czas_ms) >= 3000)) return { ok: true }

  const { dane, bledy, ok } = walidujZgloszenie(body)
  if (!ok) {
    setResponseStatus(event, 400)
    return { ok: false, bledy }
  }

  try {
    await zapiszZgloszenie(dane)
  } catch (e) {
    console.error('Nie udało się zapisać zgłoszenia:', e)
    setResponseStatus(event, 500)
    return { ok: false, komunikat: 'Nie udało się wysłać zgłoszenia. Spróbuj ponownie za chwilę.' }
  }
  return { ok: true }
})
