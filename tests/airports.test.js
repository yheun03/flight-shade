import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'

let server, useAirports
const airport = { code: 'ZZZ', name: 'Test Airport', city: 'Test City', tz: 'UTC', lat: 0, lon: 0 }

before(async () => {
  server = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false },
    optimizeDeps: { noDiscovery: true, include: [] },
    appType: 'custom',
  })
  const airportModule = await server.ssrLoadModule('/composables/feature/useAirports.js')
  useAirports = airportModule.useAirports
})
after(async () => {
  await server?.close()
})

test('featured airports are available without loading the full dataset', (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', () => {
    throw new Error('Unexpected airport request')
  })
  const state = useAirports()
  assert.equal(state.findAirport(' icn ').code, 'ICN')
  assert.ok(state.findAirport('ICN').search.includes('인천'))
  assert.equal(state.findAirport('ZZZ'), undefined)
  assert.equal(state.airportLoading.value, false)
  assert.equal(state.airportLoadError.value, false)
  assert.equal(fetch.mock.callCount(), 0)
})

test('concurrent searches share one request and loaded airports are reused', async (t) => {
  let resolveRequest
  const fetch = t.mock.method(
    globalThis,
    'fetch',
    () =>
      new Promise((resolve) => {
        resolveRequest = resolve
      }),
  )
  const state = useAirports()
  const first = state.loadAirports()
  const second = state.loadAirports()
  assert.equal(state.airportLoading.value, true)
  assert.equal(fetch.mock.callCount(), 1)
  resolveRequest({ ok: true, json: async () => [airport] })
  assert.deepEqual(await Promise.all([first, second]), [true, true])
  assert.equal(state.airportLoading.value, false)
  assert.equal(state.findAirport('zzz').nameLabel, airport.name)
  assert.ok(state.findAirport('ZZZ').search.includes('test city'))
  assert.equal(await state.loadAirports(), true)
  assert.equal(fetch.mock.callCount(), 1)
})

test('failed requests preserve featured airports and can be retried', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => ({ ok: false }))
  const state = useAirports()
  assert.equal(await state.loadAirports(), false)
  assert.equal(state.airportLoading.value, false)
  assert.equal(state.airportLoadError.value, true)
  assert.equal(state.findAirport('ICN').code, 'ICN')
  fetch.mock.mockImplementation(async () => ({ ok: true, json: async () => [airport] }))
  assert.equal(await state.loadAirports(), true)
  assert.equal(state.airportLoadError.value, false)
  assert.equal(state.findAirport('ZZZ').code, 'ZZZ')
})

test('separate page instances do not share airport state during prerendering', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => ({ ok: true, json: async () => [airport] }))
  const first = useAirports()
  const second = useAirports()
  await first.loadAirports()
  assert.equal(first.findAirport('ZZZ').code, 'ZZZ')
  assert.equal(second.findAirport('ZZZ'), undefined)
  assert.equal(second.findAirport('ICN').code, 'ICN')
})
