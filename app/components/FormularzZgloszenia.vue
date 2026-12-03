<script setup lang="ts">
import {
  walidujZgloszenie, dzisiaj, RODZAJE_GRUZU, KONTENERY, CZASY_WYNAJMU, MIEJSCA, PAS_DROGOWY, PORY, TYPY_KLIENTA, FIRMA,
  CENA_ZA_M3, szacunekCeny,
} from '#shared/zgloszenie'
import type { BledyZgloszenia, Zgloszenie } from '#shared/zgloszenie'

const { firma } = useAppConfig()

const pusty = (): Zgloszenie => ({
  kodPocztowy: '', miejscowosc: '', adres: '', miejsce: '', termin: '', pora: PORY[0],
  rodzaj: '', objetosc: '', czasWynajmu: '',
  typKlienta: TYPY_KLIENTA[0], nazwaFirmy: '', nip: '', bdo: '',
  imieNazwisko: '', telefon: '', email: '', opis: '',
  zgodaZakazy: false, zgodaRodo: false,
})
const form = reactive(pusty())
const jestFirma = computed(() => form.typKlienta === FIRMA)
const szacunek = computed(() => szacunekCeny(form.rodzaj, form.objetosc))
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
const pole = (nazwa: keyof Zgloszenie, maPodpowiedz = false) => ({
  id: nazwa,
  name: nazwa,
  'aria-invalid': blad(nazwa) ? 'true' : undefined,
  'aria-describedby': [maPodpowiedz && `${nazwa}-podpowiedz`, blad(nazwa) && `${nazwa}-blad`].filter(Boolean).join(' ') || undefined,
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
    <p>Skontaktujemy się z Tobą telefonicznie lub e-mailem, aby potwierdzić termin podstawienia i cenę.</p>
    <button type="button" class="link" @click="stan = 'formularz'">Wyślij kolejne zgłoszenie</button>
  </div>

  <form v-else ref="formEl" novalidate class="formularz" @submit.prevent="wyslij">
    <p v-if="komunikat" class="alert" role="alert">{{ komunikat }}</p>

    <fieldset>
      <legend>Gdzie i kiedy podstawić kontener?</legend>
      <div class="siatka siatka--kod">
        <div class="pole">
          <label for="kodPocztowy">Kod pocztowy <span aria-hidden="true">*</span></label>
          <input v-model="form.kodPocztowy" v-bind="pole('kodPocztowy')" type="text" inputmode="numeric" autocomplete="postal-code" required maxlength="6" placeholder="00-000" enterkeyhint="next">
          <p v-if="blad('kodPocztowy')" id="kodPocztowy-blad" class="blad">{{ blad('kodPocztowy') }}</p>
        </div>
        <div class="pole">
          <label for="miejscowosc">Miejscowość <span aria-hidden="true">*</span></label>
          <input v-model="form.miejscowosc" v-bind="pole('miejscowosc')" type="text" autocomplete="address-level2" required maxlength="100" enterkeyhint="next">
          <p v-if="blad('miejscowosc')" id="miejscowosc-blad" class="blad">{{ blad('miejscowosc') }}</p>
        </div>
      </div>
      <div class="pole">
        <label for="adres">Ulica i numer <span aria-hidden="true">*</span></label>
        <input v-model="form.adres" v-bind="pole('adres')" type="text" autocomplete="address-line1" required maxlength="200" placeholder="np. ul. Polna 12 albo Wola 34" enterkeyhint="next">
        <p v-if="blad('adres')" id="adres-blad" class="blad">{{ blad('adres') }}</p>
      </div>
      <fieldset class="przelacznik przelacznik--pion">
        <legend>Gdzie ma stanąć kontener? <span aria-hidden="true">*</span></legend>
        <label v-for="(m, i) in MIEJSCA" :key="m" :for="`miejsce-${i}`">
          <input
            :id="`miejsce-${i}`" v-model="form.miejsce" type="radio" name="miejsce" :value="m"
            :aria-invalid="blad('miejsce') ? 'true' : undefined" :aria-describedby="blad('miejsce') ? 'miejsce-blad' : undefined"
            @change="dotkniete.add('miejsce')"
          >
          {{ m }}
        </label>
        <p v-if="blad('miejsce')" id="miejsce-blad" class="blad">{{ blad('miejsce') }}</p>
        <p aria-live="polite" class="podpowiedz">
          <template v-if="form.miejsce === PAS_DROGOWY">
            Postawienie kontenera na drodze publicznej wymaga zezwolenia zarządcy drogi na zajęcie pasa drogowego –
            ustalimy szczegóły przy potwierdzeniu zlecenia.
          </template>
        </p>
      </fieldset>
      <div class="siatka">
        <div class="pole">
          <label for="termin">Data podstawienia kontenera <span aria-hidden="true">*</span></label>
          <input v-model="form.termin" v-bind="pole('termin')" type="date" :min="dzisiaj()" required>
          <p v-if="blad('termin')" id="termin-blad" class="blad">{{ blad('termin') }}</p>
        </div>
        <div class="pole">
          <label for="pora">Preferowana pora</label>
          <select v-model="form.pora" v-bind="pole('pora')">
            <option v-for="p in PORY" :key="p">{{ p }}</option>
          </select>
          <p v-if="blad('pora')" id="pora-blad" class="blad">{{ blad('pora') }}</p>
        </div>
      </div>
    </fieldset>

    <fieldset>
      <legend>Co wywozimy i na jak długo?</legend>
      <div class="pole">
        <label for="rodzaj">Rodzaj gruzu <span aria-hidden="true">*</span></label>
        <p id="rodzaj-podpowiedz" class="podpowiedz">
          Gruz czysty to sam beton, cegła, ceramika lub kamień – bez tynku, drewna, folii i innych domieszek. Od rodzaju zależy cena.
        </p>
        <select v-model="form.rodzaj" v-bind="pole('rodzaj', true)" required>
          <option value="" disabled>Wybierz…</option>
          <option v-for="r in RODZAJE_GRUZU" :key="r">{{ r }}</option>
        </select>
        <p v-if="blad('rodzaj')" id="rodzaj-blad" class="blad">{{ blad('rodzaj') }}</p>
      </div>
      <div class="pole">
        <label for="objetosc">Wielkość kontenera <span aria-hidden="true">*</span></label>
        <p id="objetosc-podpowiedz" class="podpowiedz">
          Orientacyjnie 1 m³ gruzu to ok. 1,5 tony – mniej więcej 1 big-bag albo 50–60 worków po 25 kg.
        </p>
        <select v-model="form.objetosc" v-bind="pole('objetosc', true)" required>
          <option value="" disabled>Wybierz…</option>
          <option v-for="o in KONTENERY" :key="o">{{ o }}</option>
        </select>
        <p v-if="blad('objetosc')" id="objetosc-blad" class="blad">{{ blad('objetosc') }}</p>
      </div>
      <div class="pole">
        <label for="czasWynajmu">Planowany czas wynajmu <span aria-hidden="true">*</span></label>
        <select v-model="form.czasWynajmu" v-bind="pole('czasWynajmu')" required>
          <option value="" disabled>Wybierz…</option>
          <option v-for="c in CZASY_WYNAJMU" :key="c">{{ c }}</option>
        </select>
        <p v-if="blad('czasWynajmu')" id="czasWynajmu-blad" class="blad">{{ blad('czasWynajmu') }}</p>
      </div>

      <div class="cena" aria-live="polite">
        <template v-if="szacunek">
          <p class="cena__kwota">Szacunkowa cena: <strong>{{ szacunek.tekst }}</strong></p>
          <p class="podpowiedz">
            <template v-if="szacunek.podstawowa">
              To cena podstawowa ({{ CENA_ZA_M3 }} zł za m³). Gruz zmieszany i inne odpady mogą kosztować więcej –
              dokładną cenę potwierdzimy przy kontakcie.
            </template>
            <template v-else>
              {{ CENA_ZA_M3 }} zł za m³ gruzu czystego. Cena orientacyjna – ostateczną potwierdzimy przy kontakcie.
            </template>
          </p>
        </template>
        <p v-else-if="form.objetosc" class="podpowiedz">
          Dobierzemy kontener i podamy cenę – orientacyjnie {{ CENA_ZA_M3 }} zł za m³ gruzu czystego.
        </p>
        <p v-else class="podpowiedz">
          Wybierz rodzaj gruzu i wielkość kontenera, a zobaczysz szacunkową cenę ({{ CENA_ZA_M3 }} zł za m³ gruzu czystego).
        </p>
      </div>
    </fieldset>

    <fieldset>
      <legend>Twoje dane</legend>
      <fieldset class="przelacznik">
        <legend>Zamawiam jako</legend>
        <label v-for="(t, i) in TYPY_KLIENTA" :key="t" :for="`typKlienta-${i}`">
          <input :id="`typKlienta-${i}`" v-model="form.typKlienta" type="radio" name="typKlienta" :value="t">
          {{ t }}
        </label>
      </fieldset>

      <template v-if="jestFirma">
        <div class="pole">
          <label for="nazwaFirmy">Nazwa firmy <span aria-hidden="true">*</span></label>
          <input v-model="form.nazwaFirmy" v-bind="pole('nazwaFirmy')" type="text" autocomplete="organization" required maxlength="200" enterkeyhint="next">
          <p v-if="blad('nazwaFirmy')" id="nazwaFirmy-blad" class="blad">{{ blad('nazwaFirmy') }}</p>
        </div>
        <div class="siatka">
          <div class="pole">
            <label for="nip">NIP (do faktury) <span aria-hidden="true">*</span></label>
            <input v-model="form.nip" v-bind="pole('nip')" type="text" inputmode="numeric" required maxlength="16" placeholder="np. 123-456-32-18" enterkeyhint="next">
            <p v-if="blad('nip')" id="nip-blad" class="blad">{{ blad('nip') }}</p>
          </div>
          <div class="pole">
            <label for="bdo">Numer BDO (opcjonalnie)</label>
            <input v-model="form.bdo" v-bind="pole('bdo', true)" type="text" inputmode="numeric" maxlength="12" enterkeyhint="next">
            <p id="bdo-podpowiedz" class="podpowiedz">Jeśli odpady pochodzą z działalności firmy – do karty przekazania odpadów.</p>
            <p v-if="blad('bdo')" id="bdo-blad" class="blad">{{ blad('bdo') }}</p>
          </div>
        </div>
      </template>

      <div class="pole">
        <label for="imieNazwisko">{{ jestFirma ? 'Osoba kontaktowa (imię i nazwisko)' : 'Imię i nazwisko' }} <span aria-hidden="true">*</span></label>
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

    <div class="pole">
      <label for="opis">Dojazd i uwagi</label>
      <p id="opis-podpowiedz" class="podpowiedz">
        Napisz, jeśli coś może utrudnić podstawienie lub odbiór kontenera: wąska brama, nisko wiszące kable,
        ograniczenie tonażu, mało miejsca na manewry, miękki grunt.
      </p>
      <textarea v-model="form.opis" v-bind="pole('opis', true)" rows="4" maxlength="2000" placeholder="np. brama 2,5 m, gruz w workach za garażem"></textarea>
      <p v-if="blad('opis')" id="opis-blad" class="blad">{{ blad('opis') }}</p>
    </div>

    <!-- Pułapka na boty: ukryta przed ludźmi i czytnikami ekranu -->
    <div class="hp" aria-hidden="true">
      <label for="strona_www">Nie wypełniaj tego pola</label>
      <input id="strona_www" v-model="strona_www" name="strona_www" type="text" tabindex="-1" autocomplete="off">
    </div>

    <div class="pole">
      <div class="zgoda">
        <input v-model="form.zgodaZakazy" v-bind="pole('zgodaZakazy')" type="checkbox" required @change="dotkniete.add('zgodaZakazy')">
        <label for="zgodaZakazy">
          Potwierdzam, że do kontenera nie trafi azbest (np. eternit), odpady niebezpieczne (farby, rozpuszczalniki,
          chemikalia), opony ani zużyty sprzęt elektryczny, a kontener nie zostanie załadowany ponad burty.
          <span aria-hidden="true">*</span>
        </label>
      </div>
      <p v-if="blad('zgodaZakazy')" id="zgodaZakazy-blad" class="blad">{{ blad('zgodaZakazy') }}</p>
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
          Dane podane w formularzu przetwarzamy w celu obsługi zgłoszenia, przygotowania wyceny, kontaktu,
          realizacji zlecenia i wystawienia faktury – na podstawie Twojej zgody, działań podejmowanych na Twoje
          żądanie przed zawarciem umowy oraz obowiązków wynikających z przepisów prawa (art. 6 ust. 1 lit. a, b i c RODO).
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

.pole { display: grid; gap: 6px; margin-bottom: 16px; align-content: start; }
.siatka { display: grid; gap: 0 16px; }
.siatka--kod { grid-template-columns: 9em 1fr; }
@media (min-width: 600px) {
  .siatka { grid-template-columns: 1fr 1fr; }
  .siatka--kod { grid-template-columns: 10em 1fr; }
}

label { font-weight: 600; }
.podpowiedz { margin: 0; font-size: .9rem; color: var(--tekst-jasny); }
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

/* Przełącznik osoba prywatna / firma – dwa duże pola do kliknięcia */
.przelacznik { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 16px; }
.przelacznik legend { font-size: 1rem; font-weight: 600; grid-column: 1 / -1; margin-bottom: 6px; }
.przelacznik label {
  display: flex; align-items: center; gap: 10px; min-height: 48px; padding: 8px 12px;
  border: 1px solid var(--ramka); border-radius: var(--promien); background: #fff; cursor: pointer;
}
.przelacznik label:has(input:checked) { border-color: var(--akcent); box-shadow: 0 0 0 1px var(--akcent); }
.przelacznik input { width: 20px; height: 20px; margin: 0; flex: none; accent-color: var(--akcent); }
.przelacznik--pion { grid-template-columns: 1fr; }
.przelacznik .blad, .przelacznik .podpowiedz { grid-column: 1 / -1; }
.przelacznik .podpowiedz:empty { display: none; }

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

.cena { background: var(--tlo); border-left: 4px solid var(--akcent); border-radius: var(--promien); padding: 12px 16px; display: grid; gap: 4px; }
.cena p { margin: 0; }
.cena__kwota { font-size: 1.1rem; }
.cena__kwota strong { font-size: 1.35rem; color: var(--akcent-ciemny); white-space: nowrap; }

.sukces { background: var(--sukces-tlo); border: 1px solid var(--sukces); border-radius: var(--promien); padding: 20px; }
.sukces h3 { color: var(--sukces); }
.link { background: none; border: 0; padding: 8px 0; font: inherit; color: var(--akcent-ciemny); text-decoration: underline; cursor: pointer; }
</style>
