/* effects.js
   Everything that is just for show: bursts of particles, floating "+5"
   text, screen shake, confetti, and the drifting background. */
class Effects {
  constructor() { this.clear(); }
  clear() { this.bits = []; this.texts = []; this.rings = []; this.shake = 0; }

  burst(x, y, color, count = 14, force = 6) {
    for (let i = 0; i < count && this.bits.length < 400; i++) {
      const a = Math.random() * 7, v = (0.3 + Math.random() * 0.7) * force;
      this.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.4 + Math.random() * 0.45, age: 0, size: 0.1 + Math.random() * 0.14, color });
    }
  }
  ring(x, y, color) { this.rings.push({ x, y, color, age: 0 }); }
  text(x, y, value, color) { this.texts.push({ x, y, value, color, age: 0 }); }
  confetti(cols, rows) {
    const colors = ['#ffcf3f', '#ff6b57', '#5fd4ff', '#8be36b', '#d98bff'];
    for (let i = 0; i < 90; i++) this.bits.push({ x: Math.random() * cols, y: -Math.random() * rows * 0.4, vx: (Math.random() - 0.5) * 3, vy: 3 + Math.random() * 6, life: 2.4, age: 0, size: 0.22, color: colors[i % 5], fall: true });
  }

  update(dt) {
    for (const b of this.bits) { b.age += dt; b.x += b.vx * dt; b.y += b.vy * dt; if (!b.fall) { b.vx *= 1 - 3 * dt; b.vy *= 1 - 3 * dt; } }
    this.bits = this.bits.filter((b) => b.age < b.life);
    for (const t of this.texts) t.age += dt;
    this.texts = this.texts.filter((t) => t.age < 0.95);
    for (const r of this.rings) r.age += dt;
    this.rings = this.rings.filter((r) => r.age < 0.45);
    this.shake = Math.max(0, this.shake - dt * 2.5);
  }

  // Positions are in board cells; s is the size of a cell in pixels.
  draw(ctx, s) {
    for (const r of this.rings) {
      ctx.globalAlpha = 1 - r.age / 0.45; ctx.strokeStyle = r.color; ctx.lineWidth = s * 0.12;
      ctx.beginPath(); ctx.arc(r.x * s, r.y * s, s * (0.4 + r.age * 4), 0, 7); ctx.stroke();
    }
    for (const b of this.bits) {
      ctx.globalAlpha = 1 - b.age / b.life; ctx.fillStyle = b.color;
      const z = b.size * s; ctx.fillRect(b.x * s - z / 2, b.y * s - z / 2, z, b.fall ? z * Math.abs(Math.cos(b.age * 9 + b.x)) : z);
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    for (const t of this.texts) {
      ctx.globalAlpha = Math.min(1, (0.95 - t.age) * 3);
      ctx.font = `400 ${Math.max(22, s * 1.25)}px "Jersey 10", sans-serif`;
      ctx.lineWidth = Math.max(3, s * 0.2); ctx.strokeStyle = 'rgba(16,14,34,.85)'; ctx.fillStyle = t.color;
      const y = (t.y - t.age * 1.8) * s; ctx.strokeText(t.value, t.x * s, y); ctx.fillText(t.value, t.x * s, y);
    }
    ctx.globalAlpha = 1;
  }
}

/* The moving background behind the menus. Each theme picks one style. */
const Backdrop = (() => {
  let canvas, ctx, bits = [], w = 0, h = 0, last = 0, kind = '';
  const rand = (a, b) => a + Math.random() * (b - a);
  // vx, vy = drift per second; size range; how many
  const styles = {
    pixels: { n: 34, vx: [-4, 4], vy: [-14, -5], size: [4, 14] }, clouds: { n: 9, vx: [6, 16], vy: [0, 0], size: [26, 60] },
    leaves: { n: 26, vx: [-22, -8], vy: [14, 34], size: [6, 13] }, sand: { n: 70, vx: [60, 150], vy: [-4, 8], size: [1, 3] },
    bubbles: { n: 34, vx: [-5, 5], vy: [-46, -14], size: [3, 15] }, rain: { n: 40, vx: [0, 0], vy: [120, 300], size: [10, 38] },
    snow: { n: 70, vx: [-12, 12], vy: [18, 48], size: [1.5, 5] }, embers: { n: 50, vx: [-10, 14], vy: [-70, -22], size: [2, 5] },
    stars: { n: 110, vx: [-3, -1], vy: [0, 0], size: [0.6, 2.4] },
  };

  function setup() {
    canvas = document.getElementById('backdrop'); ctx = canvas.getContext('2d');
    // Phones change the height all the time (the address bar slides away), so
    // the canvas is a little taller than the screen and only refits when needed.
    const fit = () => {
      if (innerWidth === w && innerHeight <= h) return;
      w = innerWidth; h = Math.max(innerHeight, Math.min(screen.height || 0, innerHeight * 1.25));
      canvas.width = w; canvas.height = h; canvas.style.height = h + 'px'; fill(); paint();
    };
    addEventListener('resize', fit); fit();
    requestAnimationFrame(loop);
  }
  function fill() {
    kind = Themes.current().ambience; const c = styles[kind], count = Math.round(c.n * Math.min(1, 0.45 + w / 1600));
    bits = Array.from({ length: count }, () => ({ x: rand(0, w), y: rand(0, h), vx: rand(...c.vx), vy: rand(...c.vy), z: rand(...c.size), p: rand(0, 7) }));
  }
  function loop(now) {
    requestAnimationFrame(loop);
    // It rests during a game so the board gets all the speed.
    if (!Settings.get('animation') || now - last < 30 || document.body.dataset.screen === 'play' || Settings.get('quality') === 'low') return;
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    for (const b of bits) {
      b.x += b.vx * dt; b.y += b.vy * dt; b.p += dt; const m = b.z * 2;
      if (b.x > w + m) b.x = -m; if (b.x < -m) b.x = w + m; if (b.y > h + m) b.y = -m; if (b.y < -m) b.y = h + m;
    }
    paint();
  }
  function paint() {
    const color = Themes.current().dust, light = Settings.get('colorMode') === 'light';
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = color; ctx.strokeStyle = color;
    for (const b of bits) {
      ctx.globalAlpha = (light ? 0.55 : 0.28) * (0.6 + 0.4 * Math.sin(b.p * 1.5));
      const { x, y, z } = b;
      if (kind === 'pixels') ctx.fillRect(Math.round(x / 4) * 4, Math.round(y / 4) * 4, z, z);
      else if (kind === 'clouds') { for (const [a, c, k] of [[0, 0, 1], [0.9, 0.2, 0.75], [-0.9, 0.25, 0.7]]) ctx.fillRect(x + (a - k) * z, y + (c - k * 0.5) * z, k * 2 * z, k * z); }
      else if (kind === 'leaves') { ctx.save(); ctx.translate(x, y); ctx.rotate(b.p); ctx.beginPath(); ctx.ellipse(0, 0, z, z * 0.42, 0, 0, 7); ctx.fill(); ctx.restore(); }
      else if (kind === 'sand') ctx.fillRect(x, y, z * 5, z * 0.7);
      else if (kind === 'bubbles') { ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x + Math.sin(b.p * 2) * 6, y, z, 0, 7); ctx.stroke(); }
      else if (kind === 'rain') ctx.fillRect(x, y, 2, z);
      else { ctx.beginPath(); ctx.arc(x, y, z, 0, 7); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }
  return { setup, refresh() { if (ctx) { fill(); paint(); } } };
})();
