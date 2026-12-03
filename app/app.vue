<script setup lang="ts">
const { firma } = useAppConfig()
const telHref = `tel:${firma.telefon.replace(/[^\d+]/g, '')}`

useHead({ titleTemplate: (t) => (t ? `${t} – ${firma.nazwa}` : firma.nazwa) })
</script>

<template>
  <NuxtRouteAnnouncer />
  <header class="naglowek">
    <div class="kontener naglowek__wnetrze">
      <NuxtLink to="/" class="logo">{{ firma.nazwa }}</NuxtLink>
      <nav aria-label="Menu główne" class="menu">
        <NuxtLink to="/#formularz">Zgłoś wywóz</NuxtLink>
        <NuxtLink to="/kontakt">Kontakt</NuxtLink>
        <a :href="telHref" class="przycisk przycisk--maly">Zadzwoń</a>
      </nav>
    </div>
  </header>

  <main>
    <NuxtPage />
  </main>

  <footer class="stopka">
    <div class="kontener">
      <p><strong>{{ firma.nazwa }}</strong> · {{ firma.adres }}</p>
      <p>
        Tel. <a :href="telHref">{{ firma.telefon }}</a> ·
        E-mail: <a :href="`mailto:${firma.email}`">{{ firma.email }}</a>
      </p>
    </div>
  </footer>
</template>
