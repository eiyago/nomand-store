/* Guarda no aparelho só o que nunca muda (fotos de produto, fontes, arquivos com ?v=). Páginas e catálogo vêm sempre da internet. */
const C = 'nomand-v1', MAX = 700;
const keep = u => u.origin === location.origin && (/\/(img\/(t|g)|fonts)\//.test(u.pathname) || u.searchParams.has('v') && /\.(js|css|json)$/.test(u.pathname) && !/admin\.js|catalog\.json/.test(u.pathname));
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('nomand-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !keep(new URL(e.request.url))) return;
  e.respondWith(caches.open(C).then(async c => {
    const hit = await c.match(e.request); if (hit) return hit;
    const r = await fetch(e.request);
    if (r.status === 200) { const copy = r.clone(); e.waitUntil(c.put(e.request, copy).then(() => c.keys()).then(k => k.length > MAX ? Promise.all(k.slice(0, k.length - MAX).map(x => c.delete(x))) : 0).catch(() => {})); }
    return r;
  }));
});
