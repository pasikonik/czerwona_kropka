<script setup lang="ts">
const { firma } = useAppConfig()

useSeoMeta({
  title: 'Kontenery na gruz – zamówienie online',
  description: `Kontenery na gruz i wywóz gruzu – ${firma.obszarDzialania}. Zamów online: podaj adres, datę podstawienia, rodzaj gruzu i wielkość kontenera – potwierdzimy termin i cenę.`,
})
</script>

<template>
  <section class="baner">
    <div class="kontener">
      <h1>Kontenery na gruz – {{ firma.obszarDzialania }}</h1>
      <p class="baner__lead">
        Zamów kontener online: podaj adres, datę podstawienia, rodzaj gruzu i wielkość kontenera.
        Skontaktujemy się, żeby potwierdzić termin i cenę.
      </p>
      <p class="baner__akcje">
        <a href="#formularz" class="przycisk">Zamów kontener</a>
        <span>lub zadzwoń: <a :href="firma.telefonLink">{{ firma.telefon }}</a></span>
      </p>
    </div>
  </section>

  <section class="sekcja kontener" aria-labelledby="jak-to-dziala">
    <h2 id="jak-to-dziala">Jak to działa</h2>
    <ol class="kroki">
      <li><strong>Wypełniasz zgłoszenie</strong> – także z telefonu, prosto z budowy.</li>
      <li><strong>Kontaktujemy się</strong> – potwierdzamy termin i wycenę.</li>
      <li><strong>Podstawiamy kontener</strong> – a po załadunku odbieramy go razem z gruzem.</li>
    </ol>
    <p class="obszar">Obszar działania: {{ firma.obszarDzialania }}</p>
  </section>

  <section id="formularz" class="sekcja kontener formularz-sekcja" aria-labelledby="formularz-tytul">
    <div class="karta">
      <h2 id="formularz-tytul">Zamówienie kontenera na gruz</h2>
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
