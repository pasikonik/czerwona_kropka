// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  css: ['~/assets/main.css'],
  // Wartości tylko po stronie serwera, ustawiane zmiennymi środowiskowymi (plik .env) – patrz .env.example
  runtimeConfig: {
    googleScriptUrl: '', // NUXT_GOOGLE_SCRIPT_URL
    googleScriptSekret: '', // NUXT_GOOGLE_SCRIPT_SEKRET
  },
  app: {
    head: {
      htmlAttrs: { lang: 'pl' },
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    },
  },
})
