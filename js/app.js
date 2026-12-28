/* app.js
   Joins everything together: shows screens, handles clicks, starts games,
   and reacts to what the game reports (sound, toasts, saving, game over). */
(() => {
  const $ = (id) => document.getElementById(id);
  const S = () => Store.state;
  let screen = '', boardFilter = 'all', demo = null, coachStep = 0, coachTimer = 0, lastConfig = { mode: 'classic' }, bannerTimer = 0;
  const dialog = $('dialog');

  // Respect "reduce motion" the first time the game is opened.
  if (!S().profile.games && matchMedia('(prefers-reduced-motion: reduce)').matches) S().settings.animation = false;

  const game = new SnakeGame($('board'), { onEvent: onGameEvent });
  const playing = () => !$('play').hidden;

  /* ================= Screens ================= */

  function go(name) {
    screen = name;
    game.stop();
    $('play').hidden = true;
    $('screen').hidden = $('topbar').hidden = $('footer').hidden = false;
    clearTimeout(coachTimer);
    Sound.setTempo(1);
    render();
    scrollTo(0, 0);
    // A short fade that never blocks a click: it only changes how the page looks.
    if (Settings.get('animation')) $('screen').animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 160, easing: 'ease-out' });
  }

  const screenHtml = () => (screen === 'leaderboard' ? Screens.leaderboard(boardFilter) : Screens[screen]());

  function render() {
    $('topbar').innerHTML = Screens.topbar();
    $('footer').innerHTML = Screens.footer();
    $('screen').innerHTML = screenHtml();
    document.body.dataset.screen = screen;
    if (demo) { demo.stop(); demo = null; }
    if (screen === 'home') startDemo();
    Screens.collectPictures();
  }

  // Updates the screen in place. Only what changed is touched, so the scroll
  // position, keyboard focus and animated pictures all stay as they are.
  function refresh() {
    if (playing()) return;
    if (screen === 'home') { $('topbar').innerHTML = Screens.topbar(); return; }
    for (const [id, html] of [['topbar', Screens.topbar()], ['footer', Screens.footer()], ['screen', screenHtml()]]) {
      const fresh = document.createElement('div');
      fresh.innerHTML = html;
      morph($(id), fresh);
    }
    Screens.collectPictures();
  }
  function morph(now, next) {
    const a = [...now.childNodes], b = [...next.childNodes];
    b.forEach((to, i) => {
      const from = a[i];
      if (!from) return now.append(to);
      if (from.nodeType !== to.nodeType || from.nodeName !== to.nodeName) return from.replaceWith(to);
      if (from.nodeType === 3) { if (from.data !== to.data) from.data = to.data; return; }
      if (from.nodeType !== 1) return;
      const picture = from.nodeName === 'CANVAS';
      for (const { name } of [...from.attributes]) if (!to.hasAttribute(name) && !(picture && name === 'style')) from.removeAttribute(name);
      for (const { name, value } of [...to.attributes]) if (from.getAttribute(name) !== value && !(picture && (name === 'width' || name === 'height'))) from.setAttribute(name, value);
      if (from.nodeName === 'INPUT') { if (from !== document.activeElement) from.value = to.value; } else morph(from, to);
    });
    a.slice(b.length).forEach((extra) => extra.remove());
  }

  function startDemo() {
    if (demo) demo.stop();
    demo = new SnakeGame($('demo'), { demo: true });
    const box = { clientWidth: $('demo').parentElement.clientWidth - 12, clientHeight: $('demo').parentElement.clientHeight - 20 }, cell = Math.max(20, box.clientWidth / 19);
    demo.demoSize = [Math.max(8, Math.floor(box.clientWidth / cell - 0.9)), Math.max(6, Math.floor(box.clientHeight / cell - 0.9))];
    demo.start({ mode: 'classic', size: demo.demoSize });
  }

  // Applies theme, language and settings to the parts that are always on the page.
  function applyLook() {
    Themes.apply();
    document.documentElement.lang = Settings.get('language');
    document.body.classList.toggle('still', !Settings.get('animation'));
    document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = t(el.dataset.t); });
    $('play').classList.toggle('no-score', !Settings.get('showScore'));
    $('dpad').hidden = !Controls.showButtons();
    $('dpad2').hidden = $('dpad').hidden || !game.duo;
    $('play').classList.toggle('big-pad', Settings.get('padSize') === 'large');
    $('pauseButton').setAttribute('aria-label', t('Pause')); $('fullButton').setAttribute('aria-label', t('Full screen'));
    Backdrop.refresh();
    if (game.board) game.resize();
  }

  /* ================= Messages ================= */

  function toast(title, text = '', ic = 'star') {
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `${icon(ic)}<span><strong>${title}</strong>${text ? `<small>${text}</small>` : ''}</span>`;
    $('toasts').append(el);
    while ($('toasts').children.length > 4) $('toasts').firstChild.remove();
    setTimeout(() => { el.classList.add('leaving'); setTimeout(() => el.remove(), 300); }, 3200);
  }

  function openDialog(html, { kind = '', onCancel = null } = {}) {
    dialog.className = kind; dialog.innerHTML = html; dialog.onCancel = onCancel;
    if (!dialog.open) dialog.showModal();
    Screens.collectPictures();
    const first = dialog.querySelector('.main') || dialog.querySelector('button');
    if (first) first.focus();
  }
  function closeDialog() { if (!dialog.open) return; dialog.close(); dialog.innerHTML = ''; Screens.collectPictures(); }

  // Checks achievements and announces new ones, plus any snakes they unlock.
  function announce(run = null) {
    let fresh = Achievements.check(run);
    while (fresh.length) {
      fresh.forEach((a) => toast(t('Achievement: {name}', { name: t(a.name) }), t('+{n} coins', { n: a.coins }), 'medal'));
      Sound.play('achievement');
      const snakes = Skins.refreshUnlocks();
      snakes.forEach((s) => toast(t('New snake: {name}', { name: t(s.name) }), t('Choose it in Select Snake'), 'snake'));
      if (snakes.length) { Sound.play('unlock'); Store.save(); }
      fresh = Achievements.check(run);        // a reward can complete another goal
    }
  }

  /* ================= Playing ================= */

  function play(config, sure = false) {
    const duo = config.mode === 'duo';
    if (S().savedRun && !sure && !duo) {
      openDialog(`<h2>${t('You have a saved game')}</h2><p>${t('Starting a new game deletes it.')}</p><div class="actions">${Screens.button(t('Continue saved game'), 'continue', '', 'main', 'play')}${Screens.button(t('Start new game'), 'fresh')}</div>`);
      dialog.pending = config;
      return;
    }
    if (!duo) S().savedRun = null;
    if (!config.tutorial) S().lastMode = config.mode;
    Store.save();
    lastConfig = config;
    showGame();
    coachStep = !['duo', 'boss'].includes(config.mode) && (config.tutorial || !S().tutorialDone) ? 1 : 0;
    clearTimeout(coachTimer);
    setupPlay(duo);
    game.start(config);
    powerBar();
    showCoach();
    if (duo) hint($('dpad').hidden ? 'Player 1: W A S D. Player 2: arrow keys.' : 'Each player has a pad. You can also swipe your half of the board.');
    if (config.mode === 'boss') hint('Eat the blue orbs to hurt the boss. Avoid its body and the green venom.');
    updateHud();
  }

  // Labels and buttons that depend on the mode. This runs before the board is
  // measured, because the pads and power-ups take some of its space.
  function setupPlay(duo) {
    $('dpad2').hidden = $('dpad').hidden || !duo;
    $('play').classList.toggle('duo', duo);
    $('labelScore').textContent = t(duo ? 'Player 1' : 'Score'); $('labelBest').textContent = t(duo ? 'Player 2' : 'Best');
    $('powersA').hidden = $('powersB').hidden = duo;
    powerBar();
  }
  function powerBar() {
    const html = Powers.list.map((p, i) => {
      const n = Powers.count(p.id), used = game.used && game.used[p.id];
      return `<button class="power ${used ? 'used' : ''}" data-do="power" data-arg="${p.id}" ${used || !n ? 'disabled' : ''} aria-label="${t(p.name)}, ${n}, ${i + 1}" title="${t(p.name)} (${i + 1})">${icon(used ? 'check' : p.icon)}<b>${n}</b></button>`;
    });
    $('powersA').innerHTML = html.slice(0, 2).join(''); $('powersB').innerHTML = html.slice(2).join('');
  }
  function usePower(id) {
    if (!id || game.duo || game.state !== 'running') return;
    if (game.used[id] || !Powers.count(id)) { Sound.play('denied'); return; }
    if (game.use(id)) { Powers.take(id); Sound.play('unlock'); powerBar(); updateHud(); }
  }

  function showGame() {
    closeDialog();
    if (demo) { demo.stop(); demo = null; }
    $('screen').hidden = $('topbar').hidden = $('footer').hidden = true;
    $('count').innerHTML = '';
    $('play').hidden = false;
    $('banner').className = '';
    document.body.dataset.screen = 'play';
    applyLook();
    if (document.activeElement) document.activeElement.blur();
  }

  function continueRun() {
    const data = S().savedRun;
    if (!data) return go('home');
    lastConfig = { mode: data.mode, challenge: data.challenge };
    showGame(); coachStep = 0; showCoach();
    setupPlay(false);
    try { game.resume(data); powerBar(); updateHud(); }
    catch (err) { console.warn('SnakeVerse: the saved game could not be opened.', err); S().savedRun = null; Store.save(); go('home'); toast(t('The saved game could not be opened.'), '', 'info'); }
  }

  function pause() {
    if (!game.pause()) return;
    Sound.stopMusic();
    const setting = (key, ic, label) => `<button class="btn toggle" data-do="toggle" data-arg="${key}" role="switch" aria-checked="${Settings.get(key)}">${icon(ic)}<span>${t(label)}</span></button>`;
    openDialog(`<h2>${t('Paused')}</h2><p>${t(game.rules.name)}${game.challenge ? `: ${Challenges.describe(game.challenge)}` : ''}</p>
      <div class="actions">${Screens.button(t('Resume'), 'resume', '', 'main', 'play')}${Screens.button(t('Restart'), 'restart', '', '', 'retry')}${game.duo ? Screens.button(t('Home'), 'go', 'home', '', 'home') : `${Screens.button(t('Save and exit'), 'saveExit', '', '', 'save')}${Screens.button(t('End run'), 'endRun', '', '', 'check')}`}</div>
      <div class="pair">${setting('sound', 'sound', 'Sound effects')}${setting('music', 'music', 'Background music')}</div>`, { kind: 'pause', onCancel: resume });
  }
  function resume() { closeDialog(); game.unpause(); Sound.startMusic(); }
  function saveRun() { if (game.duo) return; S().savedRun = game.save(); Store.save(); }

  const inRun = () => playing() && ['running', 'countdown', 'paused'].includes(game.state);

  function onGameEvent(type, data) {
    if (type === 'count') {
      const el = $('count');
      el.innerHTML = `<b>${data.n || t('Go!')}</b>`;
      if (!data.n) setTimeout(() => { if (game.state !== 'countdown') el.innerHTML = ''; }, 450);
      Sound.play(data.n ? 'count' : 'go');
      if (!data.n) Sound.startMusic();
    }
    if (type === 'turn') { Sound.play('turn'); if (coachStep === 1) advanceCoach(); }
    if (type === 'eat') {
      Sound.play(data.type === 'apple' ? 'eat' : data.type === 'bonus' ? 'coin' : 'special');
      Sound.vibrate(data.type === 'apple' ? 15 : [15, 30, 25]);
      if (coachStep === 2 && game.eaten >= 2) advanceCoach();
      if (!game.duo) announce(game.result());
    }
    if (type === 'power') { Powers.give(data.id); Store.save(); powerBar(); }
    if (type === 'shield') { Sound.play('life'); Sound.vibrate(40); banner(t('Shield used'), ''); }
    if (type === 'hit') { Sound.play('coin'); Sound.vibrate(30); }
    if (type === 'level') { Sound.play('level'); Sound.setTempo(1 + Math.min(0.5, data.level * 0.03)); banner(t('Level {n}', { n: data.level }), t('+{n} coins', { n: 5 })); }
    if (type === 'bonus' && data.on) { Sound.play('win'); banner(t('Bonus round!'), t('10 seconds. Nothing can hurt you.')); }
    if (type === 'life') { Sound.play('life'); Sound.vibrate([60, 40, 60]); banner(game.rules.lives ? t('Spare life used') : t('Crash! 10 seconds lost'), ''); }
    if (type === 'tick') Sound.play('count');
    if (type === 'die') { Sound.play('over'); Sound.vibrate([120, 60, 180]); Sound.stopMusic(); }
    if (type === 'over') gameOver(data);
    if (type !== 'turn') updateHud();
  }

  function banner(title, text) {
    const el = $('banner');
    el.innerHTML = `<b>${title}</b>${text ? `<span>${text}</span>` : ''}`;
    clearTimeout(bannerTimer);
    if (!Settings.get('animation')) { el.className = 'show'; bannerTimer = setTimeout(() => { el.className = ''; }, 1700); return; }
    el.getAnimations().forEach((a) => a.cancel());
    el.animate([{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'none', offset: 0.12 }, { opacity: 1, transform: 'none', offset: 0.8 }, { opacity: 0, transform: 'none' }], { duration: 1700, easing: 'ease-out' });
  }

  // `quiet` records the run without showing the result (used by Restart).
  function gameOver(run, quiet = false) {
    Sound.stopMusic();
    if (run.duo) return duoOver(run.duo, quiet);
    if (run.won || run.reason === 'time') Sound.play('win');
    const news = Statistics.record(run);
    S().tutorialDone = S().tutorialDone || coachStep === 0; Store.save();
    announce();
    news.missions.forEach((m) => toast(t('Mission complete'), Missions.describe(m), 'list'));
    news.levels.forEach((l) => toast(t('Level up! You are level {n}', { n: l.level }), `${t('+{n} coins', { n: l.coins })}, +1 ${t(Powers.get(l.power).name)}`, 'rise'));
    if (news.levels.length) Skins.refreshUnlocks().forEach((s) => toast(t('New snake: {name}', { name: t(s.name) }), t('Choose it in Select Snake'), 'snake'));
    if (news.evolved) toast(t('{name} evolved!', { name: t(Skins.get(run.skin).name) }), t(Evolution.stages[news.evolved].name), 'snake');
    Store.save();
    if (quiet) return;
    if (news.newBest && Settings.get('animation')) game.effects.confetti(game.board.cols, game.board.rows);
    $('count').innerHTML = ''; $('coach').hidden = true;
    setTimeout(() => showResult(run, news), run.won ? 700 : 150);
  }

  function duoOver(duo, quiet) {
    if (duo.winner) { S().duo[`p${duo.winner}`]++; Store.save(); }
    if (quiet) return;
    $('count').innerHTML = ''; $('coach').hidden = true;
    Sound.play(duo.winner ? 'win' : 'over');
    const side = (n, skin) => `<div class="${duo.winner === n ? 'won' : ''}"><canvas data-skin="${skin}" width="10" height="10"></canvas><span>${t(`Player ${n}`)}</span><b>${S().duo[`p${n}`]}</b><small>${t('Food')}: ${duo[`p${n}`]}</small></div>`;
    setTimeout(() => {
      if (!playing() || game.state !== 'over') return;
      openDialog(`<h2>${duo.winner ? t('Player {n} wins!', { n: duo.winner }) : t('Draw')}</h2><p>${t('Rounds won so far')}</p><div class="versus">${side(1, game.skinId)}${side(2, duo.skin)}</div>
        <div class="actions">${Screens.button(t('Next round'), 'restart', '', 'main', 'retry')}${Screens.button(t('Reset score'), 'duoReset', '', '', 'trash')}${Screens.button(t('Home'), 'go', 'home', '', 'home')}</div>`, { kind: 'over', onCancel: () => go('home') });
    }, 150);
  }

  const reasons = { wall: 'You hit a wall.', self: 'You ran into your own tail.', time: "Time's up.", finished: 'Run finished.', goal: 'Goal reached.', full: 'You filled the whole board!', boss: 'The boss got you.', venom: 'You touched venom.' };

  function showResult(run, news) {
    if (!playing() || game.state !== 'over') return;
    const next = run.won && run.challenge && run.challenge.id !== 'random' ? Challenges.list[Challenges.list.findIndex((c) => c.id === run.challenge.id) + 1] : null;
    const total = run.coins + news.extras.reduce((n, e) => n + e.coins, 0);
    const beaten = run.boss && run.won;
    const title = beaten ? t('Boss defeated!') : run.won ? (run.challenge ? t('Challenge complete') : t('Perfect game')) : run.reason === 'time' || run.reason === 'finished' ? t('Well played') : t('Game over');
    openDialog(`<h2>${title}</h2><p>${beaten ? t('You beat {name}. A stronger boss is waiting.', { name: t(run.boss.name) }) : t(reasons[run.reason] || 'Run finished.')} ${run.challenge && !run.won ? Challenges.describe(run.challenge) + '.' : ''}</p>
      <div class="result"><canvas data-skin="${run.skin}" width="10" height="10"></canvas><span>${t('Score')}</span><b id="finalScore">${Screens.num(run.score)}</b>
        ${news.newBest ? `<em>${icon('trophy')}${t('New best for {mode}', { mode: t(Modes.get(run.mode).name) })}</em>` : run.mode !== 'zen' ? `<small>${t('Best')}: ${Screens.num(S().bestByMode[run.mode])}</small>` : ''}</div>
      <dl class="four"><div><dt>${t('Length')}</dt><dd>${run.length}</dd></div><div><dt>${t('Level')}</dt><dd>${run.level}</dd></div><div><dt>${t('Food')}</dt><dd>${run.eaten}</dd></div><div><dt>${t('Time')}</dt><dd>${Statistics.clock(run.time)}</dd></div></dl>
      <p class="earned">${Screens.coins(`${total}`)} ${t('earned')}<b class="xp">+${news.xp} XP</b>${news.place ? `<span>${t('Local rank {n}', { n: news.place })}</span>` : ''}</p>
      <div class="actions">${next ? Screens.button(t('Next challenge'), 'challenge', next.id, 'main', 'play') : ''}${Screens.button(t(beaten ? 'Next boss' : 'Play again'), 'restart', '', next ? '' : 'main', 'retry')}${Screens.button(run.challenge ? t('Challenges') : t('Change mode'), 'go', run.challenge ? 'challenges' : 'modes', '', 'modes')}${Screens.button(t('Home'), 'go', 'home', '', 'home')}</div>
      <p class="tip">${Screens.tip()}</p>`, { kind: 'over', onCancel: () => go('home') });
  }

  /* ---- The numbers around the board ---- */
  function updateHud() {
    if (!playing() || !game.board) return;
    const set = (id, v) => { const el = $(id); v = String(v); if (el.textContent === v) return; el.textContent = v; if (Settings.get('animation')) el.animate([{}, { transform: 'scale(1.3)', offset: 0.4 }, {}], 200); };
    if (game.duo) { set('hudScore', game.duo.p1); set('hudBest', game.duo.p2); }
    else {
    set('hudScore', Screens.num(game.score));
    set('hudBest', Screens.num(game.mode === 'zen' ? game.score : Math.max(S().bestByMode[game.mode] || 0, game.score)));
    set('hudLength', game.snake.length); set('hudLevel', game.level);
    }
    const pips = Array.from({ length: 5 }, (_x, i) => `<s class="${i < game.eaten % 5 ? 'on' : ''}"></s>`).join('');
    if ($('hudPips').innerHTML !== pips) $('hudPips').innerHTML = pips;

    const chips = [`<span class="pill">${icon(game.rules.icon)}${t(game.rules.name)}</span>`];
    if (game.challenge) { const g = game.challenge.goal; chips.push(`<span class="pill hot">${icon('target')}${Challenges.describe({ goal: g })}: ${Math.min(g.n, game.goalValue())}/${g.n}</span>`); }
    if (game.timed) chips.push(`<span class="pill ${game.timeLeft < 10 ? 'alarm' : 'hot'}">${icon('clock')}${Math.ceil(game.timeLeft)}s</span>`);
    if (game.boss) chips.push(`<span class="pill boss">${icon('skull')}${t(game.boss.name)}<span class="hp"><i style="width:${game.boss.hp / game.boss.maxHp * 100}%"></i></span>${game.boss.hp}/${game.boss.maxHp}</span>`);
    if (game.rules.lives) chips.push(`<span class="pill">${icon('heart')}${game.boss ? game.lives + 1 : game.lives}</span>`);
    if (game.duo) chips.push(`<span class="pill">${icon('trophy')}${S().duo.p1} : ${S().duo.p2}</span>`); else chips.push(`<span class="pill">${icon('coin')}${Math.round(game.coins)}</span>`);
    if (game.bonusLeft > 0) chips.push(`<span class="pill hot">${icon('gift')}${t('Bonus round!')} ${Math.ceil(game.bonusLeft)}s</span>`);
    if (game.boost.left > 0) chips.push(`<span class="pill hot">${icon(game.boost.kind === 'speed' ? 'bolt' : 'leaf')}${game.boost.kind === 'speed' ? t('Faster!') : t('Slower')} ${Math.ceil(game.boost.left)}s</span>`);
    if (game.shield) chips.push(`<span class="pill hot">${icon('shield')}${t('Shield')}</span>`);
    if (game.magnetLeft > 0) chips.push(`<span class="pill hot">${icon('magnet')}${Math.ceil(game.magnetLeft)}s</span>`);
    if (game.ghostLeft > 0) chips.push(`<span class="pill hot">${icon('ghost')}${Math.ceil(game.ghostLeft)}s</span>`);
    if (game.doubleLeft > 0) chips.push(`<span class="pill hot">×2 ${Math.ceil(game.doubleLeft)}s</span>`);
    const html = chips.join('');
    if ($('hudChips').last !== html) { $('hudChips').innerHTML = html; $('hudChips').last = html; }
  }

  // One line over the board that goes away by itself.
  function hint(text) {
    $('coach').innerHTML = `<p>${t(text)}</p><button data-do="closeHint">${t('OK')}</button>`; $('coach').hidden = false;
    clearTimeout(coachTimer); coachTimer = setTimeout(() => { $('coach').hidden = true; }, 6500);
  }

  /* ---- First-game coach: three short hints that follow what the player does ---- */
  function showCoach() {
    const touch = Controls.showButtons();
    const text = [null, touch ? 'Swipe the board or tap the buttons to turn.' : 'Press the arrow keys or W A S D to turn.', 'Now eat two apples. Each one makes you longer.', 'Stay off the walls and your own tail. You have got it!'][coachStep];
    $('coach').hidden = !text;
    if (text) $('coach').innerHTML = `<p>${t(text)}</p><button data-do="skipCoach">${t('Skip')}</button>`;
  }
  function advanceCoach() {
    coachStep++; showCoach();
    if (coachStep === 3) { clearTimeout(coachTimer); coachTimer = setTimeout(endCoach, 4000); }
  }
  function endCoach() { coachStep = 0; $('coach').hidden = true; S().tutorialDone = true; Store.save(); }

  /* ================= What each button does ================= */

  function buy(kind, id) {
    const isSkin = kind === 'skins', item = isSkin ? Skins.get(id) : Themes.get(id), price = isSkin ? item.unlock.coins : item.price;
    if (item.unlock && item.unlock.level) { Sound.play('denied'); toast(t('Locked'), t('Reach player level {n}', { n: item.unlock.level }), 'lock'); return; }
    if (!price) { const a = Achievements.list.find((x) => x.id === item.unlock.achievement); Sound.play('denied'); toast(t('Locked'), `${t(a.name)}: ${t(a.about)}`, 'lock'); return; }
    const short = price - S().coins, arg = `${kind}:${id}`;
    openDialog(`<canvas class="big" data-${isSkin ? 'skin' : 'theme'}="${id}" width="10" height="10"></canvas><h2>${t(item.name)}</h2>
      <p>${short > 0 ? t('You need {n} more coins. Play games and finish missions to earn them.', { n: Screens.num(short) }) : t('Unlock it for {n} coins? You have {have}.', { n: Screens.num(price), have: Screens.num(S().coins) })}</p>
      <div class="actions">${short > 0 ? Screens.button(t('Daily missions'), 'go', 'missions', 'main', 'list') : Screens.button(t('Unlock'), 'confirmBuy', arg, 'main', 'coin')}${Screens.button(t('Not now'), 'close')}</div>`);
    if (short > 0) Sound.play('denied');
  }

  const actions = {
    go: (arg) => { closeDialog(); go(arg); },
    close: closeDialog,
    play: (mode) => { if (mode === 'challenge') return go('challenges'); play({ mode }); },
    challenge: (id) => play({ mode: 'challenge', challenge: id === 'random' ? Challenges.random() : Challenges.get(id) }),
    tutorial: () => play({ mode: 'classic', tutorial: true }),
    skipCoach: endCoach,
    continue: continueRun,
    fresh: () => play(dialog.pending, true),
    closeHint: () => { $('coach').hidden = true; },
    pause, resume,
    power: usePower,
    buyPower: (id) => {
      const p = Powers.get(id);
      if (!Powers.buy(id)) { Sound.play('denied'); toast(t('You need {n} more coins. Play games and finish missions to earn them.', { n: Math.max(0, p.price - S().coins) }), '', 'coin'); return; }
      Sound.play('coin'); toast(`+1 ${t(p.name)}`, '', p.icon); refresh();
    },
    claimFood: (id) => { const n = Collection.claim(id); if (n) { Sound.play('coin'); toast(t('+{n} coins', { n }), t(Foods.types[id].name), 'medal'); announce(); refresh(); } },
    design: (arg) => { const at = arg.indexOf(':'); S().custom[arg.slice(0, at)] = arg.slice(at + 1); Store.save(); refresh(); },
    surprise: () => {
      const any = (list) => list[Math.floor(Math.random() * list.length)], color = () => '#' + Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, '0');
      S().custom = { body: color(), accent: color(), pattern: any(Skins.patterns), eyes: any(Skins.eyeStyles) }; Store.save(); refresh();
    },
    duoReset: () => { S().duo = { p1: 0, p2: 0 }; Store.save(); toast(t('Score reset'), '', 'users'); play(lastConfig, true); },
    install: async () => {
      if (PWA.ready) { if (await PWA.install()) toast(t('SnakeVerse is installed on this device.'), '', 'check'); }
      else toast(t('Install from the browser menu'), t(location.protocol === 'file:' ? 'Installing works on the website, not when opened as a file.' : 'Open the menu and choose Install or Add to Home screen.'), 'download');
    },
    restart: () => {
      if (inRun() && game.eaten && !game.duo) { game.stop(); gameOver({ ...game.result(), reason: 'finished' }, true); }
      play(lastConfig.challenge && lastConfig.challenge.id === 'random' && game.state === 'over' && game.won ? { mode: 'challenge', challenge: Challenges.random() } : lastConfig, true);
    },
    saveExit: () => { saveRun(); go('home'); closeDialog(); toast(t('Game saved'), t('Press Continue to carry on.'), 'save'); },
    endRun: () => { closeDialog(); game.finish('finished'); },
    skin: (id) => {
      if (!Skins.owned(id)) return buy('skins', id);
      S().skins.selected = id; Store.save(); refresh();
    },
    theme: (id) => {
      if (!S().themes.owned.includes(id)) return buy('themes', id);
      S().themes.selected = id; Store.save(); applyLook(); refresh();
    },
    confirmBuy: (arg) => {
      const [kind, id] = arg.split(':'), price = kind === 'skins' ? Skins.get(id).unlock.coins : Themes.get(id).price;
      if (S().coins < price || S()[kind].owned.includes(id)) return;
      S().coins -= price; S()[kind].owned.push(id); S()[kind].selected = id; Store.save();
      closeDialog(); Sound.play('unlock');
      toast(t('Unlocked: {name}', { name: t((kind === 'skins' ? Skins : Themes).get(id).name) }), '', kind === 'skins' ? 'snake' : 'palette');
      announce(); applyLook(); refresh();
    },
    toggle: (key, el) => { Settings.set(key, !Settings.get(key)); if (dialog.open) el.setAttribute('aria-checked', Settings.get(key)); else refresh(); },
    choose: (arg) => { const [key, value] = arg.split(':'); Settings.set(key, value); refresh(); },
    board: (mode) => { boardFilter = mode; refresh(); },
    claim: (i) => { const n = Missions.claim(Number(i)); if (n) { Sound.play('coin'); toast(t('+{n} coins', { n }), '', 'coin'); announce(); refresh(); } },
    gift: () => {
      const ready = DailyGift.ready(), streak = ready ? DailyGift.nextStreak() : S().reward.streak, today = (streak - 1) % 7;
      openDialog(`<h2>${t('Daily gift')}</h2><p>${ready ? t('Come back every day for a bigger gift.') : t('Collected. Come back tomorrow.')}</p>
        <div class="week">${DailyGift.amounts.map((n, i) => `<div class="${i < today || (i === today && !ready) ? 'past' : i === today ? 'now' : ''}"><small>${t('Day {n}', { n: i + 1 })}</small>${icon('coin')}<b>${n}</b></div>`).join('')}</div>
        <div class="actions">${ready ? Screens.button(t('Collect {n} coins', { n: DailyGift.amounts[today] }), 'collect', '', 'main', 'gift') : ''}${Screens.button(t('Close'), 'close')}</div>`);
    },
    collect: () => { const n = DailyGift.claim(); closeDialog(); if (n) { Sound.play('coin'); toast(t('+{n} coins', { n }), t('Daily gift'), 'gift'); announce(); } refresh(); },
    reset: () => openDialog(`<h2>${t('Reset all game data?')}</h2><p>${t('This erases scores, coins, snakes, achievements and settings. It cannot be undone.')}</p><div class="actions">${Screens.button(t('Keep my data'), 'close', '', 'main')}${Screens.button(t('Erase everything'), 'confirmReset', '', 'danger', 'trash')}</div>`),
    confirmReset: () => { Store.reset(); Sound.stopMusic(); closeDialog(); applyLook(); go('home'); toast(t('All game data was erased.'), '', 'trash'); },
    fullscreen: async () => {
      try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); }
      catch (err) { toast(t('Full screen is not available here.'), t('Try opening the game in its own browser tab.'), 'expand'); }
    },
  };

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-do]');
    if (!el || !actions[el.dataset.do]) return;
    actions[el.dataset.do](el.dataset.arg, el);     // the action first, then the sound
    Sound.unlock(); Sound.play('click');
  });
  // Starting the audio engine can take a moment on some devices, so it is done
  // once, just after the pressed button has been painted.
  const wake = () => { removeEventListener('pointerdown', wake); removeEventListener('keydown', wake); requestAnimationFrame(() => setTimeout(Sound.unlock)); };
  addEventListener('pointerdown', wake); addEventListener('keydown', wake);
  // iPhone shows the pressed look only when the page listens for touches.
  document.addEventListener('touchstart', () => {}, { passive: true });

  document.addEventListener('input', (e) => {
    const el = e.target;
    if (el.dataset.setting) { Settings.set(el.dataset.setting, el.value); el.nextElementSibling.textContent = el.value + (el.dataset.setting.includes('olume') || el.dataset.setting === 'customSpeed' ? '%' : ''); }
    if (el.dataset.paint) { S().custom[el.dataset.paint] = el.value; Store.saveSoon(); }
    if (el.id === 'playerName') { S().profile.name = el.value.trim() || 'Player 1'; Store.saveSoon(); $('topbar').innerHTML = Screens.topbar(); }
  });

  dialog.addEventListener('cancel', (e) => { e.preventDefault(); const fn = dialog.onCancel; closeDialog(); if (fn) fn(); });
  dialog.addEventListener('keydown', (e) => { if (e.code === 'Space' && dialog.className === 'pause' && e.target.dataset.do !== 'toggle' && !e.repeat) { e.preventDefault(); e.stopPropagation(); resume(); } });

  // Menu shortcuts: 1-9 press the keypad, Escape goes back.
  document.addEventListener('keydown', (e) => {
    if (playing() || dialog.open || e.ctrlKey || e.metaKey || e.altKey || e.target.matches('input')) return;
    if (e.key === 'Escape' && screen !== 'home') go('home');
    const key = screen === 'home' ? Screens.keys.indexOf(e.key) : -1;
    if (key >= 0) { Sound.play('click'); go(Screens.menu[key][0]); }
  });

  Settings.onChange((key) => {
    if (['colorMode', 'animation', 'language', 'showScore', 'touchButtons', 'padSize', 'quality', 'grid', 'wallCollision'].includes(key)) applyLook();
  });

  Controls.setup({
    surface: $('stage'), pad: $('dpad'), pad2: $('dpad2'), isPlaying: () => playing() && !dialog.open, isDuo: () => Boolean(game.duo),
    onTurn: (d, player) => game.turn(d, player), onPause: pause, onMenu: pause, onPower: (i) => usePower(Powers.list[i].id),
  });

  // Leaving the page pauses the game and saves it.
  function away() {
    Store.flush();
    if (playing() && game.state === 'dying') game.finish(game.reason);   // a lost game still counts
    if (!inRun()) return; if (game.state !== 'paused') pause(); saveRun();
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) away(); });
  addEventListener('blur', () => { if (inRun() && game.state !== 'paused') pause(); });
  addEventListener('pagehide', away);

  let resizeTimer = 0, lastWidth = innerWidth, lastHeight = innerHeight;
  addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { if (!playing()) {
      // Ignore the small height changes of a phone's address bar.
      if (innerWidth === lastWidth && Math.abs(innerHeight - lastHeight) < 160) return;
      lastWidth = innerWidth; lastHeight = innerHeight;
      if (screen === 'home') startDemo();
      Screens.collectPictures();
    }
  }, 120); });

  // The board refits whenever its box changes: turning the phone, full screen, bigger buttons.
  let fitted = '';
  new ResizeObserver(() => {
    const size = `${$('stage').clientWidth}x${$('stage').clientHeight}`;
    if (playing() && size !== fitted) { fitted = size; game.resize(); }
  }).observe($('stage'));

  /* ================= Start ================= */

  document.querySelectorAll('[data-dir]').forEach((b) => { b.innerHTML = icon('back'); });
  $('pauseButton').innerHTML = icon('pause'); $('fullButton').innerHTML = icon('expand');
  Backdrop.setup();
  Skins.refreshUnlocks();
  applyLook();
  PWA.onChange(() => { if (screen === 'about') refresh(); });
  // The opening screen shows once; the menu appears as it fades away.
  Splash.run(() => {
    go('home');
    if (Store.recovered) toast(t(Store.recovered === 'backup' ? 'Your save was damaged. The last good copy was restored.' : 'Your save was damaged and could not be read. Starting fresh.'), '', 'info');
    if (S().profile.games > 0 && DailyGift.ready()) actions.gift();
  });

  // One loop for the numbers around the board and the pictures on the cards.
  let lastHud = 0;
  (function paint(now) {
    requestAnimationFrame(paint);
    if (now - lastHud > 100) { lastHud = now; updateHud(); }
    Screens.paintPreviews(now / 1000);
  })(performance.now());

  // The Android back button calls this. False means "nothing to go back to": the app closes.
  function back() {
    if (document.getElementById('splash')) return false;
    if (dialog.open) { const fn = dialog.onCancel; closeDialog(); if (fn) fn(); return true; }
    if (playing()) { if (inRun()) pause(); return true; }
    if (screen !== 'home') { go('home'); return true; }
    return false;
  }

  // Used by the Android app, and handy for testing from the browser console.
  window.SnakeVerse = { game, go, play, back };
})();
