/* snake.js
   Three things live here:
   1. Snake        - the body, its direction, moving and growing.
   2. SnakeArt     - turns the body into a smooth picture using a skin.
   3. Autopilot    - plays by itself for the demo on the home screen. */
class Snake {
  constructor(x, y, length = 3) {
    this.cells = Array.from({ length }, (_, i) => ({ x: x - Math.min(i, 2), y, dx: i < 3 ? 1 : 0, dy: 0 }));
    // Extra length starts folded up at the tail and unrolls as the snake moves.
    this.dir = { x: 1, y: 0 };
    this.queue = [];               // turns waiting for the next steps
    this.growBy = 0;
    this.lastTail = this.cells[length - 1];
  }

  get head() { return this.cells[0]; }
  get length() { return this.cells.length; }

  // Remembers a turn. A turn straight back into the neck is refused.
  // Up to two turns are kept, so quick corner moves are not lost.
  turn(dir) {
    const last = this.queue[this.queue.length - 1] || this.dir;
    if (this.queue.length >= 2) return false;
    if (dir.x === last.x && dir.y === last.y) return false;
    if (dir.x === -last.x && dir.y === -last.y) return false;
    this.queue.push(dir);
    return true;
  }

  takeTurn() { if (this.queue.length) this.dir = this.queue.shift(); }

  // Adds a new head. The tail moves away unless the snake is growing.
  advance(cell) {
    this.cells.unshift({ x: cell.x, y: cell.y, dx: this.dir.x, dy: this.dir.y });
    if (this.growBy > 0) { this.growBy--; this.lastTail = this.cells[this.cells.length - 1]; }
    else this.lastTail = this.cells.pop();
  }

  // A three-square snake that starts facing left (used by player two).
  static facingLeft(x, y) {
    const snake = new Snake(0, y);
    snake.cells = [0, 1, 2].map((i) => ({ x: x + i, y, dx: -1, dy: 0 }));
    snake.dir = { x: -1, y: 0 }; snake.lastTail = snake.cells[2];
    return snake;
  }

  // Is the body on this cell? The tail tip counts only if it will stay there.
  hits(x, y) {
    const end = this.growBy > 0 ? this.cells.length : this.cells.length - 1;
    for (let i = 0; i < end; i++) if (this.cells[i].x === x && this.cells[i].y === y) return true;
    return false;
  }

  covers(x, y) { return this.cells.some((c) => c.x === x && c.y === y); }

  shrink(amount) { this.cells.length = Math.max(3, this.cells.length - amount); this.growBy = 0; this.lastTail = this.cells[this.cells.length - 1]; }
}

const SnakeArt = (() => {
  const between = (a, b, f) => a + (b - a) * f;

  // Each cell remembers the direction it was entered from (dx, dy).
  // If the older cell is not one step behind, the snake came through an edge.
  function stepDir(a, b) {
    if (a.x === b.x && a.y === b.y) return { dx: 0, dy: 0, jump: false };   // waiting to unroll or just grown
    return { dx: a.dx, dy: a.dy, jump: (a.dx || a.dy) && (a.x - a.dx !== b.x || a.y - a.dy !== b.y) };
  }

  /* Works out pixel positions for a snake part-way between two steps.
     f goes from 0 (step just started) to 1 (step finished). */
  function layout(snake, s, f) {
    const cells = [...snake.cells, snake.lastTail], n = snake.cells.length;
    const px = (v) => (v + 0.5) * s;
    const paths = [], stamps = [];
    let path = [];
    let lastAngle = Math.atan2(snake.dir.y, snake.dir.x);
    for (let i = 0; i < n; i++) {
      const a = cells[i], b = cells[i + 1], d = stepDir(a, b), still = !d.dx && !d.dy;
      const angle = still ? lastAngle : Math.atan2(d.dy, d.dx);
      const x = px(a.x - d.dx * (1 - f)), y = px(a.y - d.dy * (1 - f));
      const folded = i > 0 && a.x === cells[i - 1].x && a.y === cells[i - 1].y;
      if (!folded) stamps.push({ x, y, a: angle, i });
      lastAngle = angle;
      if (i === 0) path.push([x, y, 0]);
      else path.push([px(a.x), px(a.y), i]);
      if (d.jump) {
        // Slide out of one edge and in through the opposite one.
        if (i > 0) path.push([px(a.x - d.dx), px(a.y - d.dy), i]);
        else path.push([px(a.x - d.dx), px(a.y - d.dy), 0]);
        paths.push(path);
        path = i === n - 1 ? [] : [[px(b.x + d.dx * (i === 0 ? f : 1)), px(b.y + d.dy * (i === 0 ? f : 1)), i]];
      } else if (i === n - 1) path.push([between(px(b.x), px(a.x), f), between(px(b.y), px(a.y), f), i]);
    }
    if (path.length > 1) paths.push(path);
    return { paths, stamps, n };
  }

  const pick = (value, ...args) => (typeof value === 'function' ? value(...args) : value);

  function draw(ctx, shape, s, skin, t, env, headState) {
    const { paths, stamps, n } = shape;
    const width = (i) => {
      const w = skin.width ? skin.width(i, n, t) : 0.78;
      const fromTail = n - 1 - i, taper = Math.min(5, n * 0.5);
      return w * (fromTail < taper ? 0.35 + 0.65 * (fromTail / taper) : 1);
    };
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    const at = (p, fn) => { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.scale(s, s); fn(); ctx.restore(); };
    const strokeAll = (extra, color) => {
      // Neighbours with the same colour and width become one line: far fewer strokes on a long snake.
      for (const path of paths) {
        let ink = null, thick = 0;
        for (let k = path.length - 1; k > 0; k--) {
          const a = path[k], b = path[k - 1], c = color(a[2]), w = Math.max(0.5, (width(a[2]) + extra) * s);
          if (c !== ink || Math.abs(w - thick) > 0.01) {
            if (ink !== null) ctx.stroke();
            ink = c; thick = w;
            ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0], a[1]);
          }
          ctx.lineTo(b[0], b[1]);
        }
        if (ink !== null) ctx.stroke();
      }
    };

    if (skin.blocks) {
      for (let k = stamps.length - 1; k > 0; k--) at(stamps[k], () => skin.block(ctx, stamps[k].i, n, t, env));
    } else {
      if (skin.under) for (let k = stamps.length - 1; k > 0; k--) if (stamps[k].i < n - 1) at(stamps[k], () => skin.under(ctx, stamps[k].i, n, t));
      if (skin.glow) { ctx.globalAlpha = 0.16; strokeAll(skin.glowWidth - 0.5, (i) => pick(skin.glow, i, n, t)); ctx.globalAlpha = 1; }
      if (env.stage >= 2) { ctx.globalAlpha = 0.2 + 0.05 * Math.sin(t * 3); strokeAll(0.42, () => (env.stage >= 4 ? '#ffd75e' : '#8dfff0')); ctx.globalAlpha = 1; }
      strokeAll(skin.edgeWidth || 0.12, (i) => pick(skin.edge, i, n, t));
      strokeAll(0, (i) => pick(skin.color, i, n, t));
      if (skin.stamp) for (let k = stamps.length - 1; k > 0; k--) {
        const p = stamps[k], size = Math.min(1, 0.45 + 0.55 * ((n - 1 - p.i) / Math.min(5, n * 0.5)));
        at(p, () => { ctx.scale(size, size); skin.stamp(ctx, p.i, n, t, env); });
      }
    }
    if (env.stage) evolve(ctx, stamps, n, t, env.stage, at);
    if (stamps[0]) at(stamps[0], () => { skin.head(ctx, t, headState, env); if (env.stage >= 4) crown(ctx); });
  }

  // What a grown snake wears (see Evolution in progress.js).
  function evolve(ctx, stamps, n, t, stage, at) {
    for (let k = stamps.length - 1; k > 0; k--) {
      const p = stamps[k];
      if (p.i > n - 3) continue;
      if (p.i % 3 === 1) at(p, () => { ctx.fillStyle = '#ffd75e'; ctx.beginPath(); ctx.moveTo(0.16, 0); ctx.lineTo(-0.1, 0.13); ctx.lineTo(-0.03, 0); ctx.lineTo(-0.1, -0.13); ctx.fill(); });
      if (stage >= 3) {
        const shine = Math.sin(t * 4 + p.i * 2.3);
        if (shine > 0.4) at(p, () => { const r = 0.2 * shine; ctx.fillStyle = '#fff'; ctx.beginPath(); for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4, q = j % 2 ? r * 0.3 : r; ctx.lineTo(Math.cos(a) * q, 0.24 * (p.i % 2 ? 1 : -1) + Math.sin(a) * q); } ctx.fill(); });
      }
    }
  }
  function crown(ctx) {
    ctx.fillStyle = '#7a4d00'; ctx.beginPath(); for (const [x, y] of [[-0.12, -0.3], [-0.12, 0.3], [-0.6, 0.38], [-0.4, 0.15], [-0.68, 0], [-0.4, -0.15], [-0.6, -0.38]]) ctx.lineTo(x, y); ctx.fill();
    ctx.fillStyle = '#ffe07a'; ctx.beginPath(); for (const [x, y] of [[-0.17, -0.24], [-0.17, 0.24], [-0.51, 0.3], [-0.34, 0.12], [-0.58, 0], [-0.34, -0.12], [-0.51, -0.3]]) ctx.lineTo(x, y); ctx.fill();
  }

  // A wavy snake for cards and menus: no game needed.
  function preview(ctx, w, h, skin, t, env, length = 9) {
    const s = Math.min(w / (length + 1.6), h / 2.9), stamps = [], path = [];
    const y = (i) => h / 2 + Math.sin(t * 2.4 - i * 0.75) * h * 0.13;
    const x = (i) => w / 2 + ((length - 1) / 2 - i) * s;
    if (skin.blocks) {                       // square pixels turn corners, never curve
      const steps = [[3, -.5], [2, -.5], [1, -.5], [1, .5], [0, .5], [-1, .5], [-1, -.5], [-2, -.5], [-3, -.5], [-4, -.5]];
      steps.slice(0, length).forEach(([a, b], i) => stamps.push({ x: w / 2 + a * s, y: h / 2 + b * s, a: 0, i }));
    } else for (let i = 0; i < length; i++) {
      stamps.push({ x: x(i), y: y(i), a: Math.atan2(y(i) - y(i + 0.5), s / 2), i });
      path.push([x(i), y(i), i]);
    }
    draw(ctx, { paths: [path], stamps, n: length }, s, skin, t, env, { open: 0, blink: t % 3.4 < 0.12, dead: false });
  }

  return { layout, draw, preview };
})();

const Autopilot = (() => {
  // Finds the first step of the shortest safe route to food.
  // With no route, it picks the turn with the most open space around it.
  function choose(game) {
    const { board, snake } = game, W = board.cols;
    const start = snake.head;
    const blocked = new Set(snake.cells.slice(0, -1).map((c) => c.y * W + c.x));
    const goals = new Set(game.foods.map((f) => f.y * W + f.x));
    const moves = Boards.DIRS.map(([x, y]) => ({ x, y })).filter((d) => !(d.x === -snake.dir.x && d.y === -snake.dir.y));
    const next = (p, d) => { const c = game.cellAhead(p, d); return c && !blocked.has(c.y * W + c.x) ? c : null; };

    const seen = new Set([start.y * W + start.x]);
    let frontier = [];
    for (const d of moves) { const c = next(start, d); if (c) { frontier.push({ c, first: d }); seen.add(c.y * W + c.x); } }
    const firstSteps = [...frontier];
    let route = null;
    while (frontier.length && !route) {
      const wider = [];
      for (const node of frontier) {
        if (goals.has(node.c.y * W + node.c.x)) { route = node.first; break; }
        for (const [x, y] of Boards.DIRS) {
          const c = next(node.c, { x, y }), key = c && c.y * W + c.x;
          if (c && !seen.has(key)) { seen.add(key); wider.push({ c, first: node.first }); }
        }
      }
      frontier = wider;
    }
    const room = (from) => {
      const found = new Set([from.y * W + from.x]), queue = [from];
      while (queue.length && found.size < snake.length * 2 + 10) {
        const p = queue.pop();
        for (const [x, y] of Boards.DIRS) { const c = next(p, { x, y }), key = c && c.y * W + c.x; if (c && !found.has(key)) { found.add(key); queue.push(c); } }
      }
      return found.size;
    };
    const scored = firstSteps.map((n) => ({ dir: n.first, room: room(n.c) }));
    if (route) { const r = scored.find((n) => n.dir === route); if (r.room >= snake.length) return route; }
    scored.sort((a, b) => b.room - a.room);
    return scored.length ? scored[0].dir : null;
  }
  return { choose };
})();
