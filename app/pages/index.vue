<script setup lang="ts">
const { firma } = useAppConfig()

useSeoMeta({
  title: 'Wywóz gruzu – zgłoszenie online',
  description: `Zgłoś wywóz gruzu online. ${firma.obszarDzialania}. Podaj adres, termin, rodzaj i ilość gruzu – skontaktujemy się z potwierdzeniem.`,
})
</script>

<template>
  <section class="baner">
    <div class="kontener">
      <h1>Wywóz gruzu – zgłoś zlecenie online</h1>
      <p class="baner__lead">
        Podaj adres, termin oraz rodzaj i ilość gruzu. Skontaktujemy się, żeby potwierdzić termin i cenę.
      </p>
      <p class="baner__akcje">
        <a href="#formularz" class="przycisk">Wypełnij zgłoszenie</a>
        <span>lub zadzwoń: <a :href="`tel:${firma.telefon.replace(/[^\d+]/g, '')}`">{{ firma.telefon }}</a></span>
      </p>
    </div>
  </section>

  <section class="sekcja kontener" aria-labelledby="jak-to-dziala">
    <h2 id="jak-to-dziala">Jak to działa</h2>
    <ol class="kroki">
      <li><strong>Wypełniasz zgłoszenie</strong> – także z telefonu, prosto z budowy.</li>
      <li><strong>Kontaktujemy się</strong> – potwierdzamy termin i wycenę.</li>
      <li><strong>Odbieramy gruz</strong> – pod wskazanym adresem.</li>
    </ol>
    <p class="obszar">Obszar działania: {{ firma.obszarDzialania }}</p>
  </section>

  <section id="formularz" class="sekcja kontener formularz-sekcja" aria-labelledby="formularz-tytul">
    <div class="karta">
      <h2 id="formularz-tytul">Zgłoszenie wywozu gruzu</h2>
      <p class="tekst-jasny">Pola oznaczone <span aria-hidden="true">*</span><span class="sr-only">gwiazdką</span> są wymagane.</p>
      <FormularzZgloszenia />
    </div>
  </section>
</template>

<style scoped>
.baner { background: linear-gradient(135deg, #2a3342, #1d2430); color: #fff; padding: 48px 0; }
.baner__lead { font-size: 1.15rem; max-width: 40em; color: #e3e7ec; }
.baner__akcje { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px; margin: 24px 0 0; }
.baner__akcje span a { color: #fff; font-weight: 700; }

.kroki { display: grid; gap: 12px; padding: 0; margin: 0; list-style: none; counter-reset: krok; }
.kroki li { counter-increment: krok; background: var(--karta); border: 1px solid var(--ramka); border-radius: var(--promien); padding: 16px 16px 16px 60px; position: relative; }
.kroki li::before { content: counter(krok); position: absolute; left: 16px; top: 14px; width: 30px; height: 30px; border-radius: 50%; background: var(--akcent); color: #fff; font-weight: 700; display: grid; place-items: center; }
@media (min-width: 760px) { .kroki { grid-template-columns: repeat(3, 1fr); } }
.obszar { margin-top: 16px; color: var(--tekst-jasny); }

.formularz-sekcja { max-width: 760px; padding-top: 0; scroll-margin-top: 16px; }
.tekst-jasny { color: var(--tekst-jasny); margin-top: 0; }
</style>
