export default defineEventHandler((event) => {
  const { siteUrl } = useRuntimeConfig(event).public
  const base = siteUrl ? `${siteUrl.replace(/\/+$/, '')}/` : ''
  const escapeXml = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  const urls = base ? [base, `${base}en/`] : []
  setHeader(event, 'content-type', 'application/xml; charset=utf-8')
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((url) => `<url><loc>${escapeXml(url)}</loc></url>`).join('')}</urlset>`
})
