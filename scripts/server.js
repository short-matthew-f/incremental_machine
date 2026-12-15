import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { resolve, extname, sep } from 'node:path'

const root = resolve(process.argv[2] || 'dist')
const types = {'.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.webmanifest':'application/manifest+json', '.png':'image/png', '.svg':'image/svg+xml', '.woff2':'font/woff2'}
export function serve(port, directory = root) {
  return createServer(async (req,res)=>{
    const path = new URL(req.url,'http://localhost').pathname
    const file = resolve(directory, '.' + path + (path.endsWith('/')?'index.html':''))
    try {
      if (!file.startsWith(directory + sep)) throw Error()
      const data = await readFile(file)
      res.writeHead(200,{'Content-Type':types[extname(file)] || 'text/plain','Cache-Control':'no-store'})
      res.end(data)
    } catch { res.writeHead(404).end() }
  }).listen(port,'127.0.0.1')
}
if (import.meta.main || process.argv[1] === new URL(import.meta.url).pathname) {
  const port = +(process.env.PORT || 4173)
  serve(port)
  console.log('http://127.0.0.1:'+port)
}
