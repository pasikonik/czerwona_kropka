<script setup lang="ts">
import { walidujZgloszenie, dzisiaj, RODZAJE_GRUZU, OBJETOSCI } from '#shared/zgloszenie'
import type { BledyZgloszenia, Zgloszenie } from '#shared/zgloszenie'

const { firma } = useAppConfig()

const pusty = (): Zgloszenie => ({
  imieNazwisko: '', telefon: '', email: '', adres: '', termin: '',
  rodzaj: '', objetosc: '', opis: '', zgodaRodo: false,
})
const form = reactive(pusty())
const strona_www = ref('') // pułapka na boty – niewidoczne dla ludzi
let start = 0
onMounted(() => { start = Date.now() })

const dotkniete = reactive(new Set<keyof Zgloszenie>())
const probaWyslania = ref(false)
const bledySerwera = ref<BledyZgloszenia>({})
const bledy = computed(() => walidujZgloszenie(form).bledy)
const stan = ref<'formularz' | 'wysylanie' | 'sukces'>('formularz')
const komunikat = ref('')
const formEl = ref<HTMLFormElement>()

const blad = (pole: keyof Zgloszenie) =>
  probaWyslania.value || dotkniete.has(pole) ? bledy.value[pole] ?? bledySerwera.value[pole] : undefined

// Wspólne atrybuty pola: id, dostępność (aria) i walidacja po opuszczeniu pola.
const pole = (nazwa: keyof Zgloszenie) => ({
  id: nazwa,
  name: nazwa,
  'aria-invalid': blad(nazwa) ? 'true' : undefined,
  'aria-describedby': blad(nazwa) ? `${nazwa}-blad` : undefined,
  onBlur: () => dotkniete.add(nazwa),
})

async function wyslij() {
  probaWyslania.value = true
  bledySerwera.value = {}
  komunikat.value = ''
  if (Object.keys(bledy.value).length) {
    komunikat.value = 'Popraw zaznaczone pola formularza.'
    await nextTick()
    formEl.value?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
    return
  }

  stan.value = 'wysylanie'
  try {
    await $fetch('/api/zgloszenie', {
      method: 'POST',
      body: { ...form, strona_www: strona_www.value, czas_ms: Date.now() - start },
    })
    stan.value = 'sukces'
    Object.assign(form, pusty())
    probaWyslania.value = false
    dotkniete.clear()
  } catch (e: any) {
    stan.value = 'formularz'
    bledySerwera.value = e?.data?.bledy ?? {}
    komunikat.value = e?.data?.bledy
      ? 'Popraw zaznaczone pola formularza.'
      : `${e?.data?.komunikat ?? 'Nie udało się wysłać zgłoszenia. Sprawdź połączenie z internetem i spróbuj ponownie.'} Możesz też zadzwonić: ${firma.telefon}.`
  }
}
</script>

<template>
  <div v-if="stan === 'sukces'" class="sukces" role="status" tabindex="-1">
    <h3>Dziękujemy, zgłoszenie zostało wysłane!</h3>
    <p>Skontaktujemy się z Tobą telefonicznie lub e-mailem, aby potwierdzić termin i cenę wywozu.</p>
    <button type="button" class="link" @click="stan = 'formularz'">Wyślij kolejne zgłoszenie</button>
  </div>

  <form v-else ref="formEl" novalidate class="formularz" @submit.prevent="wyslij">
    <p v-if="komunikat" class="alert" role="alert">{{ komunikat }}</p>

    <fieldset>
      <legend>Dane kontaktowe</legend>
      <div class="pole">
        <label for="imieNazwisko">Imię i nazwisko <span aria-hidden="true">*</span></label>
        <input v-model="form.imieNazwisko" v-bind="pole('imieNazwisko')" type="text" autocomplete="name" required maxlength="100" enterkeyhint="next">
        <p v-if="blad('imieNazwisko')" id="imieNazwisko-blad" class="blad">{{ blad('imieNazwisko') }}</p>
      </div>
      <div class="siatka">
        <div class="pole">
          <label for="telefon">Telefon <span aria-hidden="true">*</span></label>
          <input v-model="form.telefon" v-bind="pole('telefon')" type="tel" inputmode="tel" autocomplete="tel" required maxlength="20" placeholder="np. 600 123 456" enterkeyhint="next">
          <p v-if="blad('telefon')" id="telefon-blad" class="blad">{{ blad('telefon') }}</p>
        </div>
        <div class="pole">
          <label for="email">E-mail <span aria-hidden="true">*</span></label>
          <input v-model="form.email" v-bind="pole('email')" type="email" inputmode="email" autocomplete="email" required maxlength="254" enterkeyhint="next">
          <p v-if="blad('email')" id="email-blad" class="blad">{{ blad('email') }}</p>
        </div>
      </div>
    </fieldset>

    <fieldset>
      <legend>Odbiór gruzu</legend>
      <div class="pole">
        <label for="adres">Adres odbioru <span aria-hidden="true">*</span></label>
        <input v-model="form.adres" v-bind="pole('adres')" type="text" autocomplete="street-address" required maxlength="200" placeholder="ulica, numer, miejscowość" enterkeyhint="next">
        <p v-if="blad('adres')" id="adres-blad" class="blad">{{ blad('adres') }}</p>
      </div>
      <div class="pole pole--waskie">
        <label for="termin">Preferowany termin odbioru <span aria-hidden="true">*</span></label>
        <input v-model="form.termin" v-bind="pole('termin')" type="date" :min="dzisiaj()" required>
        <p v-if="blad('termin')" id="termin-blad" class="blad">{{ blad('termin') }}</p>
      </div>
    </fieldset>

    <fieldset>
      <legend>Gruz</legend>
      <div class="siatka">
        <div class="pole">
          <label for="rodzaj">Rodzaj gruzu <span aria-hidden="true">*</span></label>
          <select v-model="form.rodzaj" v-bind="pole('rodzaj')" required>
            <option value="" disabled>Wybierz…</option>
            <option v-for="r in RODZAJE_GRUZU" :key="r">{{ r }}</option>
          </select>
          <p v-if="blad('rodzaj')" id="rodzaj-blad" class="blad">{{ blad('rodzaj') }}</p>
        </div>
        <div class="pole">
          <label for="objetosc">Szacowana objętość <span aria-hidden="true">*</span></label>
          <select v-model="form.objetosc" v-bind="pole('objetosc')" required>
            <option value="" disabled>Wybierz…</option>
            <option v-for="o in OBJETOSCI" :key="o">{{ o }}</option>
          </select>
          <p v-if="blad('objetosc')" id="objetosc-blad" class="blad">{{ blad('objetosc') }}</p>
        </div>
      </div>
      <div class="pole">
        <label for="opis">Opis zlecenia / uwagi</label>
        <textarea v-model="form.opis" v-bind="pole('opis')" rows="4" maxlength="2000" placeholder="np. dojazd, piętro, gruz w workach czy luzem, potrzebny kontener"></textarea>
        <p v-if="blad('opis')" id="opis-blad" class="blad">{{ blad('opis') }}</p>
      </div>
    </fieldset>

    <!-- Pułapka na boty: ukryta przed ludźmi i czytnikami ekranu -->
    <div class="hp" aria-hidden="true">
      <label for="strona_www">Nie wypełniaj tego pola</label>
      <input id="strona_www" v-model="strona_www" name="strona_www" type="text" tabindex="-1" autocomplete="off">
    </div>

    <div class="pole">
      <div class="zgoda">
        <input v-model="form.zgodaRodo" v-bind="pole('zgodaRodo')" type="checkbox" required @change="dotkniete.add('zgodaRodo')">
        <label for="zgodaRodo">
          Wyrażam zgodę na przetwarzanie moich danych osobowych podanych w formularzu w celu obsługi zgłoszenia
          i kontaktu w sprawie zlecenia wywozu gruzu. <span aria-hidden="true">*</span>
        </label>
      </div>
      <p v-if="blad('zgodaRodo')" id="zgodaRodo-blad" class="blad">{{ blad('zgodaRodo') }}</p>
      <details class="rodo">
        <summary>Informacja o przetwarzaniu danych osobowych (RODO)</summary>
        <p>Administratorem Twoich danych osobowych jest {{ firma.administratorDanych }}.</p>
        <p>
          Dane podane w formularzu przetwarzamy w celu obsługi zgłoszenia, przygotowania wyceny, kontaktu
          i realizacji zlecenia – na podstawie Twojej zgody oraz działań podejmowanych na Twoje żądanie przed
          zawarciem umowy (art. 6 ust. 1 lit. a i b RODO).
        </p>
        <p>
          Dane przechowujemy przez czas potrzebny do obsługi zgłoszenia i realizacji zlecenia, a następnie przez
          okres wymagany przepisami prawa. Odbiorcami danych są dostawcy usług IT, z których korzystamy:
          firma hostingowa strony oraz Google (Arkusze Google i poczta e-mail). Google może przetwarzać dane także
          poza Europejskim Obszarem Gospodarczym, z zastosowaniem zabezpieczeń wymaganych przez RODO
          (np. standardowych klauzul umownych).
        </p>
        <p>
          Masz prawo dostępu do swoich danych, ich sprostowania, usunięcia, ograniczenia przetwarzania,
          przenoszenia, wniesienia sprzeciwu oraz cofnięcia zgody w dowolnym momencie (bez wpływu na zgodność
          z prawem przetwarzania przed jej cofnięciem), a także prawo wniesienia skargi do Prezesa UODO.
          Podanie danych jest dobrowolne, ale niezbędne do obsługi zgłoszenia. W sprawach danych osobowych
          napisz na: {{ firma.email }}.
        </p>
      </details>
    </div>

    <button type="submit" class="przycisk wyslij" :disabled="stan === 'wysylanie'">
      {{ stan === 'wysylanie' ? 'Wysyłanie…' : 'Wyślij zgłoszenie' }}
    </button>
  </form>
</template>

<style scoped>
.formularz { display: grid; gap: 8px; }
fieldset { border: 0; padding: 0; margin: 0 0 8px; min-width: 0; }
legend { font-weight: 700; font-size: 1.1rem; margin-bottom: 8px; padding: 0; }

.pole { display: grid; gap: 6px; margin-bottom: 16px; }
.siatka { display: grid; gap: 0 16px; }
@media (min-width: 600px) {
  .siatka { grid-template-columns: 1fr 1fr; }
  .pole--waskie { max-width: 50%; }
}

label { font-weight: 600; }
input[type="text"], input[type="tel"], input[type="email"], input[type="date"], select, textarea {
  width: 100%;
  min-height: 48px;
  padding: 10px 12px;
  font: inherit;
  font-size: 16px; /* 16px zapobiega automatycznemu powiększaniu na iPhone */
  color: inherit;
  background: #fff;
  border: 1px solid var(--ramka);
  border-radius: var(--promien);
}
textarea { resize: vertical; }
[aria-invalid="true"] { border-color: var(--blad); box-shadow: 0 0 0 1px var(--blad); }

.blad { color: var(--blad); font-size: .95rem; margin: 0; }
.alert { background: var(--blad-tlo); color: var(--blad); border: 1px solid var(--blad); border-radius: var(--promien); padding: 12px 16px; margin: 0 0 8px; font-weight: 600; }

.zgoda { display: grid; grid-template-columns: auto 1fr; gap: 12px; align-items: start; }
.zgoda input { width: 24px; height: 24px; margin: 2px 0 0; accent-color: var(--akcent); }
.zgoda label { font-weight: 400; }
.rodo { font-size: .9rem; color: var(--tekst-jasny); }
.rodo summary { cursor: pointer; color: var(--akcent-ciemny); padding: 8px 0; }

.hp { position: absolute; left: -10000px; width: 1px; height: 1px; overflow: hidden; }

.wyslij { width: 100%; font-size: 1.1rem; }
@media (min-width: 600px) { .wyslij { width: auto; justify-self: start; } }

.sukces { background: var(--sukces-tlo); border: 1px solid var(--sukces); border-radius: var(--promien); padding: 20px; }
.sukces h3 { color: var(--sukces); }
.link { background: none; border: 0; padding: 8px 0; font: inherit; color: var(--akcent-ciemny); text-decoration: underline; cursor: pointer; }
</style>
