import { defineStore } from 'pinia'

export type ThemePreference = 'light' | 'dark' | 'system'
export type ThemeMode = 'light' | 'dark'

export const useThemeStore = defineStore('ui-theme', {
  state: () => ({
    preference: 'system' as ThemePreference,
    resolved: 'light' as ThemeMode,
  }),
  actions: {
    initialize() {
      try {
        const stored = localStorage.getItem('ui:theme')
        this.preference = stored === 'light' || stored === 'dark' ? stored : 'system'
      } catch {
        this.preference = 'system'
      }
      this.apply()
    },
    setPreference(preference: ThemePreference) {
      this.preference = preference
      try {
        localStorage.setItem('ui:theme', preference)
      } catch {
        this.preference = 'system'
      }
      this.apply()
    },
    apply() {
      if (typeof window === 'undefined') return
      this.resolved =
        this.preference === 'system'
          ? window.matchMedia('(prefers-color-scheme: dark)').matches
            ? 'dark'
            : 'light'
          : this.preference
      document.documentElement.dataset.theme = this.resolved
    },
  },
})
