/* skins.js
   The snakes. Each one has its own body colours, pattern, head and
   animation. All drawing here uses "cell units": 1 = one board square,
   the head faces right, and (0,0) is the middle of the piece being drawn.
   snake.js works out where each piece goes and calls these functions. */
const Skins = (() => {
  const TAU = Math.PI * 2;
  const wave = (t, speed, offset = 0) => Math.sin(t * speed + offset);

  /* ---- Small drawing helpers ---- */
  const oval = (c, color, x, y, rx, ry = rx, turn = 0) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, turn, 0, TAU); c.fill(); };
  const poly = (c, color, ...p) => { c.fillStyle = color; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); };
  const line = (c, color, width, ...p) => { c.strokeStyle = color; c.lineWidth = width; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
  const box = (c, color, x, y, w, h, r = 0.08) => { c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  const both = (fn) => { fn(-1); fn(1); };          // draws the same thing on each side
  const mix = (a, b, k) => {                        // blends two #rrggbb colours
    const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
    const ch = (s) => Math.round(((A >> s) & 255) * (1 - k) + ((B >> s) & 255) * k);
    return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
  };
  const cycle = (colors, k) => {                    // walks smoothly through a colour list
    const f = ((k % 1) + 1) % 1 * colors.length, i = Math.floor(f);
    return mix(colors[i], colors[(i + 1) % colors.length], f - i);
  };

  function eyes(c, h, { x = 0.14, y = 0.22, r = 0.12, white = '#fff', pupil = '#111', slit = false } = {}) {
    both((k) => {
      if (h.dead) { line(c, pupil, 0.06, x - 0.09, k * y - 0.09, x + 0.09, k * y + 0.09); line(c, pupil, 0.06, x - 0.09, k * y + 0.09, x + 0.09, k * y - 0.09); return; }
      if (h.blink) { line(c, pupil, 0.05, x, k * y - r, x, k * y + r); return; }
      oval(c, white, x, k * y, r, r);
      if (slit) oval(c, pupil, x + 0.02, k * y, r * 0.85, r * 0.3); else oval(c, pupil, x + r * 0.35, k * y, r * 0.55);
    });
  }

  function tongue(c, t, color = '#e8304f') {
    const out = Math.max(0, wave(t, 5)) * 0.35;
    if (out < 0.05) return;
    line(c, color, 0.06, 0.4, 0, 0.45 + out, 0);
    line(c, color, 0.045, 0.45 + out, 0, 0.57 + out, 0.09);
    line(c, color, 0.045, 0.45 + out, 0, 0.57 + out, -0.09);
  }

  // The usual head: an oval that splits into jaws as food gets close.
  function skull(c, h, color, edge, rx = 0.5, ry = 0.44) {
    const open = h.open * 0.5;
    if (open > 0.03) {
      oval(c, '#7a1230', 0.08, 0, rx * 0.8, ry * 0.8);
      both((k) => {
        c.save(); c.rotate(k * open);
        c.fillStyle = color; c.strokeStyle = edge; c.lineWidth = 0.05;
        c.beginPath(); c.ellipse(0, 0, rx, ry, 0, k > 0 ? 0 : Math.PI, k > 0 ? Math.PI : TAU); c.closePath(); c.fill(); c.stroke();
        c.restore();
      });
    } else {
      oval(c, edge, 0, 0, rx + 0.04, ry + 0.04); oval(c, color, 0, 0, rx, ry);
    }
  }

  /* ---- "My Snake": the player picks the colours, pattern and eyes ---- */
  const patterns = {
    plain: () => {},
    stripes: (c, i, k) => { box(c, k, -0.13, -0.3, 0.24, 0.6, 0.06); },
    spots: (c, i, k) => { oval(c, k, 0, i % 2 ? 0.14 : -0.14, 0.13); },
    diamonds: (c, i, k) => { poly(c, k, 0.32, 0, 0, 0.22, -0.32, 0, 0, -0.22); },
    bands: (c, i, k) => { if (i % 3 === 0) box(c, k, -0.48, -0.36, 0.96, 0.72, 0.05); },
    zigzag: (c, i, k) => { const e = i % 2 ? 1 : -1; line(c, k, 0.13, -0.5, -0.16 * e, 0.5, 0.16 * e); },
  };
  const eyeStyles = {
    round: (c, h) => eyes(c, h), big: (c, h) => eyes(c, h, { r: 0.19, y: 0.21 }), slit: (c, h) => eyes(c, h, { white: '#ffe65c', slit: true }),
    sleepy: (c, h, body) => { eyes(c, h, { r: 0.15 }); if (!h.dead) both((k) => box(c, mix(body, '#000000', 0.3), -0.04, k * 0.22 - 0.17, 0.15, 0.34, 0.04)); },
    angry: (c, h) => { eyes(c, h, { r: 0.14, white: '#ffd0c4', pupil: '#a11414' }); if (!h.dead) both((k) => line(c, '#1a1020', 0.08, 0.32, k * 0.08, 0.02, k * 0.36)); },
    robot: (c, h) => { if (h.dead) return eyes(c, h); both((k) => box(c, h.blink ? '#1d6b4a' : '#5dffb0', 0.06, k * 0.22 - 0.09, 0.18, 0.18, 0.03)); },
  };
  const mine = () => Store.state.custom;
  const custom = {
    id: 'custom', name: 'My Snake', unlock: { free: true }, about: 'Your own colours, pattern and eyes.',
    color: () => mine().body, edge: () => mix(mine().body, '#000000', 0.55),
    stamp: (c, i) => (patterns[mine().pattern] || patterns.plain)(c, i, mine().accent),
    head(c, t, h) { const { body, eyes: style } = mine(); tongue(c, t); skull(c, h, mix(body, '#ffffff', 0.14), mix(body, '#000000', 0.55)); (eyeStyles[style] || eyeStyles.round)(c, h, body); },
  };

  const list = [
    custom,
    { id: 'classic', name: 'Classic Pixel Snake', unlock: { free: true }, blocks: true,
      about: 'Square pixels, straight from the old phone.',
      ink: (env) => (env.bright ? '#1f2b10' : '#c3d94e'),
      block(c, i, n, t, env) { const g = i === n - 1 && n > 3 ? 0.2 : 0.05; box(c, this.ink(env), -0.5 + g, -0.5 + g, 1 - 2 * g, 1 - 2 * g, 0); },
      head(c, t, h, env) {
        box(c, this.ink(env), -0.48, -0.48, 0.96, 0.96, 0);
        const paper = env.bright ? '#c3d94e' : '#1f2b10';
        both((k) => box(c, paper, 0.02, k * 0.24 - 0.1, 0.2, h.blink ? 0.06 : 0.2, 0));
        if (h.open > 0.3) box(c, paper, 0.28, -0.12, 0.22, 0.24, 0);
      } },

    { id: 'greenCobra', name: 'Green Cobra', unlock: { free: true },
      about: 'Diamond back, flared hood, quick tongue.',
      color: (i) => (i % 2 ? '#3f9b3c' : '#48a944'), edge: '#1f5a27',
      stamp(c, i) { if (i % 2 === 0) poly(c, '#d6e86a', 0.3, 0, 0, 0.2, -0.3, 0, 0, -0.2); else both((k) => oval(c, '#256b2c', 0, k * 0.24, 0.07)); },
      head(c, t, h) {
        const flare = 0.56 + 0.05 * wave(t, 3);
        oval(c, '#1f5a27', -0.38, 0, 0.46, flare + 0.04); oval(c, '#48a944', -0.38, 0, 0.42, flare);
        both((k) => oval(c, '#d6e86a', -0.4, k * 0.3, 0.17, 0.11, k * 0.5));
        tongue(c, t); skull(c, h, '#55b94d', '#1f5a27', 0.46, 0.36); eyes(c, h, { white: '#ffe65c', slit: true });
      } },

    { id: 'cartoon', name: 'Cartoon Snake', unlock: { coins: 100 },
      about: 'Big eyes, rosy cheeks, bouncy belly.',
      width: (i, n, t) => 0.82 + 0.07 * wave(t, 6, -i * 0.9),
      color: () => '#ff9d3c', edge: '#7a3510',
      stamp(c, i) { oval(c, '#ffd38a', 0, 0, 0.2, 0.26); if (i % 3 === 0) both((k) => oval(c, '#f0702b', 0, k * 0.3, 0.07)); },
      head(c, t, h) {
        c.save(); c.scale(1 + 0.04 * wave(t, 6), 1 - 0.04 * wave(t, 6));
        skull(c, h, '#ffab4d', '#7a3510', 0.58, 0.54);
        both((k) => oval(c, '#ff7e7e', 0.1, k * 0.44, 0.1, 0.07));
        eyes(c, h, { x: 0.12, y: 0.21, r: 0.2 });
        if (!h.open) { c.strokeStyle = '#7a3510'; c.lineWidth = 0.05; c.beginPath(); c.arc(0.3, 0, 0.17, -0.9, 0.9); c.stroke(); }
        c.restore();
      } },

    { id: 'kingCobra', name: 'King Cobra', unlock: { coins: 150 },
      about: 'Cream bands and a hood with eye marks.',
      color: (i) => (i % 4 === 0 ? '#e9d6a4' : '#5b3a24'), edge: '#24140c',
      stamp(c, i) { if (i % 4) line(c, '#8a5d3a', 0.07, -0.15, -0.28, 0.12, 0, -0.15, 0.28); },
      head(c, t, h) {
        const flare = 0.7 + 0.07 * wave(t, 2.4);
        oval(c, '#24140c', -0.45, 0, 0.55, flare + 0.05); oval(c, '#6b452b', -0.45, 0, 0.5, flare);
        both((k) => { oval(c, '#e9d6a4', -0.48, k * 0.36, 0.17); oval(c, '#24140c', -0.48, k * 0.36, 0.1); oval(c, '#e2a83a', -0.45, k * 0.36, 0.04); });
        tongue(c, t); skull(c, h, '#6b452b', '#24140c', 0.48, 0.34);
        poly(c, '#e9d6a4', 0.18, 0, -0.12, 0.13, -0.3, 0, -0.12, -0.13); eyes(c, h, { x: 0.16, y: 0.2, r: 0.1, white: '#ff9a2e', slit: true });
      } },

    { id: 'neon', name: 'Neon Snake', unlock: { coins: 250 },
      about: 'A glass tube of light that shifts from pink to cyan.',
      width: () => 0.42, glow: (i, n, t) => cycle(['#ff2fb0', '#22e4ff', '#a24bff'], i * 0.03 - t * 0.25), glowWidth: 0.95,
      color: (i, n, t) => mix('#ffffff', '#ff8fe0', 0.35 + 0.3 * wave(t, 5, -i * 0.5)), edge: (i, n, t) => cycle(['#ff2fb0', '#22e4ff', '#a24bff'], i * 0.03 - t * 0.25), edgeWidth: 0.2,
      head(c, t, h) {
        const glow = cycle(['#ff2fb0', '#22e4ff', '#a24bff'], -t * 0.25);
        c.globalAlpha = 0.3; oval(c, glow, 0, 0, 0.72); c.globalAlpha = 1;
        poly(c, glow, 0.58, 0, 0.1, 0.44, -0.44, 0.3, -0.44, -0.3, 0.1, -0.44); poly(c, '#1a0836', 0.4, 0, 0.05, 0.3, -0.3, 0.2, -0.3, -0.2, 0.05, -0.3);
        if (h.dead) eyes(c, h, { pupil: '#fff' }); else both((k) => line(c, '#fff', h.blink ? 0.03 : 0.09, 0.2, k * 0.07, -0.02, k * 0.18));
        if (h.open > 0.2) oval(c, '#fff', 0.42, 0, 0.1 * h.open + 0.04);
      } },

    { id: 'fire', name: 'Fire Snake', unlock: { coins: 300 },
      about: 'Flames roll down its back as it moves.',
      color: (i, n, t) => cycle(['#fff07a', '#ffb52b', '#ff6a1f', '#d92a17', '#ff6a1f', '#ffb52b'], i * 0.07 - t * 0.7), edge: '#8f1a10',
      under(c, i, n, t) {
        both((k) => { const f = 0.62 + 0.18 * wave(t, 13, i * 2.1 + k); poly(c, i % 2 ? '#ff7a1f' : '#ffb52b', 0.25, k * 0.2, -0.05 - f * 0.3, k * f, -0.3, k * 0.2); });
      },
      head(c, t, h) {
        for (let j = 0; j < 5; j++) { const a = Math.PI * (0.6 + j * 0.2), f = 0.8 + 0.15 * wave(t, 14, j * 1.7); poly(c, j % 2 ? '#ffd23f' : '#ff6a1f', Math.cos(a - 0.3) * 0.4, Math.sin(a - 0.3) * 0.4, Math.cos(a) * f, Math.sin(a) * f, Math.cos(a + 0.3) * 0.4, Math.sin(a + 0.3) * 0.4); }
        skull(c, h, '#ff8a2a', '#8f1a10', 0.5, 0.42); poly(c, '#ffe169', 0.3, 0, -0.1, 0.14, -0.42, 0, -0.1, -0.14);
        eyes(c, h, { white: '#fffbd1', pupil: '#8f1a10', r: 0.12, slit: true });
      } },

    { id: 'ice', name: 'Ice Snake', unlock: { coins: 300 },
      about: 'Frost crystals and icicle spikes.',
      color: (i, n, t) => mix('#8fd8f5', '#e6faff', 0.5 + 0.5 * wave(t, 2, -i * 0.6)), edge: '#3a86b8',
      under(c, i) { if (i % 2) both((k) => poly(c, '#d9f6ff', 0.16, k * 0.3, 0, k * 0.68, -0.16, k * 0.3)); },
      stamp(c, i, n, t) {
        if (i % 3) return;
        c.rotate(t * 0.6 + i);
        for (let j = 0; j < 3; j++) { c.rotate(Math.PI / 3); line(c, '#3a86b8', 0.05, -0.24, 0, 0.24, 0); }
      },
      head(c, t, h) {
        both((k) => { poly(c, '#d9f6ff', -0.1, k * 0.3, -0.5, k * 0.72, -0.4, k * 0.2); poly(c, '#b6e9fb', -0.3, k * 0.12, -0.78, k * 0.34, -0.45, 0); });
        const o = h.open * 0.18;
        poly(c, '#3a86b8', 0.6, -o, 0.12, 0.48, -0.46, 0.34, -0.46, -0.34, 0.12, -0.48); poly(c, '#c9f0fd', 0.52, -o, 0.1, 0.41, -0.4, 0.28, -0.4, -0.28, 0.1, -0.41);
        poly(c, '#fff', 0.45, 0, 0.08, 0.12, -0.36, 0, 0.08, -0.34); eyes(c, h, { white: '#fff', pupil: '#14507a', r: 0.11 });
      } },

    { id: 'robot', name: 'Robot Snake', unlock: { coins: 400 },
      about: 'Steel plates with running lights.',
      width: () => 0.34, color: () => '#4b5566', edge: '#262d38',
      stamp(c, i, n, t) {
        box(c, '#262d38', -0.4, -0.42, 0.8, 0.84, 0.12); box(c, i % 2 ? '#9aa8ba' : '#b5c1d0', -0.35, -0.37, 0.7, 0.74, 0.1); box(c, '#dbe3ec', -0.35, -0.37, 0.7, 0.12, 0.06);
        both((k) => oval(c, '#4b5566', -0.23, k * 0.24, 0.045));
        const lit = Math.floor(t * 8) % 6 === i % 6; box(c, lit ? '#5dffb0' : '#1d6b4a', -0.05, -0.13, 0.22, 0.26, 0.05);
      },
      head(c, t, h) {
        line(c, '#4b5566', 0.06, -0.3, 0, -0.55, 0.5); oval(c, wave(t, 7) > 0 ? '#ff4d4d' : '#7a1f1f', -0.55, 0.5, 0.1);
        box(c, '#262d38', -0.5, -0.5, 1, 1, 0.16); box(c, '#c4cfdb', -0.44, -0.44, 0.88, 0.88, 0.13);
        box(c, '#141a22', 0.02, -0.36, 0.3, 0.72, 0.08);
        if (h.dead) eyes(c, h, { x: 0.17, y: 0.18, pupil: '#ff4d4d' }); else { const y = h.blink ? 0 : 0.22 * wave(t, 3.5); box(c, '#5dffb0', 0.09, y - 0.12, 0.16, 0.24, 0.05); }
        const o = h.open * 0.22; both((k) => box(c, '#4b5566', 0.4, k * (0.16 + o) - 0.08, 0.2, 0.16, 0.03));
      } },

    { id: 'rainbow', name: 'Rainbow Snake', unlock: { coins: 500 },
      about: 'Every colour, always moving.',
      color: (i, n, t) => `hsl(${(i * 22 - t * 120) % 360} 90% 60%)`, edge: (i, n, t) => `hsl(${(i * 22 - t * 120) % 360} 70% 32%)`,
      stamp(c, i, n, t) { c.globalAlpha = 0.6; oval(c, '#fff', 0, -0.2, 0.2, 0.06); c.globalAlpha = 1; },
      head(c, t, h) {
        const hue = -t * 120;
        for (let j = 0; j < 7; j++) { c.save(); c.rotate(Math.PI * (0.62 + j * 0.126)); oval(c, `hsl(${j * 51} 95% 62%)`, 0.56, 0, 0.2, 0.1); c.restore(); }
        skull(c, h, `hsl(${hue % 360} 90% 66%)`, `hsl(${hue % 360} 70% 32%)`); eyes(c, h, { r: 0.15 });
      } },

    { id: 'electric', name: 'Electric Snake', unlock: { coins: 500 },
      about: 'Lightning jumps from scale to scale.',
      color: () => '#1b2b7a', edge: (i, n, t) => (wave(t, 23, i * 5) > 0.75 ? '#fff' : '#ffe53b'), edgeWidth: 0.08,
      stamp(c, i, n, t) {
        const j = (k) => 0.24 * Math.sin(Math.floor(t * 14) * 12.9 + i * 78.2 + k * 37.7);
        line(c, '#ffe53b', 0.1, -0.5, 0, -0.2, j(1), 0.08, j(2), 0.5, 0); line(c, '#fff', 0.04, -0.5, 0, -0.2, j(1), 0.08, j(2), 0.5, 0);
      },
      head(c, t, h) {
        both((k) => { const j = 0.08 * Math.sin(Math.floor(t * 14) * 9.1 + k); line(c, '#ffe53b', 0.07, -0.2, k * 0.35, -0.42, k * 0.5 + j, -0.4, k * 0.66, -0.7, k * 0.8 + j); });
        skull(c, h, '#2540ad', '#ffe53b', 0.5, 0.42); poly(c, '#ffe53b', -0.02, -0.06, -0.38, 0.12, -0.2, 0.02, -0.42, 0.02, -0.08, -0.14, -0.2, -0.04);
        eyes(c, h, { white: '#d9f4ff', pupil: '#0c1a5c' });
      } },

    { id: 'golden', name: 'Golden Snake', unlock: { coins: 800 },
      about: 'Polished scales and a small crown.',
      color: (i, n, t) => { const k = ((i * 0.09 - t * 0.9) % 1 + 1) % 1; return k < 0.14 ? '#fffbe0' : i % 2 ? '#f0b323' : '#ffc93d'; }, edge: '#8a5a08',
      stamp(c) { c.strokeStyle = '#b07a12'; c.lineWidth = 0.05; both((k) => { c.beginPath(); c.arc(0, k * 0.17, 0.17, Math.PI * 0.5, Math.PI * 1.5); c.stroke(); }); },
      head(c, t, h) {
        skull(c, h, '#ffd04a', '#8a5a08'); eyes(c, h, { white: '#fff', pupil: '#5c3a00' });
        poly(c, '#8a5a08', -0.16, -0.36, -0.16, 0.36, -0.66, 0.42, -0.44, 0.18, -0.74, 0, -0.44, -0.18, -0.66, -0.42);
        poly(c, '#ffe88a', -0.2, -0.3, -0.2, 0.3, -0.56, 0.34, -0.38, 0.15, -0.64, 0, -0.38, -0.15, -0.56, -0.34); oval(c, '#e8304f', -0.29, 0, 0.07);
      } },

    { id: 'galaxy', name: 'Galaxy Snake', unlock: { coins: 1000 },
      about: 'Stars drift inside it. The head wears a ring.',
      color: (i, n, t) => cycle(['#2b1a6b', '#6a2a9c', '#c23f9a', '#3a49c4'], i * 0.05 - t * 0.08), edge: '#120a38',
      stamp(c, i, n, t) {
        for (let j = 0; j < 3; j++) { const x = Math.sin(i * 12.9 + j * 4.1) * 0.35, y = Math.sin(i * 7.7 + j * 9.3) * 0.28, r = 0.03 + 0.04 * Math.max(0, wave(t, 3, i * 3 + j * 2)); oval(c, j ? '#fff' : '#ffe9a8', x, y, r); }
      },
      head(c, t, h) {
        c.save(); c.rotate(-0.5); c.strokeStyle = '#ffc7f0'; c.lineWidth = 0.08; c.beginPath(); c.ellipse(-0.05, 0, 0.8, 0.24, 0, Math.PI, TAU); c.stroke(); c.restore();
        skull(c, h, '#7a35b5', '#120a38', 0.48, 0.44); oval(c, '#c23f9a', -0.16, 0.04, 0.2, 0.28);
        c.save(); c.rotate(-0.5); c.strokeStyle = '#ffc7f0'; c.lineWidth = 0.08; c.beginPath(); c.ellipse(-0.05, 0, 0.8, 0.24, 0, 0, Math.PI); c.stroke(); c.restore();
        const a = t * 2.2; oval(c, '#ffe9a8', Math.cos(a) * 0.8, Math.sin(a) * 0.7, 0.08); eyes(c, h, { white: '#e9fbff', pupil: '#120a38', r: 0.13 });
      } },

    { id: 'dragon', name: 'Dragon Snake', unlock: { achievement: 'score100' },
      about: 'Horns, whiskers and working wings.',
      color: (i) => (i % 2 ? '#c42b2b' : '#d63a31'), edge: '#5c0f16',
      under(c, i, n, t) {
        if (i !== 2) return;
        const flap = 0.85 + 0.35 * wave(t, 7);
        both((k) => { poly(c, '#5c0f16', 0.45, k * 0.2, 0.1, k * (0.5 + 0.8 * flap), -0.35, k * (0.5 + 0.45 * flap), -0.75, k * (0.45 + 0.5 * flap), -0.45, k * 0.2); poly(c, '#ff9a3d', 0.35, k * 0.25, 0.06, k * (0.4 + 0.7 * flap), -0.32, k * (0.42 + 0.38 * flap), -0.62, k * (0.4 + 0.4 * flap), -0.38, k * 0.25); });
      },
      stamp(c, i) { poly(c, '#ffc23d', 0.28, 0, -0.26, 0.17, -0.12, 0, -0.26, -0.17); },
      head(c, t, h) {
        both((k) => { poly(c, '#ffe2a6', -0.12, k * 0.24, -0.85, k * 0.56, -0.3, k * 0.42); c.strokeStyle = '#ffc23d'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(0.42, k * 0.2); c.quadraticCurveTo(0.7, k * 0.6, 0.3 + 0.1 * wave(t, 4), k * 0.85); c.stroke(); });
        if (h.open > 0.35) poly(c, '#ffb52b', 0.4, 0.12, 0.8 + 0.12 * wave(t, 20), 0, 0.4, -0.12);
        skull(c, h, '#df4338', '#5c0f16', 0.55, 0.4); poly(c, '#ffc23d', 0.1, 0, -0.38, 0.13, -0.26, 0, -0.38, -0.13);
        both((k) => oval(c, '#5c0f16', 0.42, k * 0.1, 0.04)); eyes(c, h, { x: 0.1, white: '#fff27a', slit: true, r: 0.12 });
      } },

    { id: 'shadow', name: 'Shadow Snake', unlock: { achievement: 'level10' },
      about: 'Made of smoke. Only the eyes are solid.',
      width: (i, n, t) => 0.72 + 0.1 * wave(t, 4, i), glow: () => '#7a3dff', glowWidth: 1.1,
      color: () => '#1a1028', edge: '#4a2a80',
      stamp(c, i, n, t) { c.globalAlpha = 0.35; const k = (t * 0.8 + i * 0.37) % 1; both((e) => oval(c, '#1a1028', -k * 0.4, e * (0.3 + k * 0.4), 0.2 * (1 - k))); c.globalAlpha = 1; },
      head(c, t, h) {
        c.globalAlpha = 0.5; for (let j = 0; j < 3; j++) oval(c, '#1a1028', -0.35 - j * 0.16, 0.24 * wave(t, 5, j * 2), 0.32 - j * 0.07); c.globalAlpha = 1;
        skull(c, h, '#20132f', '#7a3dff', 0.5, 0.42);
        if (h.dead || h.blink) eyes(c, h, { pupil: '#d9b3ff' }); else both((k) => { poly(c, '#d14dff', 0.3, k * 0.1, 0.02, k * 0.34, 0.06, k * 0.12); poly(c, '#fff', 0.22, k * 0.14, 0.07, k * 0.25, 0.1, k * 0.15); });
      } },

    { id: 'diamond', name: 'Diamond Snake', unlock: { achievement: 'challenges10' },
      about: 'Cut gems that catch the light one by one.',
      width: () => 0.14, color: () => '#bfeaff', edge: '#4a94c4',
      stamp(c, i, n, t) { this.gem(c, 0.48, 0.5 + 0.5 * wave(t, 4, -i * 0.8)); },
      gem(c, r, shine) {
        poly(c, '#3f86b8', r, 0, 0, r, -r, 0, 0, -r); const k = r * 0.88;
        poly(c, mix('#8fdcff', '#ffffff', shine), k, 0, 0, -k, 0, 0); poly(c, mix('#62bff0', '#e2f8ff', shine), 0, -k, -k, 0, 0, 0);
        poly(c, mix('#4aa5dd', '#b5e6ff', shine), -k, 0, 0, k, 0, 0); poly(c, mix('#74cdf7', '#f0fcff', shine), 0, k, k, 0, 0, 0);
        poly(c, '#eafaff', r * 0.4, 0, 0, r * 0.4, -r * 0.4, 0, 0, -r * 0.4);
      },
      head(c, t, h) {
        const o = h.open * 0.15;
        poly(c, '#2f6f9f', 0.62, o, 0.2, 0.5, -0.3, 0.5, -0.56, 0, -0.3, -0.5, 0.2, -0.5, 0.62, -o); poly(c, '#7ed3fb', 0.54, 0, 0.17, 0.43, -0.26, 0.43, -0.48, 0, -0.26, -0.43, 0.17, -0.43);
        poly(c, '#c6f0ff', 0.54, 0, 0.17, -0.43, -0.05, 0); poly(c, '#fff', 0.17, -0.43, -0.26, -0.43, -0.05, 0); poly(c, '#a5e3ff', -0.48, 0, -0.26, 0.43, -0.05, 0);
        eyes(c, h, { pupil: '#123f66', r: 0.11 }); const k = Math.max(0, wave(t, 3)); line(c, '#fff', 0.05, -0.35 - 0.2 * k, -0.35, -0.35 + 0.2 * k, -0.35); line(c, '#fff', 0.05, -0.35, -0.35 - 0.2 * k, -0.35, -0.35 + 0.2 * k);
      } },

    { id: 'aurora', name: 'Aurora Snake', unlock: { level: 5 },
      about: 'Northern lights ripple along its back.',
      width: (i, n, t) => 0.74 + 0.05 * wave(t, 3, -i * 0.7), glow: (i, n, t) => cycle(['#35ffb0', '#3fc8ff', '#a06bff'], i * 0.05 + t * 0.12), glowWidth: 0.9,
      color: (i, n, t) => cycle(['#35ffb0', '#3fc8ff', '#a06bff', '#3fc8ff'], i * 0.05 + t * 0.12), edge: '#0b2f4a',
      stamp(c, i, n, t) { c.globalAlpha = 0.55; oval(c, '#eafff8', 0, 0.2 * wave(t, 2.5, -i * 0.7), 0.42, 0.06); c.globalAlpha = 1; },
      head(c, t, h) {
        both((k) => { for (let j = 0; j < 3; j++) oval(c, cycle(['#35ffb0', '#3fc8ff', '#a06bff'], j * 0.2 + t * 0.3), -0.42 - j * 0.14, k * (0.3 + 0.1 * j + 0.05 * wave(t, 4, j)), 0.24, 0.07, k * 0.5); });
        skull(c, h, '#2ed8c0', '#0b2f4a'); eyes(c, h, { pupil: '#0b2f4a', r: 0.14 });
      } },

    { id: 'phoenix', name: 'Phoenix Snake', unlock: { level: 10 },
      about: 'Feathers of fire and a burning crest.',
      color: (i, n, t) => cycle(['#ff4b2b', '#ff9a2b', '#ffd23f', '#ff9a2b'], i * 0.06 - t * 0.35), edge: '#6b0f1a',
      under(c, i, n, t) {
        if (i === 2) { const f = 0.9 + 0.3 * wave(t, 6); both((k) => { for (let j = 0; j < 4; j++) oval(c, ['#ffd23f', '#ff9a2b', '#ff4b2b', '#b3122a'][j], -0.1 - j * 0.2, k * (0.45 + 0.28 * f - j * 0.05), 0.4, 0.12, k * (1.1 + j * 0.22)); }); }
        else if (i % 2) both((k) => oval(c, '#ffb52b', -0.15, k * 0.38, 0.22, 0.09, k * -0.5));
      },
      stamp(c) { oval(c, '#fff0a0', 0, 0, 0.16, 0.07); },
      head(c, t, h) {
        for (let j = -1; j < 2; j++) poly(c, j ? '#ff9a2b' : '#ffd23f', -0.2, j * 0.2 - 0.09, -0.85 - 0.08 * wave(t, 9, j), j * 0.42, -0.2, j * 0.2 + 0.09);
        skull(c, h, '#ff6a2b', '#6b0f1a'); poly(c, '#ffd23f', 0.66, 0, 0.34, 0.15, 0.34, -0.15); eyes(c, h, { x: 0.08, white: '#fffbd1', pupil: '#6b0f1a' });
      } },

    { id: 'royal', name: 'Royal Snake', unlock: { level: 15 },
      about: 'Purple velvet, gold trim, ruby crown.',
      color: (i) => (i % 2 ? '#5a2bb0' : '#6b36cc'), edge: '#e8b83a', edgeWidth: 0.14,
      stamp(c, i, n, t) { if (i % 2) poly(c, '#ffd75e', 0.2, 0, 0, 0.2, -0.2, 0, 0, -0.2); else oval(c, wave(t, 3, i) > 0.6 ? '#ffd0dc' : '#ff3f6e', 0, 0, 0.1); },
      head(c, t, h) {
        skull(c, h, '#7a45dd', '#e8b83a'); eyes(c, h, { r: 0.13 });
        poly(c, '#8a5a08', -0.1, -0.38, -0.1, 0.38, -0.7, 0.5, -0.46, 0.2, -0.82, 0, -0.46, -0.2, -0.7, -0.5); poly(c, '#ffd75e', -0.15, -0.32, -0.15, 0.32, -0.6, 0.42, -0.4, 0.16, -0.7, 0, -0.4, -0.16, -0.6, -0.42);
        oval(c, '#ff3f6e', -0.28, 0, 0.09); both((k) => oval(c, '#6fe9ff', -0.27, k * 0.21, 0.05));
      } },
  ];

  const byId = Object.fromEntries(list.map((s) => [s.id, s]));
  const get = (id) => byId[id] || byId.classic;
  const owned = (id) => Store.state.skins.owned.includes(id);

  // A skin is usable when it was bought, is free, or its goal or player level is reached.
  function refreshUnlocks() {
    const fresh = list.filter((s) => !owned(s.id) && (s.unlock.free || (s.unlock.achievement && Store.state.achievements[s.unlock.achievement]) || (s.unlock.level && Career.info().level >= s.unlock.level)));
    fresh.forEach((s) => Store.state.skins.owned.push(s.id));
    return fresh;
  }

  return { list, get, owned, patterns: Object.keys(patterns), eyeStyles: Object.keys(eyeStyles), refreshUnlocks, current: () => get(Store.state.skins.selected) };
})();
