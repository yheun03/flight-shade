import type { Airport, SearchAirport } from '../../types/flight.ts'
import { computed, ref, shallowRef } from 'vue'
import featuredAirports from '../../assets/data/featured-airports.ts'
import { airportLabels } from '../../assets/data/airport-labels.ts'

function prepareAirports(data: Airport[]): SearchAirport[] {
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

export function useAirports(baseURL = '/') {
  const airports = shallowRef(prepareAirports(featuredAirports))
  const airportIndex = computed(
    () => new Map(airports.value.map((airport) => [airport.code, airport])),
  )
  const findAirport = (code: string) => airportIndex.value.get(code.trim().toUpperCase())
  const airportLoading = ref(false)
  const airportLoadError = ref(false)
  let airportRequest: Promise<boolean> | null = null
  let airportsLoaded = false
  async function loadAirports() {
    if (airportsLoaded) return true
    if (airportRequest) return airportRequest
    airportLoading.value = true
    airportLoadError.value = false
    airportRequest = (async () => {
      try {
        const response = await fetch(`${baseURL}data/airports.json`, { cache: 'force-cache' })
        if (!response.ok) throw new Error('Airport request failed')
        airports.value = prepareAirports((await response.json()) as Airport[])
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
