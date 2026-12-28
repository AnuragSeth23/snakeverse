/* food.js
   The foods: what each is worth, how often it appears, and how it
   is drawn. game.js asks Foods.roll() what to place and reads the values. */
const Foods = (() => {
  const TAU = Math.PI * 2;
  // points/coins: what you get   weight: how common   life: seconds before it vanishes
  const types = {
    apple:      { name: 'Apple',        points: 1,  coins: 1,  weight: 0,  life: 0,  color: '#ef3b3b', info: '+1 point' },
    golden:     { name: 'Golden Apple', points: 5,  coins: 3,  weight: 16, life: 9,  color: '#ffc629', info: '+5 points' },
    strawberry: { name: 'Strawberry',   points: 3,  coins: 2,  weight: 24, life: 10, color: '#ff4d74', info: '+3 points' },
    diamond:    { name: 'Diamond',      points: 10, coins: 5,  weight: 7,  life: 7,  color: '#5fd4ff', info: '+10 points' },
    mystery:    { name: 'Mystery Food', points: 0,  coins: 2,  weight: 14, life: 9,  color: '#a65cff', info: 'A random bonus' },
    speed:      { name: 'Speed Food',   points: 2,  coins: 2,  weight: 12, life: 9,  color: '#ff8a1f', info: 'Faster for 6 seconds' },
    slow:       { name: 'Slow Food',    points: 2,  coins: 2,  weight: 12, life: 9,  color: '#35c3b2', info: 'Slower for 6 seconds' },
    bonus:      { name: 'Bonus Food',   points: 1,  coins: 15, weight: 14, life: 8,  color: '#ffdf5c', info: '+15 coins' },
    starfruit:  { name: 'Star Fruit',   points: 7,  coins: 3,  weight: 5,  life: 8,  color: '#ffe14d', info: '+7 points and 10 XP' },
    dragonfruit:{ name: 'Dragon Fruit', points: 4,  coins: 2,  weight: 4,  life: 8,  color: '#ff4fa3', info: 'Gives a random power-up' },
    orb:        { name: 'Boss Orb',     points: 3,  coins: 2,  weight: 0,  life: 0,  color: '#6fe9ff', info: 'Damages the boss' },
  };

  // Picks a special food. Rarer foods have a smaller weight.
  function roll(allowed) {
    const pool = Object.entries(types).filter(([id, f]) => f.weight && (!allowed || allowed.includes(id)));
    if (!pool.length) return null;
    let r = Math.random() * pool.reduce((sum, [, f]) => sum + f.weight, 0);
    for (const [id, f] of pool) { r -= f.weight; if (r <= 0) return id; }
    return pool[0][0];
  }

  /* ---- Drawing, in cell units with (0,0) at the middle of the cell ---- */
  const oval = (c, color, x, y, rx, ry = rx, turn = 0) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, turn, 0, TAU); c.fill(); };
  const poly = (c, color, ...p) => { c.fillStyle = color; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); };
  function star(c, color, r, inner = 0.45, points = 5) {
    c.fillStyle = color; c.beginPath();
    for (let i = 0; i < points * 2; i++) { const a = i * Math.PI / points - Math.PI / 2, k = i % 2 ? r * inner : r; c.lineTo(Math.cos(a) * k, Math.sin(a) * k); }
    c.closePath(); c.fill();
  }
  function appleShape(c, dark, main, light) {
    oval(c, dark, -0.13, 0.07, 0.27, 0.33); oval(c, dark, 0.13, 0.07, 0.27, 0.33);
    oval(c, main, -0.13, 0.05, 0.23, 0.29); oval(c, main, 0.13, 0.05, 0.23, 0.29);
    oval(c, light, -0.18, -0.06, 0.06, 0.1, 0.4);
    c.strokeStyle = '#6b3d1e'; c.lineWidth = 0.07; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -0.18); c.quadraticCurveTo(0.02, -0.34, 0.1, -0.4); c.stroke();
    oval(c, '#53b83f', 0.21, -0.33, 0.13, 0.065, -0.4);
  }

  const art = {
    apple(c) { appleShape(c, '#9c1626', '#ef3b3b', '#ffb3a8'); },
    golden(c, t) {
      c.save(); c.rotate(t * 0.8); c.globalAlpha = 0.45; star(c, '#fff0a0', 0.62, 0.5, 8); c.restore();
      appleShape(c, '#a56a00', '#ffc629', '#fffbe0');
    },
    strawberry(c, t) {
      c.rotate(Math.sin(t * 3) * 0.12);
      c.fillStyle = '#a3123d'; c.beginPath(); c.moveTo(0, 0.45); c.bezierCurveTo(-0.55, 0.1, -0.42, -0.3, 0, -0.22); c.bezierCurveTo(0.42, -0.3, 0.55, 0.1, 0, 0.45); c.fill();
      c.fillStyle = '#ff4d74'; c.beginPath(); c.moveTo(0, 0.39); c.bezierCurveTo(-0.46, 0.08, -0.36, -0.25, 0, -0.17); c.bezierCurveTo(0.36, -0.25, 0.46, 0.08, 0, 0.39); c.fill();
      [[-0.16, -0.02], [0.05, 0.02], [0.2, -0.05], [-0.06, 0.18], [0.12, 0.17]].forEach(([x, y]) => oval(c, '#ffe49a', x, y, 0.026, 0.042));
      [-1, 0, 1].forEach((k) => oval(c, '#4bb03a', k * 0.15, -0.26, 0.13, 0.06, k * 0.5)); oval(c, '#4bb03a', 0, -0.36, 0.035, 0.09);
    },
    diamond(c, t) {
      poly(c, '#1f6fa8', -0.45, -0.1, -0.24, -0.36, 0.24, -0.36, 0.45, -0.1, 0, 0.45);
      poly(c, '#8be3ff', -0.38, -0.1, -0.14, -0.1, 0, 0.37); poly(c, '#5fd0fa', -0.14, -0.1, 0.14, -0.1, 0, 0.37); poly(c, '#3cb0e6', 0.14, -0.1, 0.38, -0.1, 0, 0.37);
      poly(c, '#d9f7ff', -0.38, -0.13, -0.22, -0.32, -0.12, -0.13); poly(c, '#fff', -0.18, -0.32, 0.18, -0.32, 0, -0.14); poly(c, '#a8ebff', 0.38, -0.13, 0.22, -0.32, 0.12, -0.13);
      const k = Math.max(0, Math.sin(t * 4)); c.translate(0.26, -0.3); star(c, '#fff', 0.24 * k, 0.2, 4);
    },
    mystery(c, t) {
      const hue = (t * 70) % 360, w = 0.4;
      c.fillStyle = `hsl(${hue} 60% 28%)`; c.beginPath(); c.roundRect(-w - 0.03, -w - 0.03, 0.86, 0.86, 0.18); c.fill();
      c.fillStyle = `hsl(${hue} 80% 60%)`; c.beginPath(); c.roundRect(-w + 0.02, -w + 0.02, 0.76, 0.72, 0.14); c.fill();
      c.fillStyle = '#fff'; c.font = '400 0.85px "Jersey 10", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 0, 0.02);
    },
    speed(c, t) {
      c.save(); c.globalAlpha = 0.35; oval(c, '#ffd06b', 0, 0, 0.46 + 0.05 * Math.sin(t * 12)); c.restore();
      poly(c, '#a33d00', 0.12, -0.5, -0.34, 0.1, -0.06, 0.1, -0.14, 0.5, 0.36, -0.14, 0.06, -0.14); poly(c, '#ffb02e', 0.08, -0.38, -0.23, 0.05, 0.02, 0.05, -0.06, 0.35, 0.25, -0.08, 0, -0.08);
    },
    slow(c, t) {
      oval(c, '#0f6a60', 0.04, -0.03, 0.37); oval(c, '#35c3b2', 0.04, -0.03, 0.32);
      c.strokeStyle = '#0f6a60'; c.lineWidth = 0.07; c.lineCap = 'round'; c.beginPath();
      for (let a = 0; a < 9; a += 0.3) c.lineTo(0.04 + Math.cos(a + t) * a * 0.028, -0.03 + Math.sin(a + t) * a * 0.028); c.stroke();
      c.fillStyle = '#f0d9a0'; c.beginPath(); c.roundRect(-0.46, 0.25, 0.9, 0.17, 0.08); c.fill();
      c.strokeStyle = '#f0d9a0'; c.lineWidth = 0.06; c.beginPath(); c.moveTo(-0.38, 0.28); c.lineTo(-0.44, 0.02); c.moveTo(-0.3, 0.28); c.lineTo(-0.28, 0.04); c.stroke(); oval(c, '#333', -0.44, 0.02, 0.04); oval(c, '#333', -0.28, 0.03, 0.04);
    },
    bonus(c, t) {
      const k = Math.abs(Math.cos(t * 2.6)) * 0.9 + 0.1; c.scale(k, 1);
      oval(c, '#9a6400', 0, 0, 0.43); oval(c, '#ffcf33', 0, 0, 0.37); oval(c, '#e0a312', 0, 0, 0.27); star(c, '#fff3b0', 0.22);
    },
    starfruit(c, t) {
      c.rotate(Math.sin(t * 2) * 0.25);
      star(c, '#8a7a00', 0.52, 0.56); star(c, '#ffe14d', 0.45, 0.56); star(c, '#fff7b8', 0.25, 0.5); oval(c, '#a8c93a', 0, 0, 0.06);
    },
    dragonfruit(c, t) {
      for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * TAU / 6 + Math.sin(t * 3) * 0.08); poly(c, '#5fc44a', 0.24, -0.12, 0.54, 0, 0.24, 0.12); c.restore(); }
      oval(c, '#a3195f', 0, 0, 0.39); oval(c, '#ff4fa3', 0, 0, 0.34); oval(c, '#fff4fa', 0, 0, 0.23);
      [[-0.1, -0.06], [0.07, -0.1], [0.02, 0.05], [-0.07, 0.11], [0.12, 0.08]].forEach(([x, y]) => oval(c, '#222', x, y, 0.025));
    },
    orb(c, t) {
      const k = 0.5 + 0.5 * Math.sin(t * 7);
      c.globalAlpha = 0.25 + 0.2 * k; oval(c, '#6fe9ff', 0, 0, 0.6); c.globalAlpha = 1;
      oval(c, '#0d5c86', 0, 0, 0.38); oval(c, '#38bdf0', 0, 0, 0.33); oval(c, '#d8fbff', -0.08, -0.08, 0.15 + 0.03 * k);
      c.rotate(t * 2); c.strokeStyle = '#d8fbff'; c.lineWidth = 0.05; c.beginPath(); c.ellipse(0, 0, 0.5, 0.16, 0, 0, TAU); c.stroke();
    },
  };

  // x,y = centre in pixels, s = cell size, food.left/food.life = time remaining
  function draw(ctx, food, x, y, s, t, animate) {
    const time = animate ? t : 0.4, beat = animate ? Math.sin(t * 4 + food.x * 1.7) : 0;
    const pop = animate ? Math.min(1, (food.age || 0) * 5) : 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(0, s * 0.42, s * 0.28, s * 0.08, 0, 0, TAU); ctx.fill();
    if (food.life) {                                   // ring that empties as time runs out
      ctx.strokeStyle = types[food.type].color; ctx.lineWidth = Math.max(1.5, s * 0.08); ctx.lineCap = 'butt';
      ctx.beginPath(); ctx.arc(0, 0, s * 0.62, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(0, food.left / food.life)); ctx.stroke();
      if (animate && food.left < 2) ctx.globalAlpha = 0.55 + 0.45 * Math.sin(t * 16);
    }
    ctx.translate(0, beat * s * 0.05);
    ctx.scale(s * pop * (1.04 + 0.05 * beat), s * pop * (1.04 - 0.05 * beat));
    art[food.type](ctx, time);
    ctx.restore();
  }

  return { types, roll, draw };
})();
