<script setup lang="ts">
import { h, render } from 'vue'
import type { Airport, FlightResult, Language, SunSnapshot } from '~/types/flight'
import { Focus, Minus, Plus, Navigation, Plane, Sun, Moon } from '@lucide/vue'
import L from 'leaflet'
import { useThemeStore } from '~/store/ui/theme'
import 'leaflet/dist/leaflet.css'
import '~/assets/scss/projects/flight-shade/_map.scss'
import { routePoint } from '~/utils/geo.ts'
import { translate } from '~/i18n/index.ts'

const props = withDefaults(
  defineProps<{
    flight: FlightResult
    snapshot: SunSnapshot
    mobile?: boolean
    topInset?: number
    language?: Language
  }>(),
  { mobile: false, topInset: 0, language: 'ko' },
)
const t = (key: string, values?: Record<string, string | number>) =>
  translate(props.language, key, values)
const city = (airport: Airport) =>
  props.language === 'en'
    ? airport.city || airport.name
    : airport.cityLabel || airport.city || airport.name
const theme = useThemeStore()
const container = ref<HTMLDivElement | null>(null)
const tileError = ref(false)
let map: L.Map | undefined
let routeLayer: L.LayerGroup | undefined
let aircraft: L.Marker | undefined
let sunlight: L.Marker | undefined
let sunlightLine: L.Polyline | undefined
let observer: ResizeObserver | undefined
const markerIcons: Record<string, string> = {}
let path: L.LatLngTuple[] = []

function fitRoute() {
  if (!map || !path.length) return
  const wide = !props.mobile
  map.fitBounds(L.latLngBounds(path), {
    paddingTopLeft: [
      wide ? 45 : 34,
      wide
        ? 65
        : Math.max(0, Math.min(props.topInset || 250, (container.value?.clientHeight || 0) - 115)),
    ],
    paddingBottomRight: [wide ? 380 : 35, 65],
    maxZoom: 7,
    animate: false,
  })
  // Keep the viewport within the tile world's latitude range after applying card padding.
  const longitude = map.getCenter().lng
  map.panInsideBounds(
    L.latLngBounds([-85.05112878, longitude - 360], [85.05112878, longitude + 360]),
    { animate: false },
  )
}
function visibleLongitude(longitude: number, reference: number) {
  return longitude + Math.round((reference - longitude) / 360) * 360
}
function drawRoute() {
  if (!map || !routeLayer) return
  routeLayer.eachLayer((layer) => layer.unbindTooltip?.())
  routeLayer.clearLayers()
  let previous = props.flight.from.lon
  path = Array.from({ length: 161 }, (_, index) => {
    const point = routePoint(props.flight.from, props.flight.to, index / 160)
    const longitude = visibleLongitude(point.lon, previous)
    previous = longitude
    return [Math.max(-85, Math.min(85, point.lat)), longitude]
  })
  const color = getComputedStyle(document.documentElement).getPropertyValue('--map-route').trim()
  L.polyline(path, {
    color,
    weight: 2.5,
    opacity: 0.95,
    dashArray: '5 7',
    interactive: false,
  }).addTo(routeLayer)
  for (const [index, airport] of [
    [0, props.flight.from],
    [path.length - 1, props.flight.to],
  ] as [number, Airport][]) {
    L.circleMarker(path[index]!, {
      radius: 5,
      color,
      weight: 2,
      fillColor: getComputedStyle(document.documentElement)
        .getPropertyValue('--color-surface')
        .trim(),
      fillOpacity: 1,
    })
      .addTo(routeLayer)
      .bindTooltip(`${airport.code} , ${city(airport)}`, {
        permanent: true,
        direction: index === 0 ? 'top' : 'bottom',
        className: 'map-airport-label',
        offset: [0, index === 0 ? -12 : 12],
      })
  }
  fitRoute()
  drawPosition()
}
function drawPosition() {
  if (!map || !path.length) return
  const point = props.snapshot
  const reference = path[Math.min(160, Math.round(point.fraction * 160))]![1]
  const longitude = visibleLongitude(point.lon, reference)
  const position: L.LatLngTuple = [Math.max(-85, Math.min(85, point.lat)), longitude]
  const icon = L.divIcon({
    className: 'map-aircraft',
    iconSize: [42, 42],
    iconAnchor: [21, 21],
    html: `<span style="transform:rotate(${point.heading - 45}deg)">${markerIcons.plane}</span>`,
  })
  if (!aircraft)
    aircraft = L.marker(position, {
      icon,
      keyboard: false,
      interactive: false,
      zIndexOffset: 1000,
    }).addTo(map)
  else aircraft.setLatLng(position).setIcon(icon)
  const bearing = (point.azimuth * Math.PI) / 180
  const offset = Math.min(2, Math.max(0.6, props.flight.distance / 2800))
  const sunPosition: L.LatLngTuple = [
    Math.max(-85, Math.min(85, point.lat + Math.cos(bearing) * offset)),
    longitude + (Math.sin(bearing) * offset) / Math.max(0.2, Math.cos((point.lat * Math.PI) / 180)),
  ]
  const isNight = point.side === 'night'
  const sunIcon = L.divIcon({
    className: `map-sun${isNight ? ' is-night' : ''}`,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    html: (isNight ? markerIcons.moon : markerIcons.sun) || '',
  })
  if (!sunlight) {
    sunlightLine = L.polyline([position, sunPosition], {
      color: getComputedStyle(document.documentElement).getPropertyValue('--map-sun').trim(),
      weight: 1,
      dashArray: '3 6',
      opacity: 0.6,
      interactive: false,
    }).addTo(map)
    sunlight = L.marker(sunPosition, { icon: sunIcon, interactive: false, keyboard: false }).addTo(
      map,
    )
  } else {
    sunlight.setLatLng(sunPosition).setIcon(sunIcon)
    sunlightLine?.setLatLngs([position, sunPosition]).setStyle({ opacity: isNight ? 0 : 0.6 })
  }
}
onMounted(() => {
  // Leaflet markers use static HTML; render the same Lucide components once.
  for (const [name, icon] of Object.entries({ plane: Plane, sun: Sun, moon: Moon })) {
    const element = document.createElement('div')
    render(h(icon, { size: 32, strokeWidth: 1.75, 'aria-hidden': true }), element)
    markerIcons[name] = element.innerHTML
    render(null, element)
  }
  map = L.map(container.value!, {
    zoomControl: false,
    scrollWheelZoom: false,
    attributionControl: true,
    minZoom: 2,
    maxZoom: 12,
    zoomSnap: 0.25,
  })
  const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors',
    maxZoom: 19,
  }).addTo(map)
  tiles.on('tileerror', () => {
    tileError.value = true
  })
  tiles.on('tileload', () => {
    tileError.value = false
  })
  routeLayer = L.layerGroup().addTo(map)
  observer = new ResizeObserver(() => {
    map?.invalidateSize()
    fitRoute()
  })
  observer.observe(container.value!)
  drawRoute()
})
watch(() => `${props.flight.from.code}:${props.flight.to.code}`, drawRoute)
watch(() => theme.resolved, drawRoute)
watch(() => props.language, drawRoute)
watch(() => props.mobile, fitRoute)
watch(() => props.topInset, fitRoute)
watch(() => props.snapshot, drawPosition)
onUnmounted(() => {
  observer?.disconnect()
  map?.remove()
})
</script>

<template>
  <div class="flight-map">
    <div
      ref="container"
      class="flight-map__canvas"
      role="region"
      :aria-label="t('mapLabel', { from: props.flight.from.code, to: props.flight.to.code })"
    />
    <div class="flight-map__compass" :aria-label="t('north')">
      <Navigation :size="16" /><span>N</span>
    </div>
    <div class="flight-map__controls">
      <button type="button" :aria-label="t('fitRoute')" :title="t('fitRoute')" @click="fitRoute">
        <Focus :size="18" />
      </button>
      <span />
      <button type="button" :aria-label="t('zoomIn')" @click="map?.zoomIn()">
        <Plus :size="18" />
      </button>
      <button type="button" :aria-label="t('zoomOut')" @click="map?.zoomOut()">
        <Minus :size="18" />
      </button>
    </div>
    <p v-if="tileError" class="flight-map__error" role="status">{{ t('mapFailed') }}</p>
  </div>
</template>
