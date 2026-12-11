import assert from 'node:assert/strict'
import { readFile, stat } from 'node:fs/promises'
import { I18N_MESSAGES } from '../app/i18n/index.ts'

const read = (path: string) => readFile(`.output/public/${path}`, 'utf8')
const korean = await read('index.html')
const canonical = korean.match(/rel="canonical" href="([^"]+)"/)?.[1]
const base = canonical ? new URL(canonical).pathname : '/'
const initialScripts = new Set<string>()

for (const language of ['ko', 'en'] as const) {
  const html = language === 'en' ? await read('en/index.html') : korean
  assert.match(
    html,
    new RegExp(`<html\\b[^>]*\\blang="${language}"`),
    `${language}: document language`,
  )
  assert.ok(html.includes(I18N_MESSAGES[language].routeSettings), `${language}: prerendered form`)
  assert.ok(
    html.includes(I18N_MESSAGES[language].guideAccuracyAnswer),
    `${language}: actual method description`,
  )
  assert.ok(!html.includes('<!--app-html-->'), `${language}: prerender completed`)
  assert.match(html, /<\/html>\s*$/, `${language}: no text after the HTML document`)
  assert.equal((html.match(/<\/html>/g) || []).length, 1, `${language}: one complete HTML document`)
  assert.ok(
    html.includes(`<title>${I18N_MESSAGES[language].pageTitle.replaceAll('&', '&amp;')}</title>`),
    `${language}: translated title`,
  )
  const schema = JSON.parse(
    html.match(/<script\b(?=[^>]*\bid="app-schema")[^>]*>([\s\S]*?)<\/script>/)?.[1] || 'null',
  )
  assert.equal(schema?.['@type'], 'WebApplication')
  assert.deepEqual(schema.inLanguage, ['ko', 'en'])
  if (canonical) {
    const expected = `${canonical}${language === 'en' ? 'en/' : ''}`
    assert.ok(html.includes(`rel="canonical" href="${expected}"`))
    assert.ok(html.includes(`hreflang="ko" href="${canonical}"`))
    assert.ok(html.includes(`hreflang="en" href="${canonical}en/"`))
    assert.equal(schema.url, expected)
  }
  const assets = [...html.matchAll(/(?:src|href)="([^"]*\/_nuxt\/[^"?]+)"/g)].map(
    (match) => match[1],
  )
  assert.ok(assets.length >= 2, `${language}: JS and CSS references`)
  for (const asset of assets) {
    assert.ok(asset.startsWith(base), `${language}: asset retains deployment base`)
    const path = asset.slice(base.length)
    assert.ok((await stat(`.output/public/${path}`)).size > 0, `${language}: ${path} exists`)
  }
  for (const tag of html.matchAll(/<(?:script|link)\b[^>]*>/g)) {
    if (tag[0].includes('rel="prefetch"')) continue
    const script = tag[0].match(/(?:src|href)="([^"?]*\/_nuxt\/[^"?]+\.js)"/)?.[1]
    if (script) initialScripts.add(script.slice(base.length))
  }
}

let initialBytes = 0
for (const script of initialScripts) initialBytes += (await stat(`.output/public/${script}`)).size
assert.ok(initialBytes < 300000, 'Initial JavaScript stays below the 300 kB budget')
if (canonical) {
  const sitemap = await read('sitemap.xml')
  for (const url of [canonical, `${canonical}en/`]) assert.ok(sitemap.includes(`<loc>${url}</loc>`))
  assert.ok((await read('robots.txt')).includes(`Sitemap: ${canonical}sitemap.xml`))
}
assert.ok((await read('llms.txt')).includes('Weather, actual air traffic routing'))
console.log(
  `Verified Korean and English HTML, structured data, deployment paths and initial JS (${(initialBytes / 1000).toFixed(1)} kB).`,
)
