/* game.js
   The game itself: modes, rules, scoring, levels, the clock and the drawing.
   It knows nothing about menus. When something happens it calls
   onEvent('eat', {...}) and app.js decides what to play, show or save. */
const Modes = (() => {
  /* walls: 'setting' follows the player's setting, 'solid' always hurts, 'wrap' never does
     foods: which special foods may appear   pace: speed multiplier   ramp: how fast it speeds up */
  const list = [
    { id: 'classic', name: 'Classic', icon: 'phone', about: 'The original. Eat, grow, and stay off the walls and your own tail.', walls: 'setting', foods: ['golden'], specials: 0.15, pace: 1, ramp: 0.012 },
    { id: 'endless', name: 'Endless', icon: 'infinity', about: 'One spare life, and another every 5 levels. A crash costs half your length.', walls: 'setting', pace: 0.95, ramp: 0.008, lives: 1, bonusRounds: true },
    { id: 'time', name: 'Time Challenge', icon: 'clock', about: '90 seconds on the clock. Golden Apples and Diamonds add 3. A crash costs 10.', walls: 'setting', pace: 1.15, ramp: 0.006, time: 90, apples: 3 },
    { id: 'survival', name: 'Survival', icon: 'flame', about: 'New rocks drop at every level and the speed climbs quickly.', walls: 'setting', pace: 1, ramp: 0.024, rocks: 2 },
    { id: 'speed', name: 'Speed', icon: 'bolt', about: 'Nearly double speed from the start. Every food is worth double points.', walls: 'setting', pace: 1.8, ramp: 0.008, pointRate: 2, bonusRounds: true },
    { id: 'wall', name: 'Wall', icon: 'wall', about: 'Walls stand inside the board, and the layout changes at every level.', walls: 'setting', pace: 0.95, ramp: 0.01, layouts: true },
    { id: 'maze', name: 'Maze', icon: 'maze', about: 'Hunt for food through corridors. Every game builds a new maze.', walls: 'solid', pace: 0.85, ramp: 0.008, maze: true },
    { id: 'nowall', name: 'No Wall', icon: 'loop', about: 'Leave through one side and come back on the opposite side.', walls: 'wrap', pace: 1, ramp: 0.012, bonusRounds: true },
    { id: 'zen', name: 'Zen', icon: 'leaf', about: 'No walls, no crashes, no hurry. Finish whenever you like.', walls: 'wrap', pace: 0.75, ramp: 0, safe: true, coinRate: 0.5 },
    { id: 'boss', name: 'Boss Battle', icon: 'skull', about: 'Eat orbs to hurt a rival snake, or bite its tail. Dodge its venom. You have 3 lives.', walls: 'setting', pace: 0.95, ramp: 0.004, lives: 2, main: 'orb', specials: 0.3, plain: true },
    { id: 'duo', name: 'Two Players', icon: 'users', about: 'Two snakes on one device. Make the other one crash. First to win the round scores.', walls: 'setting', pace: 1, ramp: 0.01, apples: 3, specials: 0, plain: true },
    { id: 'challenge', name: 'Challenge', icon: 'target', about: 'Short missions with a clear goal and a coin prize.', walls: 'solid', pace: 1, ramp: 0.01 },
  ];
  const get = (id) => list.find((m) => m.id === id) || list[0];
  // Zen cannot be lost and a two-player round has no single score, so neither is ranked.
  const ranked = (id) => id !== 'zen' && id !== 'duo';
  return { list, get, ranked };
})();

class SnakeGame {
  constructor(canvas, { onEvent = () => {}, demo = false } = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onEvent = onEvent;
    this.demo = demo;                      // demo = plays itself on the home screen
    this.effects = new Effects();
    this.floor = document.createElement('canvas');   // tiles and walls, drawn once
    this.state = 'idle';
    this.clock = 0;
    this.active = false;
    this.lowDetail = false;                // set by watchSpeed() on slow devices
    this.frame = this.frame.bind(this);
  }

  /* ================= Starting, saving, resuming ================= */

  start({ mode = 'classic', challenge = null, skin = Store.state.skins.selected, size = null } = {}) {
    const rules = Modes.get(mode), box = this.canvas.parentElement;
    const portrait = box.clientHeight > box.clientWidth;
    let [cols, rows] = size || (challenge ? (portrait ? [15, 20] : [20, 15]) : Boards.dimensions(portrait));
    if (rules.maze) { cols = Math.max(14, Math.round((cols + 1) / 3) * 3 - 1); rows = Math.max(11, Math.round((rows + 1) / 3) * 3 - 1); }
    const shape = challenge ? challenge.shape || 'rectangle' : rules.maze || rules.plain || this.demo ? 'rectangle' : Settings.get('boardShape');
    const layout = challenge ? challenge.layout ?? null : rules.layouts ? 0 : null;

    this.mode = mode; this.rules = rules; this.challenge = challenge; this.skinId = skin;
    this.board = Boards.create({ cols, rows, shape, layout, maze: rules.maze || Boolean(challenge && challenge.maze) });
    const duo = mode === 'duo', spot = duo ? { x: 3, y: Math.floor(rows * 0.7) } : Boards.startPosition(this.board);
    this.snake = new Snake(spot.x, spot.y, this.demo ? 9 : 3);
    this.reach = Boards.reachable(this.board, spot);
    Object.assign(this, {
      foods: [], score: 0, coins: 0, eaten: 0, level: 1, foodByType: {}, distance: 0, time: 0,
      longest: 3, lives: rules.lives || 0, bonusLeft: 0, boost: { kind: '', left: 0 }, doubleLeft: 0,
      timeLeft: challenge ? challenge.time || 0 : rules.time || 0, timed: Boolean(challenge ? challenge.time : rules.time),
      progress: 0, reason: '', won: false, mainFood: rules.main || 'apple', stage: Evolution.stage(skin),
      shield: false, ghostLeft: 0, magnetLeft: 0, used: {}, bonusXp: 0, boss: null, rival: null, duo: null,
    });
    if (duo) {
      this.rival = Snake.facingLeft(cols - 4, Math.floor(rows * 0.3));
      this.duo = { p1: 0, p2: 0, winner: 0, crashed: [false, false], skin: skin === 'fire' ? 'ice' : 'fire' };
    }
    if (mode === 'boss') this.boss = Boss.create(this, Store.state.boss.level);
    for (let i = 0; i < (rules.apples || 1); i++) this.addFood(this.mainFood);
    this.begin(this.demo ? 0 : 3);
  }

  begin(countdown) {
    this.effects.clear();
    this.countdown = countdown;
    this.progress = 1;                      // draw the snake settled in place
    this.state = countdown ? 'countdown' : 'running';
    this.resize();
    if (countdown) this.onEvent('count', { n: countdown });
    if (!this.active) { this.active = true; this.lastFrame = performance.now(); this.request = requestAnimationFrame(this.frame); }
  }

  // Everything needed to continue later, as plain data.
  save() {
    const keys = ['mode', 'challenge', 'skinId', 'board', 'foods', 'score', 'coins', 'eaten', 'level', 'foodByType', 'distance', 'time', 'longest', 'lives', 'bonusLeft', 'boost', 'doubleLeft', 'timeLeft', 'timed', 'mainFood', 'stage', 'shield', 'ghostLeft', 'magnetLeft', 'used', 'bonusXp', 'boss'];
    const data = Object.fromEntries(keys.map((k) => [k, this[k]]));
    data.snake = { cells: this.snake.cells, dir: this.snake.dir, growBy: this.snake.growBy, lastTail: this.snake.lastTail };
    return JSON.parse(JSON.stringify(data));
  }

  resume(data) {
    const { snake, ...rest } = JSON.parse(JSON.stringify(data));
    // The first line covers games saved by an older version.
    Object.assign(this, { mainFood: 'apple', stage: 0, shield: false, ghostLeft: 0, magnetLeft: 0, used: {}, bonusXp: 0, boss: null, rival: null, duo: null },
      rest, { rules: Modes.get(data.mode), won: false, reason: '' });
    if (this.boss) this.boss.snake = Object.assign(new Snake(0, 0), this.boss.snake, { queue: [] });
    this.snake = Object.assign(new Snake(0, 0), snake, { queue: [] });
    this.reach = Boards.reachable(this.board, this.snake.head);
    this.begin(3);
  }

  stop() { cancelAnimationFrame(this.request); this.active = false; this.state = 'idle'; }

  pause() {
    if (this.state !== 'running' && this.state !== 'countdown') return false;
    this.state = 'paused'; return true;
  }
  unpause() { if (this.state === 'paused') this.begin(3); }

  /* ================= Rules ================= */

  get safe() { return Boolean(this.rules.safe) || this.bonusLeft > 0 || this.ghostLeft > 0; }
  get wraps() {
    if (this.safe) return true;
    if (this.challenge) return Boolean(this.challenge.wrap);
    if (this.rules.walls === 'setting') return !Settings.get('wallCollision');
    return this.rules.walls === 'wrap';
  }

  // Steps per second.
  get speed() {
    if (this.demo) return 7;
    const base = { slow: 5, normal: 7.5, fast: 10.5, extreme: 14 }[Settings.get('speed')];
    const level = { easy: 0.88, normal: 1, hard: 1.12 }[Settings.get('difficulty')];
    const ramp = this.rules.ramp * { easy: 0.6, normal: 1, hard: 1.5 }[Settings.get('difficulty')];
    const growth = 1 + Math.min(0.9, this.eaten * ramp);
    const food = this.boost.left > 0 ? (this.boost.kind === 'speed' ? 1.5 : 0.6) : 1;
    const own = this.challenge ? this.challenge.pace || 1 : 1;
    return Math.min(28, base * (Settings.get('customSpeed') / 100) * this.rules.pace * level * growth * food * own);
  }

  // The square in front of p, or null when something solid is there.
  cellAhead(p, dir) {
    let x = p.x + dir.x, y = p.y + dir.y;
    const kind = Boards.at(this.board, x, y);
    if (kind === 0) return { x, y };
    if (kind === 1 || !this.wraps) return null;
    // Outside the board: keep going until the board starts again.
    const { cols, rows } = this.board;
    for (let i = 0; i < cols + rows; i++) {
      x = (x + cols) % cols; y = (y + rows) % rows;
      const here = Boards.at(this.board, x, y);
      if (here === 0) return { x, y };
      if (here === 1) return null;
      x += dir.x; y += dir.y;
    }
    return null;
  }

  turn(dir, player = 1) {
    if (this.state !== 'running' && this.state !== 'countdown') return;
    const snake = player === 2 && this.rival ? this.rival : this.snake;
    if (snake.turn(dir)) this.onEvent('turn', {});
  }

  /* ---- Power-ups: each kind works once per game ---- */
  canUse(id) { return this.state === 'running' && !this.duo && !this.used[id]; }
  use(id) {
    if (!this.canUse(id)) return false;
    this.used[id] = true;
    if (id === 'shield') this.shield = true;
    if (id === 'magnet') this.magnetLeft = 10;
    if (id === 'ghost') { this.ghostLeft = 6; this.paintFloor(); }
    if (id === 'double') this.doubleLeft = 15;
    if (id === 'slow') this.boost = { kind: 'slow', left: 8 };
    const h = this.snake.head;
    if (Settings.get('animation')) this.effects.ring(h.x + 0.5, h.y + 0.5, '#ffd75e');
    this.effects.text(h.x + 0.5, h.y - 0.4, t(Powers.get(id).name), '#ffd75e');
    return true;
  }

  // One move of both snakes. They move together, so neither has an advantage.
  stepDuo() {
    const a = this.snake, b = this.rival;
    a.takeTurn(); b.takeTurn();
    const na = this.cellAhead(a.head, a.dir), nb = this.cellAhead(b.head, b.dir);
    const crashed = (next, me, other) => !next || me.hits(next.x, next.y) || other.hits(next.x, next.y);
    const headOn = na && nb && na.x === nb.x && na.y === nb.y;
    const lost = [headOn || crashed(na, a, b), headOn || crashed(nb, b, a)];
    if (lost[0] || lost[1]) {
      Object.assign(this.duo, { crashed: lost, winner: lost[0] && lost[1] ? 0 : lost[0] ? 2 : 1 });
      [a, b].forEach((s, i) => { if (lost[i] && Settings.get('animation')) this.effects.burst(s.head.x + 0.5, s.head.y + 0.5, '#ff5b4d', 30, 9); });
      this.reason = 'duo'; this.state = 'dying'; this.dyingLeft = 0.9;
      return this.onEvent('die', { reason: 'duo' });
    }
    a.advance(na); b.advance(nb);
    [a, b].forEach((s, i) => {
      const k = this.foods.findIndex((f) => f.x === s.head.x && f.y === s.head.y);
      if (k < 0) return;
      const food = this.foods.splice(k, 1)[0], color = i ? '#ff8a4c' : '#8be36b';
      s.growBy += 2; this.eaten++; this.duo[i ? 'p2' : 'p1']++;
      if (Settings.get('animation')) this.effects.ring(food.x + 0.5, food.y + 0.5, color);
      this.effects.text(food.x + 0.5, food.y, '+1', color);
      this.addFood('apple');
      this.onEvent('eat', { type: 'apple', points: 1, coins: 0 });
    });
  }

  step() {
    if (this.duo) return this.stepDuo();
    if (this.demo) { const d = Autopilot.choose(this); if (d) this.snake.turn(d); }
    const snake = this.snake;
    snake.takeTurn();
    const next = this.cellAhead(snake.head, snake.dir);
    if (!next) return this.crash('wall');
    if (!this.safe && snake.hits(next.x, next.y)) return this.crash('self');
    if (this.boss && !this.safe) {
      const there = Boss.at(this, next.x, next.y);
      if (there === 'body') return this.crash('boss');
      if (there === 'venom') return this.crash('venom');
      if (there === 'tail') { Boss.damage(this, true); if (this.state !== 'running') return; }
    }
    snake.advance(next);
    this.distance++;
    this.longest = Math.max(this.longest, snake.length);
    const i = this.foods.findIndex((f) => f.x === next.x && f.y === next.y);
    if (i >= 0) this.eat(this.foods.splice(i, 1)[0]);
    if (this.magnetLeft > 0) {
      const { cols } = this.board, close = (f) => Math.max(Math.abs(f.x - next.x), Math.abs(f.y - next.y)) <= 2 && this.reach.has(f.y * cols + f.x);
      const pulled = this.foods.filter(close);
      this.foods = this.foods.filter((f) => !pulled.includes(f));
      for (const f of pulled) if (this.state === 'running') this.eat(f);
    }
    this.checkChallenge();
  }

  eat(food) {
    const type = Foods.types[food.type], fx = this.effects;
    let points = type.points, coins = type.coins, label = '';
    this.foodByType[food.type] = (this.foodByType[food.type] || 0) + 1;
    this.eaten++;
    if (!(this.rules.safe && this.snake.length > this.reach.size * 0.4)) this.snake.growBy++;

    if (food.type === 'speed' || food.type === 'slow') { this.boost = { kind: food.type, left: 6 }; label = food.type === 'speed' ? t('Faster!') : t('Slower'); }
    if (food.type === 'mystery') {
      const prize = ['points', 'coins', 'double', 'shrink'][Math.floor(Math.random() * 4)];
      if (prize === 'points') { points = 4 + Math.floor(Math.random() * 12); }
      if (prize === 'coins') { coins = 20; label = t('+{n} coins', { n: 20 }); }
      if (prize === 'double') { this.doubleLeft = 10; points = 2; label = t('Double points!'); }
      if (prize === 'shrink') { points = 3; this.snake.shrink(4); label = t('Shorter!'); }
    }
    if (food.type === 'starfruit') this.bonusXp += 10;
    if (food.type === 'dragonfruit') { const p = Powers.list[Math.floor(Math.random() * Powers.list.length)]; label = `+1 ${t(p.name)}`; this.onEvent('power', { id: p.id }); }
    if (food.type === 'bonus') label = t('+{n} coins', { n: coins });
    if (this.timed && !this.challenge && (food.type === 'golden' || food.type === 'diamond')) this.timeLeft += 3;

    points *= (this.rules.pointRate || 1) * (this.doubleLeft > 0 ? 2 : 1);
    this.score += points;
    this.earn(coins);

    const x = food.x + 0.5, y = food.y + 0.5;
    if (Settings.get('animation')) { fx.burst(x, y, type.color, food.type === this.mainFood ? 12 : 24); fx.ring(x, y, type.color); }
    fx.text(x, y - 0.4, label || `+${points}`, type.color);

    if (food.type === this.mainFood && !food.extra) {
      this.addFood(this.mainFood);
      const chance = this.challenge ? 0.4 : this.rules.specials ?? 0.42;
      if (Math.random() < chance && this.foods.filter((f) => f.life).length < 2) this.addFood(this.challenge && this.challenge.goal.food && Math.random() < 0.7 ? this.challenge.goal.food : Foods.roll(this.rules.foods));
    }
    if (this.state === 'over') return;       // that was the last free square
    this.onEvent('eat', { type: food.type, points, coins });
    if (this.boss && food.type === 'orb') Boss.damage(this);
    if (this.eaten % 5 === 0 && this.state === 'running') this.levelUp();
  }

  earn(coins) { this.coins += coins * (this.rules.coinRate || 1) * (Settings.get('difficulty') === 'hard' ? 1.5 : 1) * Evolution.bonus(this.stage); }

  levelUp() {
    this.level++;
    this.earn(5);
    if (this.rules.lives && this.level % 5 === 0) this.lives++;
    if (this.rules.layouts) this.changeLayout();
    if (this.rules.rocks) this.dropRocks(this.rules.rocks);
    this.onEvent('level', { level: this.level });
    if (this.rules.bonusRounds && this.level % 4 === 0) this.startBonusRound();
  }

  // 10 seconds of extra food where nothing can hurt you.
  startBonusRound() {
    this.bonusLeft = 10;
    for (let i = 0; i < 10; i++) this.addFood(['golden', 'strawberry', 'bonus', 'golden', 'diamond'][i % 5], { extra: true, life: 10 });
    this.onEvent('bonus', { on: true });
    this.paintFloor();
  }
  endBonusRound() {
    this.bonusLeft = 0;
    this.foods = this.foods.filter((f) => !f.extra);
    this.onEvent('bonus', { on: false });
    this.paintFloor();
  }

  // True when a new wall here would be unfair: on the snake or in its way.
  tooClose(x, y) {
    const h = this.snake.head, d = this.snake.dir;
    if (Math.abs(x - h.x) + Math.abs(y - h.y) < 4) return true;
    const ahead = (x - h.x) * d.x + (y - h.y) * d.y, side = Math.abs((x - h.x) * d.y) + Math.abs((y - h.y) * d.x);
    return (ahead > 0 && ahead < 9 && side < 2) || this.snake.covers(x, y);
  }

  changeLayout() {
    const { cols, rows } = this.board;
    const fresh = Boards.create({ cols, rows, layout: this.level - 1 });
    fresh.cells = fresh.cells.map((v, i) => {
      if (this.board.cells[i] === 2) return 2;
      return v === 1 && !this.tooClose(i % cols, Math.floor(i / cols)) ? 1 : 0;
    });
    this.board = fresh;
    this.boardChanged();
  }

  dropRocks(count) {
    const { cols, rows, cells } = this.board;
    for (let tries = 0; tries < 60 && count > 0; tries++) {
      const x = Math.floor(Math.random() * cols), y = Math.floor(Math.random() * rows);
      if (this.tooClose(x, y) || this.foods.some((f) => f.x === x && f.y === y) || !Boards.canBlock(this.board, x, y)) continue;
      cells[y * cols + x] = 1; count--;
      if (Settings.get('animation')) this.effects.burst(x + 0.5, y + 0.5, Themes.current().wall[1], 10, 4);
    }
    this.boardChanged();
  }

  boardChanged() {
    this.reach = Boards.reachable(this.board, this.snake.head);
    const { cols } = this.board;
    const lost = this.foods.filter((f) => !this.reach.has(f.y * cols + f.x));
    this.foods = this.foods.filter((f) => !lost.includes(f));
    lost.forEach((f) => this.addFood(f.type));
    this.paintFloor();
  }

  addFood(type, extra = {}) {
    if (!type) return;
    const { cols } = this.board, taken = new Set(this.snake.cells.map((c) => c.y * cols + c.x));
    this.foods.forEach((f) => taken.add(f.y * cols + f.x));
    if (this.rival) this.rival.cells.forEach((c) => taken.add(c.y * cols + c.x));
    if (this.boss) this.boss.snake.cells.concat(this.boss.hazards).forEach((c) => taken.add(c.y * cols + c.x));
    let free = [...this.reach].filter((k) => !taken.has(k));
    // Keep new food out of the snake's face when there is room elsewhere.
    const h = this.snake.head, far = free.filter((k) => Math.abs(k % cols - h.x) + Math.abs(Math.floor(k / cols) - h.y) > 3);
    if (far.length) free = far;
    if (!free.length) { if (type === this.mainFood && !this.foods.length && !this.boss && !this.duo) this.finish('full', true); return; }
    const k = free[Math.floor(Math.random() * free.length)];
    const longer = Settings.get('difficulty') === 'easy' ? 1.4 : Settings.get('difficulty') === 'hard' ? 0.8 : 1;
    const life = Foods.types[type].life * longer;
    this.foods.push({ type, x: k % cols, y: Math.floor(k / cols), life, left: life, age: 0, ...extra, ...(extra.life ? { left: extra.life } : {}) });
  }

  crash(reason) {
    if (this.demo) { this.state = 'dying'; this.dyingLeft = 1.2; return; }
    const h = this.snake.head;
    if (Settings.get('animation')) { this.effects.shake = 0.6; this.effects.burst(h.x + 0.5, h.y + 0.5, '#ff5b4d', 30, 9); }
    if (this.shield) { this.shield = false; this.onEvent('shield', {}); this.revive(true); return; }
    const second = this.lives > 0 || (this.timed && !this.challenge && this.timeLeft > 10);
    if (second) {
      if (this.lives > 0) this.lives--; else this.timeLeft -= 10;
      this.onEvent('life', { lives: this.lives });
      this.revive();
      return;
    }
    this.reason = reason;
    this.state = 'dying'; this.dyingLeft = 0.8; this.snake.queue = [];
    this.onEvent('die', { reason });
  }

  revive(whole = false) {
    const spot = Boards.startPosition(this.board), length = whole ? this.snake.length : Math.max(3, Math.ceil(this.snake.length / 2));
    this.snake = new Snake(spot.x, spot.y, length);
    this.reach = Boards.reachable(this.board, spot);
    const under = this.foods.filter((f) => this.snake.covers(f.x, f.y));
    this.foods = this.foods.filter((f) => !under.includes(f));
    under.forEach((f) => this.addFood(f.type));
    this.boost.left = 0;
    if (this.boss) Boss.place(this, this.boss);
    this.begin(3);
  }

  // How far along the challenge is.
  goalValue() {
    const g = this.challenge.goal;
    return Math.floor({ score: this.score, eat: g.food ? this.foodByType[g.food] || 0 : this.eaten, length: this.snake.length, survive: this.time }[g.type]);
  }
  checkChallenge() { if (this.challenge && this.state === 'running' && this.goalValue() >= this.challenge.goal.n) this.finish('goal', true); }

  // Ends the run. Used for time up, goals reached, and "End run".
  finish(reason, won = false) {
    if (this.state === 'over' || this.state === 'idle') return;
    this.reason = reason; this.won = won; this.state = 'over';
    if (won && Settings.get('animation')) this.effects.confetti(this.board.cols, this.board.rows);
    this.onEvent('over', this.result());
  }

  result() {
    return {
      mode: this.mode, challenge: this.challenge, won: this.won, reason: this.reason, skin: this.skinId,
      score: this.score, coins: Math.round(this.coins), eaten: this.eaten, level: this.level, length: this.longest,
      distance: this.distance, time: this.time, foodByType: { ...this.foodByType }, bonusXp: this.bonusXp,
      boss: this.boss ? { name: this.boss.name, level: this.boss.level, coins: this.boss.coins } : null, duo: this.duo,
    };
  }

  /* ================= Clock ================= */

  frame(now) {
    if (!this.active) return;
    this.request = requestAnimationFrame(this.frame);
    const dt = Math.max(0, Math.min(0.1, (now - this.lastFrame) / 1000));
    this.lastFrame = now;
    if (this.state === 'paused') return;            // nothing moves, so nothing is redrawn
    this.watchSpeed(dt);
    this.update(dt);
    this.render();
  }

  // Graphics on Auto: when frames arrive late for two seconds, draw fewer pixels.
  watchSpeed(dt) {
    if (this.state !== 'running' || this.lowDetail || Settings.get('quality') !== 'auto') return;
    this.pace = (this.pace || 0.016) * 0.98 + dt * 0.02;
    this.watched = (this.watched || 0) + 1;
    if (this.watched > 120 && this.pace > 0.024) { this.lowDetail = true; this.resize(); }
  }

  update(dt) {
    if (this.state !== 'paused') { this.clock += dt; this.effects.update(dt); this.foods.forEach((f) => { f.age += dt; }); }
    if (this.state === 'countdown') {
      const before = Math.ceil(this.countdown);
      this.countdown -= dt * 1.35;
      const after = Math.ceil(this.countdown);
      if (this.countdown <= 0) { this.state = 'running'; this.progress = 0.999; this.onEvent('count', { n: 0 }); }
      else if (after !== before) this.onEvent('count', { n: after });
    } else if (this.state === 'running') {
      this.time += dt;
      this.boost.left = Math.max(0, this.boost.left - dt);
      this.doubleLeft = Math.max(0, this.doubleLeft - dt);
      this.magnetLeft = Math.max(0, this.magnetLeft - dt);
      if (this.ghostLeft > 0) { this.ghostLeft = Math.max(0, this.ghostLeft - dt); if (!this.ghostLeft) this.paintFloor(); }
      if (this.boss) { Boss.update(this, dt); if (this.state !== 'running') return; }
      for (const f of this.foods) if (f.life) f.left -= dt;
      this.foods = this.foods.filter((f) => !f.life || f.left > 0);
      // On a nearly full board the main food may have had no room. Try again.
      if (!this.foods.some((f) => f.type === this.mainFood && !f.extra)) { this.addFood(this.mainFood); if (this.state !== 'running') return; }
      if (this.bonusLeft > 0) { this.bonusLeft -= dt; if (this.bonusLeft <= 0) this.endBonusRound(); }
      if (this.timed) {
        const before = Math.ceil(this.timeLeft);
        this.timeLeft -= dt;
        if (this.timeLeft <= 0) { this.timeLeft = 0; return this.finish('time'); }
        if (Math.ceil(this.timeLeft) !== before && this.timeLeft < 5) this.onEvent('tick', {});
      }
      if (this.challenge && this.challenge.goal.type === 'survive') { this.checkChallenge(); if (this.state !== 'running') return; }
      this.progress += dt * this.speed;
      while (this.progress >= 1 && this.state === 'running') { this.progress -= 1; this.step(); }
      if (this.state !== 'running') this.progress = 1;
    } else if (this.state === 'dying') {
      this.dyingLeft -= dt;
      if (this.dyingLeft <= 0) { if (this.demo) this.start({ size: this.demoSize, skin: this.skinId }); else this.finish(this.reason); }
    }
  }

  /* ================= Drawing ================= */

  // Fits the board into its box and redraws the floor.
  resize() {
    if (!this.board) return;
    const box = this.canvas.parentElement, { cols, rows } = this.board;
    const w = box.clientWidth, h = box.clientHeight;
    if (!w || !h) return;
    const s = Math.max(6, Math.floor(Math.min(w / (cols + 0.9), h / (rows + 0.9))));
    this.cell = s; this.pad = Math.max(3, Math.round(s * 0.42));
    this.dpr = Math.min(Settings.get('quality') === 'low' || (this.lowDetail && Settings.get('quality') === 'auto') ? 1 : 2, window.devicePixelRatio || 1);
    this.width = cols * s + this.pad * 2; this.height = rows * s + this.pad * 2;
    for (const c of [this.canvas, this.floor]) { c.width = this.width * this.dpr; c.height = this.height * this.dpr; }
    this.canvas.style.width = this.width + 'px'; this.canvas.style.height = this.height + 'px';
    this.paintFloor();
    if (this.state === 'paused') this.render();
  }

  // Tiles, walls and the outer edge. These rarely change, so they are kept as a picture.
  paintFloor() {
    if (!this.cell) return;
    const c = this.floor.getContext('2d'), { cols, rows } = this.board, s = this.cell, theme = Themes.current();
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.clearRect(0, 0, this.width, this.height); c.translate(this.pad, this.pad);
    this.clip = new Path2D();
    const grid = Settings.get('grid'), out = (x, y) => Boards.at(this.board, x, y) === 2;
    const edge = new Path2D();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (out(x, y)) continue;
      const X = x * s, Y = y * s;
      this.clip.rect(X, Y, s, s);
      if (out(x, y - 1)) { edge.moveTo(X, Y); edge.lineTo(X + s, Y); }
      if (out(x, y + 1)) { edge.moveTo(X, Y + s); edge.lineTo(X + s, Y + s); }
      if (out(x - 1, y)) { edge.moveTo(X, Y); edge.lineTo(X, Y + s); }
      if (out(x + 1, y)) { edge.moveTo(X + s, Y); edge.lineTo(X + s, Y + s); }
    }
    // The outer edge: a solid wall when it hurts, a dashed line when you can pass.
    c.lineCap = 'square';
    if (!this.wraps) {
      c.strokeStyle = theme.wall[2]; c.lineWidth = this.pad * 2; c.stroke(edge);
      c.strokeStyle = theme.wall[1]; c.lineWidth = this.pad * 1.1; c.stroke(edge);
    } else {
      c.strokeStyle = theme.tiles[0]; c.lineWidth = this.pad * 0.9; c.stroke(edge);
    }
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (out(x, y)) continue;
      c.fillStyle = theme.tiles[grid ? (x + y) % 2 : 0]; c.fillRect(x * s, y * s, s, s);
      if (grid) { c.strokeStyle = theme.line; c.globalAlpha = 0.45; c.lineWidth = 1; c.strokeRect(x * s + 0.5, y * s + 0.5, s, s); c.globalAlpha = 1; }
    }
    if (this.wraps) { c.strokeStyle = this.bonusLeft > 0 ? '#ffcf3f' : theme.accent; c.lineWidth = Math.max(2, s * 0.14); c.lineCap = 'butt'; c.setLineDash([s * 0.5, s * 0.5]); c.stroke(edge); c.setLineDash([]); }
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (this.board.cells[y * cols + x] === 1) Themes.drawWall(c, theme, x * s, y * s, s, x * 7 + y * 13);
  }

  render() {
    const c = this.ctx, s = this.cell, fx = this.effects, animate = Settings.get('animation'), time = animate ? this.clock : 0.7;
    if (!s) return;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.canvas.width, this.canvas.height);
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    if (fx.shake > 0 && animate) c.translate(Math.sin(this.clock * 70) * fx.shake * 8, Math.cos(this.clock * 61) * fx.shake * 8);
    c.drawImage(this.floor, 0, 0, this.width, this.height);
    c.translate(this.pad, this.pad);
    for (const f of this.foods) Foods.draw(c, f, (f.x + 0.5) * s, (f.y + 0.5) * s, s, this.clock, animate);

    c.save();
    if (this.wraps) c.clip(this.clip);
    if (this.boss) Boss.draw(this, c, s, time, animate);
    if (this.duo) { this.drawDuo(c, s, time, animate); c.restore(); fx.draw(c, s); return; }
    const dead = this.state === 'dying' || (this.state === 'over' && ['wall', 'self', 'boss', 'venom'].includes(this.reason));
    if (dead && this.state === 'dying' && animate) c.globalAlpha = Math.sin(this.clock * 28) > -0.2 ? 1 : 0.35;
    const h = this.snake.head, near = this.foods.reduce((m, f) => Math.min(m, Math.hypot(f.x - h.x, f.y - h.y)), 9);
    const move = animate ? Math.min(1, this.progress) : 1;
    if (this.ghostLeft > 0) c.globalAlpha = this.ghostLeft < 1.5 && Math.sin(time * 18) > 0 ? 0.85 : 0.5;
    SnakeArt.draw(c, SnakeArt.layout(this.snake, s, move), s, Skins.get(this.skinId), time, { bright: Themes.current().bright, stage: this.stage }, { open: dead ? 0 : Math.max(0, 1 - near / 2.6), blink: time % 3.4 < 0.12, dead });
    c.globalAlpha = 1;
    const X = (h.x + 0.5 - this.snake.dir.x * (1 - move)) * s, Y = (h.y + 0.5 - this.snake.dir.y * (1 - move)) * s;
    if (this.shield) { c.strokeStyle = '#8fe3ff'; c.lineWidth = Math.max(2, s * 0.12); c.beginPath(); c.arc(X, Y, s * (0.85 + 0.05 * Math.sin(time * 5)), 0, 7); c.stroke(); }
    if (this.magnetLeft > 0) { c.strokeStyle = '#ff6b8b'; c.lineWidth = Math.max(1.5, s * 0.08); c.setLineDash([s * 0.4, s * 0.3]); c.lineDashOffset = -time * s; c.beginPath(); c.arc(X, Y, s * 2.4, 0, 7); c.stroke(); c.setLineDash([]); }
    c.restore();
    fx.draw(c, s);
  }

  drawDuo(c, s, time, animate) {
    const move = animate ? Math.min(1, this.progress) : 1, over = this.state === 'dying' || this.state === 'over';
    [[this.snake, this.skinId], [this.rival, this.duo.skin]].forEach(([snake, skin], i) => {
      const dead = over && this.duo.crashed[i];
      if (dead && this.state === 'dying' && animate) c.globalAlpha = Math.sin(this.clock * 28) > -0.2 ? 1 : 0.35;
      SnakeArt.draw(c, SnakeArt.layout(snake, s, move), s, Skins.get(skin), time, { bright: Themes.current().bright }, { open: 0, blink: time % 3.4 < 0.12, dead });
      c.globalAlpha = 1;
    });
  }
}
