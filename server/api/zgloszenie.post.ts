import { walidujZgloszenie } from '#shared/zgloszenie'

export default defineEventHandler(async (event) => {
  const body = await readBody(event).catch(() => null)
  if (!body || typeof body !== 'object') {
    setResponseStatus(event, 400)
    return { ok: false, komunikat: 'Nieprawidłowe dane formularza.' }
  }

  // Antyspam: wypełnione ukryte pole albo brak czasu wypełniania (wysyłka bez JavaScriptu) = bot.
  // Odpowiadamy „sukcesem”, żeby bot nie próbował dalej, ale niczego nie zapisujemy.
  const czasMs = Number(body.czas_ms)
  if (body.strona_www || !Number.isFinite(czasMs)) return { ok: true }
  // Za szybko może wysłać też człowiek z autouzupełnianiem – prosimy o ponowienie zamiast udawać sukces.
  if (czasMs < 3000) {
    setResponseStatus(event, 429)
    return { ok: false, komunikat: 'Formularz został wysłany zbyt szybko. Kliknij „Wyślij zgłoszenie” jeszcze raz.' }
  }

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
