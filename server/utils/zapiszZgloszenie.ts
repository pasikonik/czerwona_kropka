import { szacunekCeny } from '#shared/zgloszenie'
import type { Zgloszenie } from '#shared/zgloszenie'

// Zgłoszenie trafia do skryptu Google Apps Script (google-apps-script/Kod.gs),
// który dopisuje wiersz w arkuszu i wysyła powiadomienie e-mail.
export async function zapiszZgloszenie(z: Zgloszenie) {
  const { googleScriptUrl, googleScriptSekret } = useRuntimeConfig()
  // Liczona na serwerze z danych po walidacji – ta sama, którą klient widział w formularzu.
  const zgloszenie = { ...z, szacowanaCena: szacunekCeny(z.rodzaj, z.objetosc)?.tekst ?? '' }

  if (!googleScriptUrl) {
    // Lokalnie bez konfiguracji: tylko podgląd w konsoli. Na produkcji błąd – żeby zgłoszenia nie znikały po cichu.
    if (import.meta.dev) return console.log('[zgłoszenie – brak NUXT_GOOGLE_SCRIPT_URL, tylko konsola]', zgloszenie)
    throw new Error('Brak NUXT_GOOGLE_SCRIPT_URL')
  }

  // Google odpowiada przekierowaniem na script.googleusercontent.com – fetch podąża za nim automatycznie.
  const odp = await $fetch<unknown>(googleScriptUrl, {
    method: 'POST',
    body: { ...zgloszenie, sekret: googleScriptSekret },
    timeout: 20_000,
  })
  // Przy błędzie skryptu Google zwraca stronę HTML ze statusem 200, więc sprawdzamy treść, a nie status.
  if ((odp as { ok?: unknown })?.ok !== true) {
    throw new Error(`Arkusz Google nie przyjął zgłoszenia: ${JSON.stringify(odp).slice(0, 300)}`)
  }
}
