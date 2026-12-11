export type Language = 'ko' | 'en'
export type FlightPreference = 'shade' | 'sun' | 'sunrise' | 'sunset'
export type SunSide = 'left' | 'right' | 'front' | 'night'
export type ViewSide = 'left' | 'right' | 'front' | 'back'
export type Recommendation = 'left' | 'right' | 'either' | 'none'
export type SheetState = 'open' | 'collapsed' | 'expanded'

export interface Coordinates {
  lat: number
  lon: number
}
export interface Airport extends Coordinates {
  code: string
  name: string
  city: string
  country: string
  tz: string
  cityLabel?: string
  nameLabel?: string
}
export interface SearchAirport extends Airport {
  cityLabel: string
  nameLabel: string
  search: string
}
export interface FlightParams {
  from: string
  to: string
  date: string
  time: string
  duration: number
  preference?: FlightPreference
}
export interface FlightInput extends Omit<FlightParams, 'from' | 'to'> {
  from: Airport
  to: Airport
}
export interface SunSnapshot extends Coordinates {
  fraction: number
  instant: Date
  heading: number
  azimuth: number
  elevation: number
  relative: number
  side: SunSide
}
export interface SunEvent extends SunSnapshot {
  type: 'sunrise' | 'sunset'
  viewSide: ViewSide
}
export interface FlightResult extends FlightInput {
  preference: FlightPreference
  departure: Date
  arrival: Date
  samples: SunSnapshot[]
  sunEvents: SunEvent[]
  targetEvent: SunEvent | null
  percentages: Record<SunSide, number>
  recommendation: Recommendation
  distance: number
}
