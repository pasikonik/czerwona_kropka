<script setup lang="ts">
import type { NuxtError } from '#app'

// Strona błędu zastępuje app.vue (bez nagłówka i stopki), więc kontakt i powrót są tutaj.
const props = defineProps<{ error: NuxtError }>()
const { firma } = useAppConfig()
const nieZnaleziono = props.error.status === 404

useHead({ title: `${nieZnaleziono ? 'Nie znaleziono strony' : 'Błąd strony'} – ${firma.nazwa}` })
</script>

<template>
  <main class="sekcja kontener">
    <h1>{{ nieZnaleziono ? 'Nie ma takiej strony' : 'Coś poszło nie tak' }}</h1>
    <p>{{ nieZnaleziono ? 'Adres mógł się zmienić albo zawiera literówkę.' : 'Spróbuj ponownie za chwilę.' }}</p>
    <p class="akcje">
      <a href="/" class="przycisk">Przejdź do strony głównej</a>
      <span>lub zadzwoń: <a :href="firma.telefonLink">{{ firma.telefon }}</a></span>
    </p>
  </main>
</template>

<style scoped>
.akcje { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px; margin-top: 24px; }
</style>
