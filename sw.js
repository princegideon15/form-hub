/* Form Hub service worker: makes the hub and every form work offline.
   Change V when you want every device to drop its old copy and download everything again. */
const V = 'fh-v1';
const CORE = ['./', 'index.html', 'forms/manifest.json', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png'];
// Libraries the forms load from a CDN are served from /vendor so they work offline (matched by file name).
const VENDOR = {
  'jspdf.umd.min.js': 'vendor/jspdf.umd.min.js',
  'jspdf.plugin.autotable.min.js': 'vendor/jspdf.plugin.autotable.min.js',
  'jszip.min.js': 'vendor/jszip.min.js',
  'xlsx.full.min.js': 'vendor/xlsx.full.min.js',
  'html2canvas.min.js': 'vendor/html2canvas.min.js',
  'mammoth.browser.min.js': 'vendor/mammoth.browser.min.js',
  'pdf.min.js': 'vendor/pdf.min.js',
  'pdf.worker.min.js': 'vendor/pdf.worker.min.js'
};

async function precache(fresh) {
  const c = await caches.open(V);
  const get = u => c.add(new Request(u, { cache: fresh ? 'no-cache' : 'reload' }));
  await Promise.all(CORE.concat(Object.values(VENDOR)).map(get));
  let ids = [];
  try { ids = await (await fetch('forms/manifest.json', { cache: 'no-cache' })).json(); } catch (e) {}
  await Promise.allSettled(ids.flatMap(id => ['forms/' + id + '/index.html', 'forms/' + id + '/meta.json']).map(get));
}
async function tell(msg) { for (const cl of await self.clients.matchAll({ includeUncontrolled: true })) cl.postMessage(msg); }

self.addEventListener('install', e => { e.waitUntil(precache(false).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== V) await caches.delete(k);
    await self.clients.claim();
    await tell({ type: 'ready' });
  })());
});
self.addEventListener('message', e => {
  if (e.data === 'precache') e.waitUntil(precache(true).then(() => tell({ type: 'precached' })).catch(() => {}));
});

async function networkFirst(req) {
  const c = await caches.open(V);
  try {
    const res = await fetch(req.mode === 'navigate' ? req : new Request(req.url, { cache: 'no-cache' }));
    if (res && res.ok && res.type === 'basic') c.put(req.mode === 'navigate' ? 'index.html' : req, res.clone());
    return res;
  } catch (err) {
    const hit = await c.match(req, { ignoreSearch: true }) || (req.mode === 'navigate' ? await c.match('index.html') : null);
    if (hit) return hit;
    throw err;
  }
}
async function staleWhileRevalidate(req) {
  const c = await caches.open(V), hit = await c.match(req);
  const net = fetch(req).then(r => { if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone()); return r; }).catch(() => hit);
  return hit || net;
}
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (/(^|\.)(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net)$/.test(u.hostname)) {
    const f = u.pathname.split('/').pop();
    if (VENDOR[f]) { e.respondWith(caches.match(VENDOR[f]).then(m => m || fetch(r))); return; }
    return;
  }
  if (u.origin === location.origin) { e.respondWith(networkFirst(r)); return; }
  if (/(^|\.)(fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.hostname)) e.respondWith(staleWhileRevalidate(r));
});
