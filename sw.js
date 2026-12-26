// Service worker: internet dulu, simpanan fail hanya bila tiada internet.
// Sebab tu pemain sentiasa dapat versi terbaru. Simpanan permainan (localStorage) tidak disentuh di sini.
const STOR = 'malam-jumaat-fail';
const FAIL = ['./', 'gaya.css', 'hantu.js', 'dunia.js', 'cerita.js', 'bekas.js', 'lagu.js', 'game.js', 'tiga.js', 'pasang.js',
  'three/three.module.js', 'three/three.core.js', 'manifest.webmanifest', 'ikon/ikon-192.png'];

self.addEventListener('install', ev => {
  self.skipWaiting();
  ev.waitUntil(caches.open(STOR).then(c => c.addAll(FAIL.map(f => new Request(f, { cache: 'no-cache' })))));
});
self.addEventListener('activate', ev => ev.waitUntil(self.clients.claim()));

const kunci = url => { const u = new URL(url); u.search = u.hash = ''; u.pathname = u.pathname.replace(/index\.html$/, ''); return u.href; };

// GitHub Pages benarkan fail disimpan 10 minit. Tukar kepada no-cache, kalau tidak pelayar guna salinan memori dan pemain dapat versi lama.
function segar(r) {
  if (!r.ok) return r;
  const h = new Headers(r.headers); h.set('Cache-Control', 'no-cache'); h.delete('Content-Encoding'); h.delete('Content-Length');
  return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h });
}
async function internetDulu(ev) {
  const c = await caches.open(STOR), k = kunci(ev.request.url);
  try {
    const r = segar(await fetch(ev.request.url, { cache: 'no-cache' })); // tanya pelayan setiap kali, jangan guna salinan pelayar
    if (r.ok) { ev.waitUntil(c.put(k, r.clone()).catch(() => {})); return r; }
    return (r.status >= 500 && await c.match(k)) || r;
  } catch (e) {
    const s = await c.match(k); if (s) return s; throw e;
  }
}
async function fon(ev) {
  const c = await caches.open(STOR), s = await c.match(ev.request); if (s) return s;
  const r = await fetch(ev.request); if (r.ok || r.type === 'opaque') ev.waitUntil(c.put(ev.request, r.clone()).catch(() => {}));
  return r;
}
self.addEventListener('fetch', ev => {
  if (ev.request.method !== 'GET') return;
  const u = new URL(ev.request.url);
  if (u.origin === location.origin) ev.respondWith(internetDulu(ev));
  else if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) ev.respondWith(fon(ev));
});
