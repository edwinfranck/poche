// Poche : garde l'app sur le téléphone pour qu'elle s'ouvre sans internet.
// Monter le numéro de version à chaque mise en ligne du site.
const CACHE = 'poche-v4';
const SHELL = './';
const FILES = [
  './', 'manifest.webmanifest',
  'icon-192.png', 'icon-512.png', 'apple-touch-icon.png',
  'fonts/outfit-latin.woff2', 'fonts/outfit-latin-ext.woff2'
];

// Chaque fichier est gardé séparément : si l'un manque ou répond de travers,
// l'installation continue quand même. Avec un seul addAll, le moindre raté
// empêchait le service worker de s'activer, et il n'y avait plus de hors-ligne du tout.
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(FILES.map(f => c.add(new Request(f, {cache: 'reload'})).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

// Réseau d'abord, mais sans s'éterniser : avec du réseau présent mais muet,
// une requête peut pendre une minute et l'app paraît cassée.
function reseau(req, ms) {
  return new Promise((ok, ko) => {
    const t = setTimeout(() => ko(new Error('trop lent')), ms);
    fetch(req).then(r => { clearTimeout(t); ok(r); }, e => { clearTimeout(t); ko(e); });
  });
}

async function page(req) {
  try {
    const res = await reseau(req, 3000);
    if (res.ok && !res.redirected) {
      const c = await caches.open(CACHE);
      c.put(SHELL, res.clone());
    }
    return res;
  } catch (e) {
    return (await caches.match(SHELL)) || (await caches.match('index.html')) ||
      new Response('<!doctype html><meta charset=utf-8><p>Poche n\'est pas encore gardé hors connexion. Rouvre-le une fois avec du réseau.',
        {headers: {'Content-Type': 'text/html; charset=utf-8'}, status: 503});
  }
}

async function fichier(req) {
  const hit = await caches.match(req);
  if (hit) return hit;
  try {
    const res = await fetch(req);
    if (res.ok || res.type === 'opaque') {
      const c = await caches.open(CACHE);
      c.put(req, res.clone());
    }
    return res;
  } catch (e) {
    return new Response('', {status: 504, statusText: 'hors connexion'});
  }
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith(req.mode === 'navigate' ? page(req) : fichier(req));
});
