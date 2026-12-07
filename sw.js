// ?뚯씪???섏젙?댁꽌 ?ㅼ떆 ?щ┫ ??踰꾩쟾 ?レ옄瑜??щ젮 二쇱꽭??
const CACHE = 'wordsnap-v1.12';
const SHELL = ['./', './index.html', './manifest.json', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];
// 湲瑗닿낵 ?쇱씠釉뚮윭由щ쭔 ?몃??먯꽌 罹먯떆 (API쨌?대씪?곕뱶 ?붿껌? ??ν븯吏 ?딆쓬)
const CDN = ['cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('wordsnap') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  const same = url.origin === location.origin;
  if (req.method !== 'GET' || (!same && !CDN.includes(url.hostname))) return;
  // 理쒖떊 ?뚯씪??癒쇱? 諛쏄퀬, ?명꽣?룹씠 ?놁쑝硫???ν빐 ???뚯씪 ?ъ슜
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(req);
      if (res.ok || res.type === 'opaque') cache.put(req, res.clone()).catch(() => {});
      return res;
    } catch (err) {
      const hit = await cache.match(req) || (req.mode === 'navigate' ? await cache.match('./index.html') : null);
      if (hit) return hit;
      throw err;
    }
  })());
});
