/* splash.js
   The opening screen. It runs once when the app opens. Its snake is drawn
   with the same code as the game (SnakeArt), so there is no video or image.
   Splash.run(done) calls done() when the menu should appear. */
const Splash = (() => {
  const LENGTH = 2700, FADE = 420;          // milliseconds

  function run(done) {
    const el = document.getElementById('splash');
    // The privacy and 404 pages link back with #menu: no need to watch it again.
    const back = location.hash === '#menu';
    if (back) { try { history.replaceState(null, '', location.pathname + location.search); } catch (err) { /* opened as a file */ } }
    if (!el || back) { if (el) el.remove(); done(); return; }

    const calm = !Settings.get('animation') || matchMedia('(prefers-reduced-motion: reduce)').matches;
    let finished = false, frame = 0;
    const timer = setTimeout(finish, calm ? 2000 : LENGTH);

    function finish() {
      if (finished) return;
      finished = true;
      clearTimeout(timer); removeEventListener('keydown', onKey, true);
      el.classList.add('leaving');
      el.style.pointerEvents = 'none';
      done();
      setTimeout(() => { cancelAnimationFrame(frame); el.remove(); }, calm ? 0 : FADE);
    }
    function onKey(e) { if (['Escape', 'Enter', 'Space'].includes(e.code)) { e.preventDefault(); e.stopPropagation(); finish(); } }
    addEventListener('keydown', onKey, true);
    document.getElementById('splashSkip').addEventListener('click', finish);
    el.classList.add(calm ? 'calm' : 'go');

    // A snake crosses under the name and eats the apple at the end.
    const canvas = document.getElementById('splashSnake'), c = canvas.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    const s = Math.min(34, Math.max(20, w / 22)), n = 13, begin = performance.now(), appleX = w - s * 1.6;
    const yAt = (x) => h / 2 + Math.sin(x / s * 0.55) * h * 0.2;
    const skin = Skins.get('greenCobra');
    (function paint(now) {
      const time = (now - begin) / 1000, k = calm ? 1 : Math.min(1, Math.max(0, (time - 0.25) / 1.9));
      const headX = -s + (appleX + s) * (1 - (1 - k) ** 1.6), eaten = headX > appleX - s * 0.6;
      const stamps = [], path = [];
      for (let i = 0; i < n; i++) {
        const x = headX - i * s * 0.92, y = yAt(x);
        stamps.push({ x, y, a: Math.atan2(yAt(x + 2) - y, 2), i }); path.push([x, y, i]);
      }
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
      if (!eaten) Foods.draw(c, { type: 'apple', x: 0, age: 1 }, appleX, yAt(appleX), s, time, true);
      SnakeArt.draw(c, { paths: [path], stamps, n }, s, skin, time, { bright: false, stage: 2 }, { open: eaten ? 0 : Math.max(0, 1 - (appleX - headX) / (s * 3)), blink: false, dead: false });
      if (eaten) el.classList.add('eaten');
      if (!calm && el.isConnected) frame = requestAnimationFrame(paint);
    })(begin);
  }
  return { run };
})();
