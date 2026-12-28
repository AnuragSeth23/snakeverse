/* boss.js
   The Boss Battle: a rival snake that hunts the player and spits venom.
   game.js calls these functions; the boss itself is plain data in game.boss. */
const Boss = (() => {
  const list = [
    { name: 'Shadow Fang', skin: 'shadow' }, { name: 'Inferno', skin: 'fire' }, { name: 'Iron Coil', skin: 'robot' },
    { name: 'Stormscale', skin: 'electric' }, { name: 'Void Dragon', skin: 'dragon' },
  ];
  // Every win brings a tougher boss. The five looks repeat after level 5.
  const info = (level) => ({
    ...list[(level - 1) % list.length], level, hp: Math.min(16, 5 + level), length: Math.min(14, 6 + level),
    pace: Math.min(0.85, 0.5 + level * 0.05), venom: Math.min(6, 2 + Math.ceil(level / 2)), coins: Math.min(200, 40 + level * 20),
  });

  function create(game, level) {
    const boss = { ...info(level), hazards: [], hurt: 0 };
    boss.maxHp = boss.hp;
    place(game, boss);
    return boss;
  }
  function place(game, boss) {
    boss.snake = new Snake(game.board.cols >> 1, 1, boss.snake ? boss.snake.length : boss.length);
    boss.progress = 1; boss.stun = 2; boss.spit = 5; boss.stuck = 0; boss.hazards = [];
  }

  function move(game) {
    const boss = game.boss, me = boss.snake, you = game.snake, front = game.cellAhead(you.head, you.dir);
    const options = Boards.DIRS.map(([x, y]) => ({ x, y })).filter((d) => !(d.x === -me.dir.x && d.y === -me.dir.y))
      .map((dir) => ({ dir, cell: game.cellAhead(me.head, dir) }))
      // It never steps into the square right in front of you: that would be unfair.
      .filter(({ cell }) => cell && !me.hits(cell.x, cell.y) && !you.covers(cell.x, cell.y) && !(front && front.x === cell.x && front.y === cell.y));
    if (!options.length) { if (++boss.stuck > 3) { place(game, boss); game.boardChanged(); } return; }
    boss.stuck = 0;
    const aim = { x: you.head.x + you.dir.x * 3, y: you.head.y + you.dir.y * 3 };
    const far = ({ cell }) => Math.abs(cell.x - aim.x) + Math.abs(cell.y - aim.y);
    options.sort((a, b) => far(a) - far(b));
    const choice = Math.random() < 0.72 ? options[0] : options[Math.floor(Math.random() * options.length)];
    me.dir = choice.dir; me.advance(choice.cell);
  }

  function spit(game) {
    const h = game.snake.head, d = game.snake.dir, spots = [];
    for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) {
      const p = { x: h.x + x, y: h.y + y };
      const straight = (x * d.x + y * d.y) > 0 && Math.abs(x * d.y) + Math.abs(y * d.x) === 0 && Math.abs(x) + Math.abs(y) < 4;
      if (Math.abs(x) + Math.abs(y) < 2 || straight || Boards.at(game.board, p.x, p.y) !== 0 || game.snake.covers(p.x, p.y)) continue;
      spots.push(p);
    }
    for (let i = 0; i < game.boss.venom && spots.length; i++) game.boss.hazards.push({ ...spots.splice(Math.floor(Math.random() * spots.length), 1)[0], warn: 1.5, left: 4 });
  }

  function update(game, dt) {
    const boss = game.boss;
    boss.hurt = Math.max(0, boss.hurt - dt);
    for (const z of boss.hazards) { if (z.warn > 0) z.warn -= dt; else z.left -= dt; }
    boss.hazards = boss.hazards.filter((z) => z.left > 0);
    if (boss.stun > 0) { boss.stun -= dt; return; }
    boss.spit -= dt;
    if (boss.spit <= 0) { boss.spit = Math.max(3.5, 6.5 - boss.level * 0.3); spit(game); }
    boss.progress += dt * game.speed * boss.pace;
    while (boss.progress >= 1) { boss.progress -= 1; move(game); }
  }

  // What is on this square? 'tail' can be bitten, 'body' and 'venom' hurt.
  function at(game, x, y) {
    const { snake, hazards } = game.boss, tail = snake.cells[snake.length - 1];
    if (tail.x === x && tail.y === y) return 'tail';
    if (snake.covers(x, y)) return 'body';
    return hazards.some((z) => z.x === x && z.y === y && z.warn <= 0) ? 'venom' : '';
  }

  function damage(game, bite = false) {
    const boss = game.boss, h = boss.snake.head;
    boss.hp = Math.max(0, boss.hp - 1); boss.stun = 1.3; boss.hurt = 0.5; boss.progress = 1;
    if (bite) boss.snake.shrink(2);
    if (Settings.get('animation')) { game.effects.burst(h.x + 0.5, h.y + 0.5, '#ff5b4d', 22, 8); game.effects.shake = 0.3; }
    game.effects.text(h.x + 0.5, h.y, '-1', '#ff8a7a');
    game.onEvent('hit', { hp: boss.hp });
    if (boss.hp <= 0) game.finish('boss', true);
  }

  function draw(game, c, s, time, animate) {
    const boss = game.boss;
    for (const z of boss.hazards) {
      const ready = z.warn <= 0, X = (z.x + 0.5) * s, Y = (z.y + 0.5) * s;
      c.globalAlpha = ready ? Math.min(0.95, z.left) : 0.45 + 0.3 * Math.sin(time * 14);
      c.fillStyle = '#7bea3c'; c.strokeStyle = '#25610d'; c.lineWidth = Math.max(1.5, s * 0.09);
      c.beginPath(); c.arc(X, Y, s * (ready ? 0.42 : 0.3), 0, 7);
      if (ready) c.fill(); c.stroke();
      if (ready) { c.fillStyle = '#25610d'; for (const [a, b] of [[-0.12, -0.06], [0.14, 0.02], [-0.02, 0.18]]) { c.beginPath(); c.arc(X + a * s, Y + b * s, s * 0.06, 0, 7); c.fill(); } }
    }
    c.globalAlpha = boss.hurt > 0 && animate && Math.sin(time * 40) > 0 ? 0.35 : 1;
    const h = boss.snake.head;
    c.save(); c.globalAlpha *= 0.28; c.fillStyle = '#ff3b3b'; c.beginPath(); c.arc((h.x + 0.5) * s, (h.y + 0.5) * s, s * 1.15, 0, 7); c.fill(); c.restore();
    SnakeArt.draw(c, SnakeArt.layout(boss.snake, s, animate ? Math.min(1, boss.progress) : 1), s, Skins.get(boss.skin), time, { bright: Themes.current().bright }, { open: 0, blink: false, dead: boss.hp <= 0 });
    c.globalAlpha = 1;
  }

  return { list, info, create, place, update, at, damage, draw };
})();
