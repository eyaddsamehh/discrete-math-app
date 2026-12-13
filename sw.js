const V = 'dm-course-v4';
const SHELL = ['./', './index.html', './manifest.webmanifest', './core.js', './boot.js', './ch1.js', './ch2.js', './ch3.js', './ch4.js', './ch5.js', './ch6.js', './ch7.js', './ch8.js', './ch9.js', './data.js', './study.js', './extra.js', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== 'dm-state').map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    // app files: network first so updates arrive, cache as offline fallback
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(V).then(x => x.put(req, c)); return r; }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
  } else if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    // fonts: cache first
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(n => { const c = n.clone(); caches.open(V).then(x => x.put(req, c)); return n; }).catch(() => new Response('', { status: 504 }))));
  }
});

// daily study reminder (Android Chrome, installed app): the page keeps a small state file in the 'dm-state' cache
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
self.addEventListener('periodicsync', e => {
  if (e.tag !== 'dm-remind') return;
  e.waitUntil(caches.open('dm-state').then(c => c.match('./__state.json').then(r => r ? r.json() : null).then(st => {
    if (!st || !st.remind || st.studied === today() || st.last === today()) return;
    const [h, m] = st.remind.split(':').map(Number), now = new Date();
    if (now.getHours() * 60 + now.getMinutes() < h * 60 + m) return;
    st.last = today();
    return c.put('./__state.json', new Response(JSON.stringify(st))).then(() => self.registration.showNotification(`${st.name ? st.name + ', time' : 'Time'} to study Discrete Math`, { body: st.due ? `${st.due} flashcards are due.` : 'Keep your streak going with one lesson.', icon: 'icons/icon-192.png', tag: 'dm-remind' }));
  })));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => { const w = ws.find(x => 'focus' in x); return w ? w.focus() : clients.openWindow('./index.html#home'); }));
});
