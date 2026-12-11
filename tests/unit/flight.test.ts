import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  calculateFlight,
  departureInstant,
  FLIGHT_PREFERENCES,
  flightUrl,
  readFlightParams,
  sunAt,
} from '../../app/utils/flight.ts'
import { routePoint, distanceKm } from '../../app/utils/geo.ts'

const airports = JSON.parse(
  readFileSync(new URL('../../public/data/airports.json', import.meta.url), 'utf8'),
)
const airport = (code) => airports.find((item) => item.code === code)
const input = {
  from: airport('ICN'),
  to: airport('KIX'),
  date: '2026-11-07',
  time: '14:50',
  duration: 85,
}

test('reference flight ICN–KIX recommends the left side with sun on the right', () => {
  const flight = calculateFlight(input)
  assert.equal(flight.recommendation, 'left')
  assert.deepEqual(flight.percentages, { left: 0, right: 100, front: 0, night: 0 })
  assert.equal(flight.departure.toISOString(), '2026-11-07T05:50:00.000Z')
  assert.equal(flight.arrival.toISOString(), '2026-11-07T07:15:00.000Z')
})

test('all-night flight recommends either side', () => {
  const flight = calculateFlight({ ...input, time: '23:00' })
  assert.equal(flight.recommendation, 'either')
  assert.equal(flight.percentages.night, 100)
})

test('opposite direction changes the recommended side', () => {
  const flight = calculateFlight({ ...input, from: input.to, to: input.from })
  assert.equal(flight.recommendation, 'right')
})

test('summer and winter departures use the origin airport time zone', () => {
  assert.equal(
    departureInstant('2026-07-15', '12:00', 'America/New_York').toISOString(),
    '2026-07-15T16:00:00.000Z',
  )
  assert.equal(
    departureInstant('2026-12-15', '12:00', 'America/New_York').toISOString(),
    '2026-12-15T17:00:00.000Z',
  )
  assert.equal(
    departureInstant('2026-11-07', '12:00', 'Asia/Kolkata').toISOString(),
    '2026-11-07T06:30:00.000Z',
  )
})

test('skipped DST time is rejected and repeated hour uses earlier instant', () => {
  assert.throws(() => departureInstant('2026-03-08', '02:30', 'America/New_York'), /서머타임/)
  assert.equal(
    departureInstant('2026-11-01', '01:30', 'America/New_York').toISOString(),
    '2026-11-01T05:30:00.000Z',
  )
})

test('invalid calendar dates and malformed clock values are rejected', () => {
  for (const [date, time] of [
    ['2026-02-30', '12:00'],
    ['2026-13-01', '12:00'],
    ['2026-11-07', '25:00'],
    ['2026-11-07', '2:00'],
  ])
    assert.throws(() => departureInstant(date, time, 'Asia/Seoul'))
})

test('same airport and invalid durations are rejected', () => {
  assert.throws(() => calculateFlight({ ...input, to: input.from }), /다르게/)
  for (const duration of [0, 14, 1441, 85.5, NaN])
    assert.throws(() => calculateFlight({ ...input, duration }), /비행시간/)
})

test('share URL restores exactly the same result independent of host', () => {
  const original = calculateFlight(input)
  const url = flightUrl(original, 'https://example.com/flight-shade/?old=1#test')
  const params = readFlightParams(url)
  assert.deepEqual(params, {
    from: 'ICN',
    to: 'KIX',
    date: '2026-11-07',
    time: '14:50',
    duration: 85,
  })
  const restored = calculateFlight({
    ...params,
    from: airport(params.from),
    to: airport(params.to),
  })
  assert.deepEqual(restored.percentages, original.percentages)
  assert.equal(restored.recommendation, original.recommendation)
  assert.equal(restored.departure.getTime(), original.departure.getTime())
  assert.equal(new URL(url).pathname, '/flight-shade/')
  assert.equal(new URL(url).hash, '')
})

test('missing and malformed URL parameters are reported', () => {
  assert.equal(readFlightParams('https://example.com/'), null)
  assert.throws(() => readFlightParams('https://example.com/?from=ICN'), /빠져/)
  assert.throws(
    () =>
      readFlightParams(
        'https://example.com/?from=ICN&to=KIX&date=2026-11-07&time=14:50&duration=1.5',
      ),
    /비행시간/,
  )
})

test('Pacific route follows the date line rather than Europe', () => {
  const midpoint = routePoint(airport('NRT'), airport('LAX'), 0.5)
  assert.ok(Math.abs(midpoint.lon) > 150)
  assert.ok(midpoint.lat > 40)
  const flight = calculateFlight({
    ...input,
    from: airport('NRT'),
    to: airport('LAX'),
    time: '17:00',
    duration: 600,
  })
  assert.equal(
    Object.values(flight.percentages).reduce((a, b) => a + b, 0),
    100,
  )
  assert.ok(
    flight.samples.every(
      (sample) => Number.isFinite(sample.azimuth) && Number.isFinite(sample.heading),
    ),
  )
})

test('route endpoints and degenerate antipodal route remain finite', () => {
  assert.deepEqual(routePoint(input.from, input.to, 0), {
    lat: input.from.lat,
    lon: input.from.lon,
  })
  assert.deepEqual(routePoint(input.from, input.to, 1), { lat: input.to.lat, lon: input.to.lon })
  const midpoint = routePoint({ lat: 0, lon: 0 }, { lat: 0, lon: 180 }, 0.5)
  assert.ok(Number.isFinite(midpoint.lat) && Number.isFinite(midpoint.lon))
  assert.ok(distanceKm(input.from, input.to) > 800 && distanceKm(input.from, input.to) < 900)
})

test('long-haul percentages sum to 100 with mixed day and night', () => {
  for (const [from, to, time, duration] of [
    ['JFK', 'LHR', '20:00', 420],
    ['ICN', 'JFK', '10:00', 840],
    ['SYD', 'LAX', '22:00', 840],
  ]) {
    const flight = calculateFlight({
      ...input,
      from: airport(from),
      to: airport(to),
      time,
      duration,
    })
    assert.equal(
      Object.values(flight.percentages).reduce((a, b) => a + b, 0),
      100,
    )
    assert.ok(Object.values(flight.percentages).every((value) => value >= 0 && value <= 100))
  }
})

test('scrubbing changes the time and position while preserving flight bounds', () => {
  const flight = calculateFlight(input)
  const first = sunAt(input.from, input.to, flight.departure, input.duration, 0)
  const last = sunAt(input.from, input.to, flight.departure, input.duration, 1)
  assert.equal(first.instant.getTime(), flight.departure.getTime())
  assert.equal(last.instant.getTime(), flight.arrival.getTime())
  assert.equal(last.lat, input.to.lat)
})

test('morning flight marks the airborne sunrise and brackets the horizon crossing', () => {
  const flight = calculateFlight({ ...input, time: '06:00' })
  assert.deepEqual(
    flight.sunEvents.map((event) => event.type),
    ['sunrise'],
  )
  const event = flight.sunEvents[0]
  const second = 1 / (flight.duration * 60)
  assert.equal(
    sunAt(input.from, input.to, flight.departure, flight.duration, event.fraction - second).side,
    'night',
  )
  assert.notEqual(
    sunAt(input.from, input.to, flight.departure, flight.duration, event.fraction + second).side,
    'night',
  )
  assert.ok(event.instant > flight.departure && event.instant < flight.arrival)
})

test('evening flight marks sunset while full day and full night flights have no event', () => {
  const flight = calculateFlight({ ...input, time: '16:00' })
  assert.deepEqual(
    flight.sunEvents.map((event) => event.type),
    ['sunset'],
  )
  const event = flight.sunEvents[0]
  const second = 1 / (flight.duration * 60)
  assert.notEqual(
    sunAt(input.from, input.to, flight.departure, flight.duration, event.fraction - second).side,
    'night',
  )
  assert.equal(
    sunAt(input.from, input.to, flight.departure, flight.duration, event.fraction + second).side,
    'night',
  )
  assert.deepEqual(calculateFlight(input).sunEvents, [])
  assert.deepEqual(calculateFlight({ ...input, time: '23:00' }).sunEvents, [])
})

test('Pacific flight can include both sunset and sunrise in chronological order', () => {
  const flight = calculateFlight({ ...input, to: airport('LAX'), time: '12:00', duration: 720 })
  assert.deepEqual(
    flight.sunEvents.map((event) => event.type),
    ['sunset', 'sunrise'],
  )
  assert.ok(flight.sunEvents[0].fraction < flight.sunEvents[1].fraction)
  for (const event of flight.sunEvents) {
    assert.ok(event.fraction > 0 && event.fraction < 1)
    assert.ok(event.instant >= flight.departure && event.instant <= flight.arrival)
  }
})

test('shared flight restores sunrise and sunset across local calendar days', () => {
  const flight = calculateFlight({
    ...input,
    from: airport('JFK'),
    to: airport('LHR'),
    time: '20:00',
    duration: 420,
  })
  const params = readFlightParams(flightUrl(flight, 'https://example.com/flight-shade/'))
  const restored = calculateFlight({
    ...params,
    from: airport(params.from),
    to: airport(params.to),
  })
  assert.deepEqual(restored.sunEvents, flight.sunEvents)
  assert.equal(flight.sunEvents[0].type, 'sunrise')
  assert.equal(flight.sunEvents[0].instant.toISOString().slice(0, 10), '2026-11-08')
})

test('sun preference reverses the shade recommendation while keeping the same solar calculation', () => {
  const shade = calculateFlight(input)
  const sun = calculateFlight({ ...input, preference: 'sun' })
  assert.equal(sun.recommendation, 'right')
  assert.deepEqual(sun.percentages, shade.percentages)
  assert.deepEqual(sun.sunEvents, shade.sunEvents)
  assert.equal(
    calculateFlight({ ...input, time: '23:00', preference: 'sun' }).recommendation,
    'either',
  )
})

test('sunrise and sunset preferences use the direction at the selected event', () => {
  const sunrise = calculateFlight({
    ...input,
    to: airport('CJU'),
    time: '06:00',
    preference: 'sunrise',
  })
  assert.equal(sunrise.targetEvent.type, 'sunrise')
  assert.equal(sunrise.targetEvent.viewSide, 'left')
  assert.equal(sunrise.recommendation, 'left')
  const sunset = calculateFlight({ ...input, time: '16:00', preference: 'sunset' })
  assert.equal(sunset.targetEvent.type, 'sunset')
  assert.equal(sunset.targetEvent.viewSide, 'right')
  assert.equal(sunset.recommendation, 'right')
})

test('a sunrise ahead or behind does not invent a left or right window recommendation', () => {
  const front = calculateFlight({ ...input, time: '06:00', preference: 'sunrise' })
  const back = calculateFlight({
    ...input,
    from: input.to,
    to: input.from,
    time: '06:00',
    preference: 'sunrise',
  })
  assert.equal(front.targetEvent.viewSide, 'front')
  assert.equal(back.targetEvent.viewSide, 'back')
  assert.equal(front.recommendation, 'either')
  assert.equal(back.recommendation, 'either')
})

test('flights without the requested sunrise or sunset have no recommendation for that event', () => {
  for (const preference of ['sunrise', 'sunset']) {
    const flight = calculateFlight({ ...input, preference })
    assert.equal(flight.recommendation, 'none')
    assert.equal(flight.targetEvent, null)
  }
})

test('all preferences round-trip through English share URLs and restore their result', () => {
  for (const preference of FLIGHT_PREFERENCES) {
    const flight = calculateFlight({ ...input, time: '16:00', preference })
    const url = flightUrl(flight, 'https://example.com/flight-shade/en/')
    const params = readFlightParams(url)
    const restored = calculateFlight({
      ...params,
      from: airport(params.from),
      to: airport(params.to),
    })
    assert.equal(new URL(url).pathname, '/flight-shade/en/')
    assert.equal(restored.preference, preference)
    assert.equal(restored.recommendation, flight.recommendation)
    assert.deepEqual(restored.targetEvent, flight.targetEvent)
  }
})

test('invalid preferences and other validation errors expose translatable codes', () => {
  assert.throws(() => calculateFlight({ ...input, preference: 'invalid' }), {
    code: 'invalidPreference',
  })
  assert.throws(
    () =>
      readFlightParams(
        `${flightUrl(calculateFlight(input), 'https://example.com/')}&preference=invalid`,
      ),
    { code: 'invalidPreference' },
  )
  assert.throws(() => calculateFlight({ ...input, duration: 0 }), { code: 'invalidDuration' })
  assert.throws(() => departureInstant('2026-03-08', '02:30', 'America/New_York'), {
    code: 'skippedTime',
  })
})
