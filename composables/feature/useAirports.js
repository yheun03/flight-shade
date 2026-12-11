import { computed, ref, shallowRef } from 'vue'
import featuredAirports from '~/assets/data/featured-airports.js'
import airportDataUrl from '~/assets/data/airports.json?url'
import { airportLabels } from '~/assets/data/airport-labels.js'

function prepareAirports(data) {
  return data.map((airport) => {
    const [cityLabel, nameLabel] = airportLabels[airport.code] || [
      airport.city || airport.name,
      airport.name,
    ]
    return {
      ...airport,
      cityLabel,
      nameLabel,
      search:
        `${airport.code} ${airport.name} ${airport.city} ${cityLabel} ${nameLabel}`.toLowerCase(),
    }
  })
}

export function useAirports() {
  const airports = shallowRef(prepareAirports(featuredAirports))
  const airportIndex = computed(
    () => new Map(airports.value.map((airport) => [airport.code, airport])),
  )
  const findAirport = (code) => airportIndex.value.get(code.trim().toUpperCase())
  const airportLoading = ref(false)
  const airportLoadError = ref(false)
  let airportRequest,
    airportsLoaded = false
  async function loadAirports() {
    if (airportsLoaded) return true
    if (airportRequest) return airportRequest
    airportLoading.value = true
    airportLoadError.value = false
    airportRequest = (async () => {
      try {
        const response = await fetch(airportDataUrl, { cache: 'force-cache' })
        if (!response.ok) throw new Error('Airport request failed')
        airports.value = prepareAirports(await response.json())
        airportsLoaded = true
        return true
      } catch {
        airportLoadError.value = true
        return false
      } finally {
        airportLoading.value = false
        airportRequest = null
      }
    })()
    return airportRequest
  }

  return { airports, findAirport, airportLoading, airportLoadError, loadAirports }
}
