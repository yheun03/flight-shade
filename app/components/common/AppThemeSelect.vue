<script setup lang="ts">
import type { Language } from '~/types/flight'
import type { ThemePreference } from '~/store/ui/theme'
import { useThemeStore } from '~/store/ui/theme'
import { translate } from '~/i18n'

defineProps<{ language: Language }>()
const theme = useThemeStore()
const id = useId()
const hydrated = ref(false)
onMounted(() => {
  hydrated.value = true
})
function onChange(event: Event) {
  const select = event.target as HTMLSelectElement
  theme.setPreference(select.value as ThemePreference)
  select.value = theme.preference
}
</script>

<template>
  <div>
    <label :for="id" class="sr-only">{{ translate(language, 'theme') }}</label>
    <select
      :id="id"
      class="theme-select"
      :value="hydrated ? theme.preference : 'system'"
      :disabled="!hydrated"
      @change="onChange"
    >
      <option value="system">{{ translate(language, 'themeSystem') }}</option>
      <option value="light">{{ translate(language, 'themeLight') }}</option>
      <option value="dark">{{ translate(language, 'themeDark') }}</option>
    </select>
  </div>
</template>
