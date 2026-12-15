const namePrefix = 'the-perfect-machine-' + self.registration.scope
const cacheName = namePrefix + '__BUILD__'
const assets = __FILES__
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName)
    await cache.addAll(assets.map(file => new Request(file, { cache: 'reload' })))
    await self.skipWaiting()
  })())
})
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(namePrefix) && key !== cacheName) await caches.delete(key)
    }
    await self.clients.claim()
  })())
})
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith(self.registration.scope)) return
  const url = new URL(event.request.url)
  if (url.href.split('?')[0] === self.registration.scope) url.pathname += 'index.html'
  event.respondWith(caches.open(cacheName).then(async cache =>
    (await cache.match(url.href, { ignoreSearch: true })) || fetch(event.request)
  ))
})
