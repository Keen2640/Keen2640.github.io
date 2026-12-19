// Tiny static server for dist/, shared by the smoke test and the Lighthouse budget.
// Directories serve their index.html; nothing outside dist/ is reachable.
// Text assets are gzip-compressed when the client accepts it, like GitHub Pages does:
// without that, Lighthouse's simulated slow network would download ~3x more JavaScript
// than real visitors do and under-report performance.
import { createServer } from 'node:http'
import { gzipSync } from 'node:zlib'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'

const DIST = new URL('../dist/', import.meta.url).pathname
const TYPES = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.json': 'application/json', '.wasm': 'application/wasm', '.txt': 'text/plain',
  '.pem': 'application/x-pem-file', '.woff2': 'font/woff2', '.task': 'application/octet-stream',
}

async function resolveFile(urlPath) {
  const safe = normalize(decodeURIComponent(urlPath.split('?')[0])).replace(/^(\.\.[/\\])+/, '')
  let file = join(DIST, safe)
  if (!file.startsWith(DIST)) return null
  try {
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html')
    await stat(file)
    return file
  } catch {
    return null
  }
}

// Starts the server on a free port. Returns { base, close }.
export async function serveDist() {
  const server = createServer(async (req, res) => {
    const file = await resolveFile(req.url ?? '/')
    if (!file) {
      res.writeHead(404).end('not found')
      return
    }
    const type = TYPES[extname(file)] ?? 'application/octet-stream'
    const body = await readFile(file)
    const compressible = /^(text\/|application\/(json|javascript|x-pem-file))|svg/.test(type)
    if (compressible && /\bgzip\b/.test(req.headers['accept-encoding'] ?? '')) {
      res.writeHead(200, { 'content-type': type, 'content-encoding': 'gzip', vary: 'accept-encoding' })
      res.end(gzipSync(body))
    } else {
      res.writeHead(200, { 'content-type': type })
      res.end(body)
    }
  })
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
  return { base: `http://127.0.0.1:${server.address().port}`, close: () => server.close() }
}
