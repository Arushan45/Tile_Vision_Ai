// https://nuxt.com/docs/api/configuration/nuxt-config
// nuxt.config.ts
export default defineNuxtConfig({
  modules: [
    'vuetify-nuxt-module'
  ],
  app: {
    baseURL: process.env.NUXT_APP_BASE_URL || '/',
  },
  devServer: {
    port: 3002,
  },
  compatibilityDate: '2024-11-01',
})
