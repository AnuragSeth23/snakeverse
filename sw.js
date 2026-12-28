/* sw.js: lets SnakeVerse open without internet.
   Online it always asks the website first, so players get your newest version
   by themselves. If the network fails or takes over 3 seconds, the saved copy is used.
   When you add a new file to the game, add its name to FILES too. */
const CACHE = 'snakeverse-v2';
const FILES = [
  './', 'index.html', 'privacy.html', '404.html', 'manifest.webmanifest',
  'css/style.css', 'css/game.css', 'css/extras.css', 'css/responsive.css', 'css/pages.css',
  'js/storage.js', 'js/settings.js', 'js/i18n.js', 'js/icons.js', 'js/themes.js', 'js/audio.js', 'js/boards.js', 'js/skins.js', 'js/snake.js', 'js/food.js', 'js/effects.js',
  'js/progress.js', 'js/boss.js', 'js/game.js', 'js/controls.js', 'js/achievements.js', 'js/leaderboard.js', 'js/statistics.js', 'js/screens.js', 'js/splash.js', 'js/pwa.js', 'js/app.js',
  'assets/fonts/jersey-10.woff2', 'assets/fonts/rubik.woff2', 'assets/icons/icon.svg', 'assets/icons/icon-192.png', 'assets/icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('snakeverse-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  const network = fetch(request).then((reply) => {
    if (reply.ok && reply.type === 'basic') { const copy = reply.clone(); e.waitUntil(caches.open(CACHE).then((cache) => cache.put(request, copy))); }
    return reply;
  });
  const saved = () => caches.match(request, { ignoreSearch: true });
  const slow = new Promise((resolve) => { setTimeout(resolve, 3000); }).then(saved).then((copy) => copy || network);
  e.respondWith(Promise.race([network, slow]).catch(async () => (await saved()) || (request.mode === 'navigate' ? caches.match('index.html') : Response.error())));
});
