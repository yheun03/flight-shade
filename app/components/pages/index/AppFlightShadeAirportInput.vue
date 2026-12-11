<script setup lang="ts">
import type { CSSProperties } from 'vue'
import type { Language, SearchAirport } from '~/types/flight'
import { MapPin, ChevronDown, Check } from '@lucide/vue'
import { translate } from '~/i18n/index.ts'

const props = withDefaults(
  defineProps<{
    modelValue?: string
    label: string
    id: string
    airports: SearchAirport[]
    language?: Language
    loading?: boolean
    invalid?: boolean
    errorId?: string
  }>(),
  { modelValue: '', language: 'ko', loading: false, invalid: false, errorId: '' },
)
const emit = defineEmits<{
  'update:modelValue': [value: string]
  select: [airport: SearchAirport]
  confirm: []
  search: []
  invalid: []
}>()
const t = (key: string, values?: Record<string, string | number>) =>
  translate(props.language, key, values)
const invalidDraft = ref(false)
const city = (airport: SearchAirport) =>
  props.language === 'en' ? airport.city || airport.name : airport.cityLabel
const name = (airport: SearchAirport) =>
  props.language === 'en' ? airport.name : airport.nameLabel
const open = ref(false)
const query = ref('')
const activeIndex = ref(-1)
const input = ref<HTMLInputElement | null>(null)
const options = ref<HTMLUListElement | null>(null)
const optionsStyle = ref<CSSProperties>({})
let pendingConfirm = false
const selected = computed(() =>
  props.airports.find((airport) => airport.code === props.modelValue.trim().toUpperCase()),
)
const matches = computed(() => {
  const term = query.value.trim().toLowerCase()
  const popular = ['ICN', 'GMP', 'PUS', 'CJU', 'KIX', 'NRT', 'HND', 'FUK', 'SIN', 'LAX']
  if (!term)
    return popular
      .map((code) => props.airports.find((airport) => airport.code === code))
      .filter((airport): airport is SearchAirport => Boolean(airport))
  return props.airports
    .filter((airport) => airport.search.includes(term))
    .sort((a, b) => Number(b.code.toLowerCase() === term) - Number(a.code.toLowerCase() === term))
    .slice(0, 8)
})

function choose(airport: SearchAirport, confirmed = false) {
  pendingConfirm = false
  invalidDraft.value = false
  emit('update:modelValue', airport.code)
  emit('select', airport)
  if (confirmed) emit('confirm')
  open.value = false
  // Keep focus in the combobox so Tab continues to the next field.
}
function focus() {
  pendingConfirm = false
  emit('search')
  invalidDraft.value = false
  open.value = true
  query.value = ''
  activeIndex.value = -1
}
function openControl() {
  if (!open.value) focus()
  input.value?.focus()
}
function positionOptions() {
  if (!open.value || !options.value || !input.value) return
  const control = input.value.closest('.airport-field__control')
  if (!control) return
  const bounds = control.getBoundingClientRect()
  const panelBounds = control.closest('.flight-panel__body')?.getBoundingClientRect()
  if (panelBounds && (bounds.bottom < panelBounds.top || bounds.top > panelBounds.bottom)) {
    open.value = false
    return
  }
  const viewport = window.visualViewport
  const viewportLeft = viewport?.offsetLeft || 0
  const viewportTop = viewport?.offsetTop || 0
  const viewportWidth = viewport?.width || document.documentElement.clientWidth
  const viewportBottom = viewportTop + (viewport?.height || window.innerHeight)
  const maxWidth = Math.max(0, viewportWidth - 16)
  const width = Math.min(
    Math.max(options.value.getBoundingClientRect().width, bounds.width),
    maxWidth,
  )
  const below = Math.max(0, viewportBottom - bounds.bottom - 14)
  const above = Math.max(0, bounds.top - viewportTop - 14)
  const openBelow = below >= Math.min(160, options.value.scrollHeight) || below >= above
  const maxHeight = Math.min(250, openBelow ? below : above)
  const height = Math.min(options.value.scrollHeight, maxHeight)
  optionsStyle.value = {
    left: `${Math.max(viewportLeft + 8, Math.min(bounds.left, viewportLeft + viewportWidth - width - 8))}px`,
    top: `${openBelow ? bounds.bottom + 6 : bounds.top - height - 6}px`,
    minWidth: `${Math.min(bounds.width, maxWidth)}px`,
    maxWidth: `${maxWidth}px`,
    maxHeight: `${maxHeight}px`,
  }
}
watch([open, matches, () => props.language], () => nextTick(positionOptions), { flush: 'post' })
onMounted(() => {
  window.addEventListener('resize', positionOptions)
  document.addEventListener('scroll', positionOptions, true)
  window.visualViewport?.addEventListener('resize', positionOptions)
  window.visualViewport?.addEventListener('scroll', positionOptions)
})
onUnmounted(() => {
  window.removeEventListener('resize', positionOptions)
  document.removeEventListener('scroll', positionOptions, true)
  window.visualViewport?.removeEventListener('resize', positionOptions)
  window.visualViewport?.removeEventListener('scroll', positionOptions)
})
function onInput(event: Event) {
  pendingConfirm = false
  open.value = true
  query.value = (event.target as HTMLInputElement).value
  emit('search')
  invalidDraft.value = false
  activeIndex.value = matches.value.length ? 0 : -1
}
function onKey(event: KeyboardEvent) {
  if (event.isComposing || event.keyCode === 229) {
    if (event.key === 'Enter') event.preventDefault()
    return
  }
  if (event.key === 'Escape') {
    pendingConfirm = false
    open.value = false
    event.stopPropagation()
  }
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    open.value = true
    if (!matches.value.length) return
    activeIndex.value =
      activeIndex.value < 0
        ? event.key === 'ArrowDown'
          ? 0
          : matches.value.length - 1
        : (activeIndex.value + (event.key === 'ArrowDown' ? 1 : -1) + matches.value.length) %
          matches.value.length
    nextTick(() =>
      document
        .getElementById(`${props.id}-option-${activeIndex.value}`)
        ?.scrollIntoView({ block: 'nearest' }),
    )
  }
  if (event.key === 'Enter') {
    event.preventDefault()
    if (!open.value) {
      emit('confirm')
      return
    }
    confirmSelection()
  }
}
function confirmSelection() {
  if (props.loading && !matches.value.length) {
    pendingConfirm = true
    return
  }
  const exact = matches.value.find((airport) => airport.code === query.value.trim().toUpperCase())
  const airport =
    activeIndex.value >= 0
      ? matches.value[activeIndex.value]
      : exact || (query.value.trim() ? matches.value[0] : selected.value)
  if (airport) choose(airport, true)
  else {
    invalidDraft.value = true
    emit('invalid')
  }
}
watch(
  () => props.loading,
  (loading) => {
    if (!loading && pendingConfirm && open.value) {
      pendingConfirm = false
      confirmSelection()
    }
  },
)
</script>

<template>
  <div
    class="airport-field"
    @focusout="
      (event) => {
        if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) {
          open = false
          pendingConfirm = false
        }
      }
    "
  >
    <label :for="id" class="field-label">{{ label }}</label>
    <div class="airport-field__control" :class="{ 'is-open': open }" @click="openControl">
      <MapPin :size="18" />
      <div class="airport-field__value">
        <input
          :id="id"
          ref="input"
          :value="open ? query : modelValue"
          role="combobox"
          autocomplete="off"
          enterkeyhint="done"
          :aria-expanded="open"
          :aria-controls="open ? `${id}-list` : undefined"
          :aria-activedescendant="
            open && activeIndex >= 0 && matches[activeIndex]
              ? `${id}-option-${activeIndex}`
              : undefined
          "
          aria-autocomplete="list"
          :placeholder="t('airportPlaceholder')"
          :aria-invalid="invalid || invalidDraft"
          :aria-describedby="
            [`${id}-status`, (invalid || invalidDraft) && errorId].filter(Boolean).join(' ')
          "
          autocapitalize="characters"
          :spellcheck="false"
          required
          @focus="focus"
          @input="onInput"
          @keydown="onKey"
        />
        <span
          v-if="selected"
          class="airport-field__description"
          :class="{ 'is-searching': open }"
          :aria-hidden="open || undefined"
        >
          <span>{{ city(selected) }}</span>
          <span>{{ name(selected) }}</span>
        </span>
      </div>
      <ChevronDown :size="16" />
    </div>
    <span :id="`${id}-status`" class="sr-only" role="status">{{
      open ? (loading ? t('loadingAirports') : t('airportCount', { count: matches.length })) : ''
    }}</span>
    <Teleport v-if="open" to=".flight-panel">
      <ul
        v-if="open"
        :id="`${id}-list`"
        ref="options"
        :style="optionsStyle"
        class="airport-field__options"
        role="listbox"
        :aria-label="t('airportResults', { label })"
      >
        <li v-if="!matches.length" class="airport-field__empty" role="option" aria-disabled="true">
          {{ t(loading ? 'loadingAirports' : 'noAirports') }}
        </li>
        <li
          v-for="(airport, index) in matches"
          :id="`${id}-option-${index}`"
          :key="airport.code"
          role="option"
          :aria-selected="activeIndex === index"
          :class="{ 'is-active': activeIndex === index }"
          @mousedown.prevent
          @click="choose(airport)"
        >
          <b class="mono">{{ airport.code }}</b>
          <span
            >{{ city(airport) }}<small>{{ name(airport) }}</small></span
          >
          <Check v-if="modelValue === airport.code" :size="16" />
        </li>
      </ul>
    </Teleport>
  </div>
</template>
