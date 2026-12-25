// Only the explicitly saved, public Explorer document and its immutable assets.
// Never handle API calls, RSC, private pages, sync or arbitrary cross-origin URLs.
const shell = 'pokedesk-guide-v1';
const pictures = 'pokedesk-prints-v1';
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

async function documentResponse(request, path) {
  try {
    return await fetch(request);
  } catch {
    const saved = await caches.match(path, { cacheName: shell });
    if (saved) return saved;
    if (path !== '/explore' && (await caches.match('/explore', { cacheName: shell }))) {
      const target = new URL('/explore', self.location.origin);
      if (path === '/pokedex') {
        target.search = new URL(request.url).search;
        target.searchParams.set('view', 'search');
      } else if (path.startsWith('/pokemon/'))
        target.searchParams.set('species', path.split('/')[2]);
      return Response.redirect(target.href);
    }
    return Response.error();
  }
}

let writes = Promise.resolve();
async function remember(request, response) {
  if (
    !(await caches.match('/explore', { cacheName: shell })) &&
    !(await caches.match('/', { cacheName: shell }))
  )
    return;
  const bytes = await response.blob();
  if (bytes.size > 600000) return;
  const store = await caches.open(pictures);
  await store.put(request, new Response(bytes, { headers: { 'Content-Type': bytes.type } }));
  const keys = await store.keys();
  await Promise.all(keys.slice(0, Math.max(0, keys.length - 32)).map((k) => store.delete(k)));
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (
    req.method !== 'GET' ||
    url.origin !== location.origin ||
    req.headers.has('RSC') ||
    url.searchParams.has('_rsc')
  )
    return;
  if (req.mode === 'navigate' && /^\/(explore|pokedex|pokemon\/[a-z0-9-]+)?$/.test(url.pathname)) {
    event.respondWith(documentResponse(req, url.pathname));
  } else if (url.pathname.startsWith('/_next/static/') || url.pathname.startsWith('/fonts/')) {
    event.respondWith(caches.match(req, { cacheName: shell }).then((r) => r || fetch(req)));
  } else if (
    !url.search &&
    /^\/(art\/(poster|card)-\d{1,4}|prints\/\d{1,4}(-small)?\.webp)$/.test(url.pathname)
  ) {
    const job = fetch(req).catch(
      async () => (await caches.match(req, { cacheName: pictures })) || Response.error(),
    );
    event.respondWith(job);
    event.waitUntil(
      job.then((response) => {
        if (
          !response.ok ||
          response.redirected ||
          !/^image\/(png|webp)$/.test(response.headers.get('content-type') || '')
        )
          return;
        const copy = response.clone();
        writes = writes.then(() => remember(req, copy)).catch(() => {});
        return writes;
      }),
    );
  }
});
