export default defineNuxtConfig({
  compatibilityDate: '2026-12-11',
  devtools: { enabled: false },
  modules: ['@pinia/nuxt', '@nuxt/eslint'],
  components: [{ path: '~/components', pathPrefix: false }],
  imports: { dirs: ['composables/core', 'composables/feature'] },
  css: ['~/assets/scss/main.scss'],
  typescript: { strict: true },
  runtimeConfig: { public: { siteUrl: '' } },
  app: {
    head: {
      htmlAttrs: { lang: 'ko' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1.0, viewport-fit=cover' },
      ],
    },
  },
  nitro: { prerender: { crawlLinks: false, routes: ['/', '/en', '/robots.txt', '/sitemap.xml'] } },
})
