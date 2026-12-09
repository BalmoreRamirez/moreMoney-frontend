const CACHE_NAME = 'moremoney-shell-v4'
const STATIC_DESTINATIONS = new Set(['script', 'style', 'image', 'font', 'manifest'])
const APP_RESOURCES = new Set(['manifest.webmanifest', 'favicon.svg', 'moremoney-icon.svg', 'moremoney-192.png', 'moremoney-512.png'])

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME)
    const base = self.registration.scope
    await cache.add(new URL('./', base))
    const manifestResponse = await fetch(new URL('build-manifest.json', base))
    if (!manifestResponse.ok) throw new Error('No se pudo leer el manifiesto del build')
    const buildManifest = await manifestResponse.json()
    const shellEntries = ['index.html', 'src/views/LoginView.vue']
    const assets = new Set()
    const visit = (key) => {
      const entry = buildManifest[key]
      if (!entry || assets.has(entry.file)) return
      assets.add(entry.file)
      for (const file of [...(entry.css || []), ...(entry.assets || [])]) assets.add(file)
      for (const imported of entry.imports || []) visit(imported)
    }
    shellEntries.forEach(visit)
    await cache.addAll([...assets].filter(path => path.startsWith('assets/')).map(path => new URL(path, base)))
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    await Promise.all(names.filter(name => name.startsWith('moremoney-shell-') && name !== CACHE_NAME).map(name => caches.delete(name)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  const url = new URL(request.url)

  // Nunca almacenar API, autenticación, escrituras ni recursos de otros orígenes.
  if (url.origin !== self.location.origin || url.pathname.includes('/api') || request.method !== 'GET') return

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request)
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME)
          await cache.put(new URL('./', self.registration.scope), response.clone())
        }
        return response
      } catch {
        return (await caches.match(new URL('./', self.registration.scope))) || Response.error()
      }
    })())
    return
  }

  const scopePath = new URL(self.registration.scope).pathname
  const resourcePath = url.pathname.startsWith(scopePath) ? url.pathname.slice(scopePath.length) : ''
  if (!STATIC_DESTINATIONS.has(request.destination) || (!resourcePath.startsWith('assets/') && !APP_RESOURCES.has(resourcePath))) return
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME)
    const cached = await cache.match(request)
    if (cached) return cached
    const response = await fetch(request)
    if (response.ok && response.type === 'basic') await cache.put(request, response.clone())
    return response
  })())
})

self.addEventListener('push', (event) => {
  let payload = {}
  try { payload = event.data?.json() || {} } catch { payload = {} }
  const title = typeof payload.title === 'string' ? payload.title : 'MoreMoney'
  const options = {
    body: typeof payload.body === 'string' ? payload.body : 'Tienes un recordatorio. Abre MoreMoney para revisarlo.',
    icon: typeof payload.icon === 'string' ? payload.icon : './moremoney-192.png',
    badge: typeof payload.badge === 'string' ? payload.badge : './moremoney-192.png',
    tag: typeof payload.tag === 'string' ? payload.tag : 'moremoney-recordatorio',
    data: { url: './' },
  }
  event.waitUntil(self.registration.showNotification(title, options))
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil((async () => {
    const destination = new URL('./', self.registration.scope).href
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    const existing = windows.find(client => new URL(client.url).origin === self.location.origin)
    if (existing) {
      await existing.focus()
      if ('navigate' in existing && existing.url !== destination) await existing.navigate(destination)
      return
    }
    await self.clients.openWindow(destination)
  })())
})
