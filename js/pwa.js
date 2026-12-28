/* pwa.js
   Offline play and "Install app". The service worker (sw.js) only runs on a
   website (https) or localhost, not when index.html is opened as a file. */
const PWA = (() => {
  // The Android app adds this word to the browser name (see MainActivity.java).
  const app = /SnakeVerseApp/.test(navigator.userAgent);
  if (app) document.documentElement.dataset.app = 'android';
  // Copies for game portals (itch.io, CrazyGames) carry <html data-portal>.
  const portal = 'portal' in document.documentElement.dataset;
  let offer = null, listener = () => {};
  const installed = () => app || portal || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const iPhone = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); offer = e; listener(); });
  addEventListener('appinstalled', () => { offer = null; listener(); });
  if (!app && !portal && 'serviceWorker' in navigator && location.protocol.startsWith('http')) {
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch((err) => console.info('SnakeVerse: offline play is not available here.', err.message)));
  }

  async function install() {
    if (!offer) return false;
    const e = offer; offer = null;
    e.prompt();
    const { outcome } = await e.userChoice;
    listener();
    return outcome === 'accepted';
  }
  return { portal, install, installed, iPhone, get ready() { return Boolean(offer); }, onChange(fn) { listener = fn; } };
})();
