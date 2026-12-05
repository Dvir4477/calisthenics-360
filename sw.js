// Service Worker – עבודה גם בלי אינטרנט (קבצי האתר + תמונות תרגילים שכבר נצפו)
const VER = 'c360-v6';
const CORE = ['./', 'index.html', 'css/style.css?v=6', 'js/app.js?v=6', 'js/ui.js?v=6', 'js/store.js?v=6', 'js/engine.js?v=6', 'js/exercises.js?v=6', 'js/player.js?v=6', 'js/coach.js?v=6', 'js/firebase-config.js?v=6', 'manifest.webmanifest', 'icon.svg',
  ...['Jumping_Jacks','High_Knees_March','Burpee','Wall_Sit','Calf_Raises','Pike_Push_Up'].flatMap(n => [`img/ex/${n}-0.svg`, `img/ex/${n}-1.svg`])];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VER).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VER && k !== 'c360-img').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // תמונות תרגילים: cache-first
  if (url.hostname === 'raw.githubusercontent.com') {
    e.respondWith(caches.open('c360-img').then(async c => {
      const hit = await c.match(e.request);
      if (hit) return hit;
      const res = await fetch(e.request);
      if (res.ok || res.type === 'opaque') c.put(e.request, res.clone());
      return res;
    }));
    return;
  }
  // קבצי האתר: network-first (כדי לקבל עדכונים), עם גיבוי מהמטמון
  if (url.origin === location.origin) {
    e.respondWith(fetch(e.request).then(res => {
      const copy = res.clone(); caches.open(VER).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
  }
});
