<script setup lang="ts">
const { firma } = useAppConfig()

useSeoMeta({
  title: 'Kontakt',
  description: `Kontakt – kontenery na gruz, ${firma.obszarDzialania}. Telefon, e-mail, adres, godziny pracy.`,
})
</script>

<template>
  <div class="sekcja kontener">
    <h1>Kontakt</h1>

    <div class="uklad">
      <dl class="karta dane">
        <dt>Telefon</dt>
        <dd><a :href="firma.telefonLink">{{ firma.telefon }}</a></dd>

        <dt>E-mail</dt>
        <dd><a :href="`mailto:${firma.email}`">{{ firma.email }}</a></dd>

        <dt>Adres</dt>
        <dd>{{ firma.adres }}</dd>

        <dt>Godziny pracy</dt>
        <dd>
          <ul>
            <li v-for="g in firma.godzinyPracy" :key="g">{{ g }}</li>
          </ul>
        </dd>

        <dt>Obszar działania</dt>
        <dd>{{ firma.obszarDzialania }}</dd>
      </dl>

      <aside class="karta cta">
        <h2>Zamów kontener na gruz</h2>
        <p>
          Najszybciej przyjmiemy zlecenie przez formularz – podaj adres, datę podstawienia, rodzaj gruzu
          i wielkość kontenera, a skontaktujemy się z potwierdzeniem terminu i ceny.
        </p>
        <NuxtLink to="/#formularz" class="przycisk">Przejdź do formularza</NuxtLink>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.uklad { display: grid; gap: 16px; }
@media (min-width: 760px) { .uklad { grid-template-columns: 3fr 2fr; align-items: start; } }

.dane { margin: 0; }
.dane dt { font-weight: 700; color: var(--tekst-jasny); font-size: .9rem; text-transform: uppercase; letter-spacing: .03em; }
.dane dd { margin: 2px 0 16px; font-size: 1.1rem; }
.dane dd:last-child { margin-bottom: 0; }
.dane ul { margin: 0; padding: 0; list-style: none; }

.cta { border-top: 4px solid var(--akcent); }
.cta .przycisk { width: 100%; }
</style>
