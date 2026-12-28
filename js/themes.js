/* themes.js
   The ten looks. A theme sets the page background, the accent colour, the
   board tiles, the wall style, the drifting background particles and the
   key of the music. effects.js and game.js do the drawing. */
const Themes = (() => {
  // sky/skyLight: page background (top, bottom) in dark and light appearance
  // tiles: the two checkerboard colours    wall: face, highlight, shade
  const list = [
    { id: 'nokia', name: 'Classic Phone Green', price: 0, bright: true, accent: '#c3d94e',
      sky: ['#26346f', '#141c40'], skyLight: ['#e3ebae', '#c5d378'], tiles: ['#b4c84a', '#aec243'], line: '#9fb33a',
      wall: ['#2c3a17', '#43562a', '#1c270d'], wallStyle: 'lcd', ambience: 'pixels', dust: '#6f82cf', music: { root: 262, scale: 'major' } },
    { id: 'dark', name: 'Dark Gaming', price: 0, accent: '#ff6b57',
      sky: ['#3a1f3d', '#170f24'], skyLight: ['#ffe0d6', '#f6b9ac'], tiles: ['#271b36', '#2c1f3d'], line: '#3a2a4f',
      wall: ['#6a4c86', '#8d6bac', '#432c59'], wallStyle: 'block', ambience: 'pixels', dust: '#8c5a94', music: { root: 220, scale: 'minor' } },
    { id: 'retro', name: 'Retro Pixel', price: 0, bright: true, accent: '#ffcf3f',
      sky: ['#1d5fae', '#123a78'], skyLight: ['#bfe3ff', '#8cc7f5'], tiles: ['#f4d9a0', '#efd092'], line: '#dcb872',
      wall: ['#c4552f', '#e67a4e', '#8d3517'], wallStyle: 'brick', ambience: 'clouds', dust: '#ffffff', music: { root: 294, scale: 'major' } },
    { id: 'jungle', name: 'Jungle', price: 100, bright: true, accent: '#ffb83d',
      sky: ['#1c5a38', '#0c3021'], skyLight: ['#cfeab0', '#9fd083'], tiles: ['#7fbf4d', '#77b646'], line: '#66a338',
      wall: ['#2d6b34', '#46914b', '#1a4722'], wallStyle: 'bush', ambience: 'leaves', dust: '#8fd05a', music: { root: 247, scale: 'major' } },
    { id: 'desert', name: 'Desert', price: 100, bright: true, accent: '#ff8a4c',
      sky: ['#a3482f', '#5a2438'], skyLight: ['#ffe2ae', '#fbbd7c'], tiles: ['#eec787', '#e8be7a'], line: '#d6a75d',
      wall: ['#a8693d', '#c98a58', '#754424'], wallStyle: 'rock', ambience: 'sand', dust: '#ffce8a', music: { root: 233, scale: 'minor' } },
    { id: 'ocean', name: 'Ocean', price: 150, accent: '#5fe3d0',
      sky: ['#0f6a93', '#07304f'], skyLight: ['#c2f0f5', '#83d3e3'], tiles: ['#12527a', '#155a85'], line: '#1f6d9b',
      wall: ['#ef7f6d', '#ffab98', '#b04f48'], wallStyle: 'bush', ambience: 'bubbles', dust: '#a4ecff', music: { root: 262, scale: 'minor' } },
    { id: 'neon', name: 'Neon Cyberpunk', price: 250, accent: '#ff4fc3',
      sky: ['#42127a', '#120538'], skyLight: ['#ffd3f1', '#c9b8ff'], tiles: ['#170a3b', '#1b0d44'], line: '#4a2596',
      wall: ['#122a5c', '#33e6ff', '#0a1638'], wallStyle: 'neon', ambience: 'rain', dust: '#33e6ff', music: { root: 220, scale: 'minor' } },
    { id: 'ice', name: 'Ice World', price: 250, bright: true, accent: '#7fdcff',
      sky: ['#2f6da3', '#17365f'], skyLight: ['#effaff', '#bfe4f7'], tiles: ['#dff2fa', '#d4ecf7'], line: '#b9dcec',
      wall: ['#6fb4dc', '#b4e2f7', '#3f82b0'], wallStyle: 'crystal', ambience: 'snow', dust: '#ffffff', music: { root: 330, scale: 'major' } },
    { id: 'fire', name: 'Fire World', price: 300, accent: '#ffa22e',
      sky: ['#8c1f16', '#33080f'], skyLight: ['#ffd9a8', '#ff9f6e'], tiles: ['#3a1416', '#42181a'], line: '#5c2220',
      wall: ['#2a1a1c', '#ff6a1f', '#160c0e'], wallStyle: 'lava', ambience: 'embers', dust: '#ff9c3a', music: { root: 196, scale: 'minor' } },
    { id: 'space', name: 'Space Galaxy', price: 400, accent: '#b69bff',
      sky: ['#2a1b63', '#0b0826'], skyLight: ['#e2d9ff', '#b9acf2'], tiles: ['#14103a', '#181343'], line: '#2a2262',
      wall: ['#5b5880', '#8a87b3', '#38355a'], wallStyle: 'rock', ambience: 'stars', dust: '#ffffff', music: { root: 208, scale: 'minor' } },
  ];
  const byId = Object.fromEntries(list.map((t) => [t.id, t]));
  const get = (id) => byId[id] || list[0];
  const current = () => get(Store.state.themes.selected);

  // Hands the theme's colours to the CSS as variables.
  function apply() {
    const theme = current(), light = Settings.get('colorMode') === 'light';
    const sky = light ? theme.skyLight : theme.sky, root = document.documentElement;
    root.dataset.mode = light ? 'light' : 'dark';
    root.style.setProperty('--sky-top', sky[0]);
    root.style.setProperty('--sky-bottom', sky[1]);
    root.style.setProperty('--accent', theme.accent);
    root.style.setProperty('--tile', theme.tiles[0]);
    const meta = document.querySelector('meta[name=theme-color]');
    if (meta) meta.content = sky[0];
  }

  /* ---- Drawing one wall block at pixel x,y with size s ---- */
  function drawWall(ctx, theme, x, y, s, seed) {
    const [face, high, low] = theme.wall, u = s / 8;
    const box = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + a * u, y + b * u, w * u + 0.5, h * u + 0.5); };
    const circle = (c, a, b, r) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + a * u, y + b * u, r * u, 0, 7); ctx.fill(); };
    switch (theme.wallStyle) {
      case 'lcd':
        box(face, 0.4, 0.4, 7.2, 7.2); box(theme.tiles[0], 1.6, 1.6, 4.8, 4.8); box(face, 2.5, 2.5, 3, 3); break;
      case 'brick':
        box(low, 0, 0, 8, 8); box(face, 0, 0.3, 3.7, 3.4); box(face, 4.3, 0.3, 3.7, 3.4); box(face, 0, 4.3, 1.7, 3.4);
        box(face, 2.3, 4.3, 3.6, 3.4); box(face, 6.4, 4.3, 1.6, 3.4); box(high, 0, 0.3, 3.7, 0.7); box(high, 4.3, 0.3, 3.7, 0.7); box(high, 2.3, 4.3, 3.6, 0.7); break;
      case 'bush':
        circle(low, 4, 4.3, 4.2); circle(face, 2.6, 3, 2.5); circle(face, 5.6, 3.2, 2.4); circle(face, 4, 5.4, 2.5);
        circle(high, 2.4, 2.4, 1); circle(high, 5.6, 2.8, 0.9); circle(high, 3.8, 5, 0.9); break;
      case 'rock':
        ctx.fillStyle = low; ctx.beginPath(); ctx.roundRect(x + u * 0.2, y + u * 0.4, 7.6 * u, 7.4 * u, 2 * u); ctx.fill();
        ctx.fillStyle = face; ctx.beginPath(); ctx.roundRect(x + u * 0.2, y + u * 0.2, 7.6 * u, 6.6 * u, 2.2 * u); ctx.fill();
        circle(high, 2.6 + seed % 2, 2.4, 1.1); circle(low, 5.4 - seed % 2, 4.8, 0.7); break;
      case 'neon':
        box(face, 0.6, 0.6, 6.8, 6.8); ctx.strokeStyle = high; ctx.lineWidth = Math.max(1, u * 0.7);
        ctx.strokeRect(x + u, y + u, 6 * u, 6 * u); ctx.globalAlpha = 0.25; box(high, 0, 0, 8, 8); ctx.globalAlpha = 1; break;
      case 'crystal':
        box(low, 0, 0, 8, 8); ctx.fillStyle = face; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 8 * u, y); ctx.lineTo(x, y + 8 * u); ctx.fill();
        ctx.fillStyle = high; ctx.beginPath(); ctx.moveTo(x + u, y + u); ctx.lineTo(x + 5 * u, y + u); ctx.lineTo(x + u, y + 5 * u); ctx.fill(); break;
      case 'lava':
        box(face, 0, 0, 8, 8); ctx.strokeStyle = high; ctx.lineWidth = Math.max(1, u * 0.8); ctx.beginPath();
        if (seed % 2) { ctx.moveTo(x, y + 3 * u); ctx.lineTo(x + 3 * u, y + 4.5 * u); ctx.lineTo(x + 5 * u, y + 2 * u); ctx.lineTo(x + 8 * u, y + 5 * u); }
        else { ctx.moveTo(x + 2 * u, y); ctx.lineTo(x + 4 * u, y + 4 * u); ctx.lineTo(x + 3 * u, y + 8 * u); }
        ctx.stroke(); break;
      default:
        box(low, 0, 0, 8, 8); box(face, 0, 0, 7.2, 7.2); box(high, 0.6, 0.6, 5.8, 1);
    }
  }

  return { list, get, current, apply, drawWall };
})();
