import { useThemeStore } from '~/store/ui/theme'

export default defineNuxtPlugin((nuxtApp) => {
  const theme = useThemeStore()
  const media = window.matchMedia('(prefers-color-scheme: dark)')
  const onSystemChange = () => {
    if (theme.preference === 'system') theme.apply()
  }
  const onStorage = (event: StorageEvent) => {
    if (event.key === 'ui:theme') theme.initialize()
  }

  nuxtApp.hook('app:mounted', () => {
    theme.initialize()
    media.addEventListener('change', onSystemChange)
    window.addEventListener('storage', onStorage)
  })
  if (import.meta.hot) {
    import.meta.hot.dispose(() => {
      media.removeEventListener('change', onSystemChange)
      window.removeEventListener('storage', onStorage)
    })
  }
})
