import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { resolve, join, extname, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const directory = resolve(fileURLToPath(new URL('../.output/public/', import.meta.url)))
const base = process.env.NUXT_APP_BASE_URL || '/'
const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
}
createServer(async (request, response) => {
  try {
    const pathname = new URL(request.url || '/', 'http://localhost').pathname
    if (!pathname.startsWith(base)) throw new Error('Outside preview base')
    let path = resolve(directory, decodeURIComponent(pathname.slice(base.length)))
    if (path !== directory && !path.startsWith(directory + sep)) throw new Error('Outside output')
    if ((await stat(path)).isDirectory()) path = join(path, 'index.html')
    const body = await readFile(path)
    response.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream' })
    response.end(body)
  } catch {
    response.writeHead(404)
    response.end('Not found')
  }
}).listen(4173, '127.0.0.1', () => {
  console.log(`Static preview: http://127.0.0.1:4173${base}`)
})
