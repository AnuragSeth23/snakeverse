/* screens.js
   Builds the HTML of every menu screen. Each function returns text;
   app.js puts it on the page and handles the clicks (data-do="..."). */
const Screens = (() => {
  const S = () => Store.state;
  const num = (n) => Number(n || 0).toLocaleString(Settings.get('language'));
  // Player names are typed by people, so they are made safe before use.
  const safe = (text) => String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const coins = (n) => `<span class="coins">${icon('coin')}${num(n)}</span>`;
  const button = (label, action, arg = '', cls = '', ic = '') => `<button class="btn ${cls}" data-do="${action}" data-arg="${arg}">${ic ? icon(ic) : ''}<span>${label}</span></button>`;
  const page = (title, body, side = '') => `<div class="page"><div class="page-head"><button class="round" data-do="go" data-arg="home" aria-label="${t('Back')}">${icon('back')}</button><h1>${title}</h1>${side}</div>${body}</div>`;
  const meter = (value, goal) => `<div class="meter"><i style="width:${Math.min(100, value / goal * 100)}%"></i></div>`;

  function topbar() {
    const waiting = Missions.waiting(), { level } = Career.info();
    return `<button class="chip" data-do="go" data-arg="profile">${icon('user')}<span>${safe(S().profile.name)}</span><b class="lv">${t('Lv {n}', { n: level })}</b></button>
      <span class="gap"></span>
      <button class="chip" data-do="gift" aria-label="${t('Daily gift')}">${icon('gift')}${DailyGift.ready() ? '<i class="dot"></i>' : ''}</button>
      <button class="chip" data-do="go" data-arg="missions">${icon('list')}<span class="wide">${t('Daily missions')}</span>${waiting ? `<i class="dot"></i>` : ''}</button>
      <span class="chip still" title="${t('Coins')}">${coins(S().coins)}</span>`;
  }

  const menu = [['skins', 'snake', 'Select Snake'], ['modes', 'modes', 'Game Modes'], ['themes', 'palette', 'Themes'], ['options', 'gear', 'Settings'], ['achievements', 'medal', 'Achievements'], ['leaderboard', 'trophy', 'Leaderboard'], ['stats', 'chart', 'Statistics'], ['help', 'help', 'How to Play'], ['about', 'info', 'About Game'],
    ['powers', 'bag', 'Power-ups'], ['career', 'rise', 'Progress'], ['collection', 'book', 'Collection']];
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];

  const tips = ['Turn early. The snake moves on its own, so plan one square ahead.', 'Follow the edge when you are long. It keeps the middle open.', 'Diamonds vanish quickly. Leave one if the way back is blocked.', 'Mystery Food can shorten you, which is a gift when space is tight.', 'Slow Food is worth saving for a crowded board.', 'You can queue two quick turns to spin around in a tight space.', 'Turn off Wall collision in Settings for a gentler game.', 'The last square of your tail moves away as you arrive, so you can chase it.'];
  const tip = () => t(tips[Math.floor(Math.random() * tips.length)]);

  function home() {
    const mode = Modes.get(S().lastMode), saved = S().savedRun;
    return `<div class="home">
      <div class="handset">
        <h1 class="logo">SnakeVerse</h1><p class="tagline">${t('Ultimate Snake Game')}</p>
        <div class="lcd"><canvas id="demo" aria-hidden="true"></canvas></div>
      </div>
      <div class="controls">
        <div class="play-row">
          ${saved ? `<button class="navi" data-do="continue">${icon('play')}<span><b>${t('Continue')}</b><small>${t(Modes.get(saved.mode).name)}, ${t('Score').toLowerCase()} ${num(saved.score)}</small></span></button>` : ''}
          <button class="navi ${saved ? 'second' : ''}" data-do="play" data-arg="${mode.id}">${icon('play')}<span><b>${saved ? t('New Game') : t('Play Game')}</b><small>${t(mode.name)}${Modes.ranked(mode.id) && S().bestByMode[mode.id] ? `, ${t('Best').toLowerCase()} ${num(S().bestByMode[mode.id])}` : ''}</small></span></button>
        </div>
        <nav class="keypad" aria-label="${t('Main menu')}">${menu.map(([id, ic, label], i) => `<button class="key" data-do="go" data-arg="${id}"><b aria-hidden="true">${keys[i]}</b>${icon(ic)}<span>${t(label)}</span>${id === 'collection' && Collection.waiting() ? '<i class="dot"></i>' : ''}</button>`).join('')}</nav>
        <p class="tip">${tip()}</p>
      </div>
    </div>`;
  }

  // The Android app, stored next to index.html on the website.
  const APK = 'SnakeVerse.apk';

  const footer = () => `<p>© 2026 SnakeVerse <span aria-hidden="true">|</span> ${t('Developed by {name}', { name: '<strong>Anurag Seth</strong>' })}</p><nav>${PWA.installed() || PWA.iPhone() ? '' : `<a href="${APK}" download>${t('Android app')}</a>`}<button data-do="go" data-arg="about">${t('About')}</button><a href="privacy.html">${t('Privacy Policy')}</a></nav>`;

  function unlockText(item) {
    if (item.unlock.achievement) { const a = Achievements.list.find((x) => x.id === item.unlock.achievement); return `${icon('lock')}${t('Unlock with: {name}', { name: t(a.name) })}`; }
    if (item.unlock.level) return `${icon('lock')}${t('Reach player level {n}', { n: item.unlock.level })}`;
    return `${icon('lock')}${coins(item.unlock.coins)}`;
  }

  // The snake's age: its stage and how much food the next one needs.
  function growth(id) {
    const n = Evolution.stage(id), next = Evolution.stages[n + 1], from = Evolution.stages[n].food;
    return `<span class="growth"><b>${t(Evolution.stages[n].name)}</b>${next ? `${meter(Evolution.food(id) - from, next.food - from)}<small>${num(Evolution.food(id))}/${num(next.food)}</small>` : `<small>${t('Last stage')}</small>`}</span>`;
  }

  function skins() {
    const count = S().skins.owned.length;
    return page(t('Select Snake'), `<div class="bar-row">${button(t('Design my snake'), 'go', 'customize', 'main', 'brush')}<p class="note">${t('Snakes grow up as they eat. Each stage looks better and earns 5% more coins.')}</p></div><div class="cards snakes">${Skins.list.map((s) => {
      const own = Skins.owned(s.id), on = S().skins.selected === s.id;
      return `<button class="card ${on ? 'on' : ''} ${own ? '' : 'locked'}" data-do="skin" data-arg="${s.id}" aria-pressed="${on}">
        <canvas data-skin="${s.id}" width="10" height="10"></canvas>
        <strong>${t(s.name)}</strong><small>${t(s.about)}</small>${own ? growth(s.id) : ''}
        <em>${on ? `${icon('check')}${t('Selected')}` : own ? t('Tap to select') : unlockText(s)}</em></button>`;
    }).join('')}</div>`, `<span class="count">${count} / ${Skins.list.length}</span>`);
  }

  function themes() {
    return page(t('Themes'), `<div class="cards themes">${Themes.list.map((th) => {
      const own = S().themes.owned.includes(th.id), on = S().themes.selected === th.id;
      return `<button class="card ${on ? 'on' : ''} ${own ? '' : 'locked'}" data-do="theme" data-arg="${th.id}" aria-pressed="${on}">
        <canvas data-theme="${th.id}" width="10" height="10"></canvas>
        <strong>${t(th.name)}</strong><em>${on ? `${icon('check')}${t('Selected')}` : own ? t('Tap to select') : `${icon('lock')}${coins(th.price)}`}</em></button>`;
    }).join('')}</div>`, `<span class="count">${S().themes.owned.length} / ${Themes.list.length}</span>`);
  }

  function modes() {
    return page(t('Game Modes'), `<div class="cards modes">${Modes.list.map((m) => `
      <button class="card row ${S().lastMode === m.id ? 'on' : ''}" data-do="play" data-arg="${m.id}">
        <span class="badge">${icon(m.icon)}</span><span class="text"><strong>${t(m.name)}</strong><small>${t(m.about)}</small></span>
        <span class="best">${m.id === 'challenge' ? `${Object.keys(S().challenges).length}/${Challenges.list.length}` : m.id === 'zen' ? '' : m.id === 'duo' ? `${S().duo.p1}:${S().duo.p2}` : m.id === 'boss' ? `<small>${t('Boss {n}', { n: S().boss.level })}</small>${t(Boss.info(S().boss.level).name)}` : `<small>${t('Best')}</small>${num(S().bestByMode[m.id])}`}</span></button>`).join('')}</div>`);
  }

  function challenges() {
    return page(t('Challenges'), `${button(t('Random challenge'), 'challenge', 'random', 'main', 'dice')}
      <div class="cards modes">${Challenges.list.map((c) => {
        const done = S().challenges[c.id];
        return `<button class="card row" data-do="challenge" data-arg="${c.id}"><span class="badge ${done ? 'done' : ''}">${icon(done ? 'check' : 'target')}</span>
          <span class="text"><strong>${t(c.name)}</strong><small>${Challenges.describe(c)}</small></span><span class="best">${coins(done ? Math.ceil(c.coins / 4) : c.coins)}</span></button>`;
      }).join('')}</div>`);
  }

  function control(item) {
    const value = Settings.get(item.key), id = `set-${item.key}`, name = (label) => (item.raw ? label : t(label));
    if (item.type === 'toggle') return `<button class="switch" id="${id}" role="switch" aria-checked="${value}" aria-label="${t(item.label)}" data-do="toggle" data-arg="${item.key}"><i></i></button>`;
    if (item.type === 'range') return `<span class="slider"><input type="range" id="${id}" data-setting="${item.key}" min="${item.min}" max="${item.max}" step="${item.step}" value="${value}" aria-label="${t(item.label)}"><output>${value}${item.unit}</output></span>`;
    return `<span class="choice" role="group" aria-label="${t(item.label)}">${item.options.map(([v, label]) => `<button data-do="choose" data-arg="${item.key}:${v}" aria-pressed="${v === value}">${name(label)}</button>`).join('')}</span>`;
  }

  function options() {
    const groups = Settings.groups.map((g) => `<section class="panel"><h2>${t(g.title)}</h2>${g.items.filter((i) => !i.when || i.when(S().settings)).map((i) => `
      <div class="setting ${i.type}"><span class="text"><strong>${t(i.label)}</strong>${i.hint ? `<small>${t(i.hint)}</small>` : ''}</span>${control(i)}</div>`).join('')}</section>`).join('');
    return page(t('Settings'), `<div class="masonry">${groups}<section class="panel"><h2>${t('Game data')}</h2>
      <div class="setting"><span class="text"><strong>${t('Reset all game data')}</strong><small>${t('Erases scores, coins, snakes and settings on this device.')}</small></span>${button(t('Reset'), 'reset', '', 'danger', 'trash')}</div></section></div>
      <p class="note">${Store.available ? t('Changes save by themselves.') : t('This browser is blocking storage, so progress will be lost when you close the page.')}</p>`);
  }

  function achievements() {
    const done = Object.keys(S().achievements).length;
    return page(t('Achievements'), `<div class="cards modes">${Achievements.list.map((a) => {
      const got = S().achievements[a.id], now = got ? a.goal : Achievements.progress(a);
      const prize = Skins.list.find((s) => s.unlock.achievement === a.id);
      return `<div class="card row ${got ? 'got' : ''}"><span class="badge ${got ? 'done' : ''}">${icon(got ? 'star' : 'medal')}</span>
        <span class="text"><strong>${t(a.name)}</strong><small>${t(a.about)}${prize ? `. ${t('Unlocks {name}', { name: t(prize.name) })}` : ''}</small>${got ? '' : `${meter(now, a.goal)}<small>${num(now)} / ${num(a.goal)}</small>`}</span>
        <span class="best">${coins(a.coins)}</span></div>`;
    }).join('')}</div>`, `<span class="count">${done} / ${Achievements.list.length}</span>`);
  }

  const day = (time) => new Date(time).toLocaleDateString(Settings.get('language'), { day: 'numeric', month: 'short' });

  function leaderboard(filter = 'all') {
    const rows = Leaderboard.top(filter);
    const tabs = [{ id: 'all', name: 'All modes' }, ...Modes.list.filter((m) => Modes.ranked(m.id))];
    return page(t('Local leaderboard'), `<p class="note">${t('Best scores on this device. This is not an online leaderboard.')}</p>
      <div class="tabs">${tabs.map((m) => `<button data-do="board" data-arg="${m.id}" aria-pressed="${m.id === filter}">${t(m.name)}</button>`).join('')}</div>
      <section class="panel">${rows.length ? `<table><thead><tr><th>#</th><th>${t('Player')}</th><th class="hide">${t('Mode')}</th><th class="hide">${t('Length')}</th><th class="hide">${t('Date')}</th><th>${t('Score')}</th></tr></thead>
        <tbody>${rows.map((r, i) => `<tr class="${i < 3 ? 'top' : ''}"><td>${i + 1}</td><td>${safe(r.name)}<small class="only">${t(Modes.get(r.mode).name)}, ${day(r.date)}</small></td><td class="hide">${t(Modes.get(r.mode).name)}</td><td class="hide">${num(r.length)}</td><td class="hide">${day(r.date)}</td><td>${num(r.score)}</td></tr>`).join('')}</tbody></table>`
        : `<div class="empty"><p>${t('No scores here yet.')}</p>${button(t('Play Game'), 'play', filter === 'all' ? 'classic' : filter, 'main', 'play')}</div>`}</section>`);
  }

  const figure = (label, value) => `<div class="figure"><b>${value}</b><span>${label}</span></div>`;

  function stats() {
    const p = S().profile, recent = S().history.slice(0, 20).reverse(), high = Math.max(1, ...recent.map((r) => r.score));
    const foods = Object.entries(Foods.types).map(([id, f]) => ({ ...f, id, n: p.foodByType[id] || 0 })), most = Math.max(1, ...foods.map((f) => f.n));
    return page(t('Statistics'), `<section class="figures">${figure(t('Best score'), num(p.highScore))}${figure(t('Average score'), num(Statistics.average()))}${figure(t('Games played'), num(p.games))}${figure(t('Longest snake'), num(p.longest))}${figure(t('Food eaten'), num(p.food))}${figure(t('Playtime'), Statistics.clock(p.playtime))}${figure(t('Highest level'), num(p.highestLevel))}</section>
      <section class="panel"><h2>${t('Personal bests')}</h2><table><thead><tr><th>${t('Mode')}</th><th>${t('Length')}</th><th class="hide">${t('Level')}</th><th>${t('Time')}</th><th>${t('Score')}</th></tr></thead><tbody>${Modes.list.filter((m) => Modes.ranked(m.id) && S().bestByMode[m.id] !== undefined).map((m) => { const r = S().records[m.id] || {}; return `<tr><td>${t(m.name)}</td><td>${r.length ? num(r.length) : '–'}</td><td class="hide">${r.level ? num(r.level) : '–'}</td><td>${r.time ? Statistics.clock(r.time) : '–'}</td><td>${num(S().bestByMode[m.id])}</td></tr>`; }).join('') || `<tr><td colspan="5" class="none">${t('No games yet.')}</td></tr>`}</tbody></table></section>
      <div class="columns">
      <section class="panel"><h2>${t('Last 20 games')}</h2>${recent.length ? `<div class="spark">${recent.map((r) => `<i style="height:${Math.max(4, r.score / high * 100)}%" title="${t(Modes.get(r.mode).name)}: ${num(r.score)}"></i>`).join('')}</div><p class="note">${t('Highest bar: {n} points. Newest on the right.', { n: num(high) })}</p>` : `<p class="note">${t('Play a game and your scores will show up here.')}</p>`}</section>
      <section class="panel"><h2>${t('Food collected')}</h2>${foods.map((f) => `<div class="bar"><canvas data-food="${f.id}" width="10" height="10"></canvas><span>${t(f.name)}</span><div class="meter"><i style="width:${f.n / most * 100}%"></i></div><b>${num(f.n)}</b></div>`).join('')}</section></div>
      <section class="panel"><h2>${t('Game history')}</h2>${S().history.length ? `<table><thead><tr><th>${t('Mode')}</th><th class="hide">${t('Length')}</th><th class="hide">${t('Level')}</th><th>${t('Time')}</th><th>${t('Date')}</th><th>${t('Score')}</th></tr></thead><tbody>${S().history.map((r) => `<tr><td>${t(Modes.get(r.mode).name)}</td><td class="hide">${num(r.length)}</td><td class="hide">${r.level}</td><td>${Statistics.clock(r.time)}</td><td>${day(r.date)}</td><td>${num(r.score)}</td></tr>`).join('')}</tbody></table>` : `<p class="note">${t('No games yet.')}</p>`}</section>`);
  }

  /* ---- Progress: level, ranks and evolution ---- */
  function levelCard() {
    const me = Career.info(), next = Career.reward(me.level + 1);
    return `<section class="panel level-card"><div class="level"><b>${me.level}</b><span>${t('Level')}</span></div><div class="text"><h2>${t(me.rank.name)}</h2>${meter(me.have, me.need)}<small>${num(me.have)} / ${num(me.need)} XP</small>
      <small>${t('Next level: {n} coins and 1 {power}', { n: next.coins, power: t(Powers.get(next.power).name) })}</small></div></section>`;
  }
  function career() {
    const me = Career.info(), id = S().skins.selected, stage = Evolution.stage(id);
    return page(t('Progress'), `${levelCard()}<p class="note">${t('Food, score, time and wins all give XP.')}</p><div class="columns">
      <section class="panel"><h2>${t('Ranks')}</h2><ol class="ladder">${Career.ranks.map((r) => `<li class="${me.level >= r.level ? 'got' : ''} ${me.rank === r ? 'now' : ''}">${icon(me.level >= r.level ? 'check' : 'lock')}<span>${t(r.name)}</span><small>${t('Level {n}', { n: r.level })}</small></li>`).join('')}</ol></section>
      <section class="panel"><h2>${t('Snake evolution')}</h2><p>${t(Skins.get(id).name)}</p>${growth(id)}<ol class="ladder">${Evolution.stages.map((s, i) => `<li class="${stage >= i ? 'got' : ''} ${stage === i ? 'now' : ''}"><canvas data-skin="${id}" data-stage="${i}" width="10" height="10"></canvas><span>${t(s.name)}<small>${t(s.look)}${i ? `, +${i * 5}% ${t('Coins').toLowerCase()}` : ''}</small></span><small>${t('{n} food', { n: num(s.food) })}</small></li>`).join('')}</ol></section></div>`);
  }

  function powers() {
    return page(t('Power-ups'), `<p class="note">${t('Use them during a game with the buttons or keys 1 to 5. Each kind works once per game.')}</p><div class="cards modes">${Powers.list.map((p, i) => `<div class="card row"><span class="badge">${icon(p.icon)}<b class="have">${num(Powers.count(p.id))}</b></span>
      <span class="text"><strong>${t(p.name)} <kbd>${i + 1}</kbd></strong><small>${t(p.about)}</small></span><button class="btn ${S().coins >= p.price ? 'main' : ''}" data-do="buyPower" data-arg="${p.id}" aria-label="${t('Buy {name}', { name: t(p.name) })}, ${p.price}">${icon('coin')}<span>${p.price}</span></button></div>`).join('')}</div>
      <p class="note">${t('You also get them from Dragon Fruit and new levels.')}</p>`, `<span class="count">${coins(S().coins)}</span>`);
  }

  function collection() {
    const all = Object.entries(Foods.types), done = all.reduce((n, [id]) => n + Collection.claimed(id), 0);
    return page(t('Food collection'), `<p class="note">${t('Eat 10, 50 and 200 of each food to earn bronze, silver and gold.')}</p><div class="cards modes">${all.map(([id, f]) => {
      const n = Collection.eaten(id), next = Collection.next(id), got = Collection.claimed(id);
      return `<div class="card row"><canvas class="food" data-food="${id}" width="10" height="10"></canvas><span class="text"><strong>${t(f.name)}</strong><small>${t(f.info)}</small><span class="medals">${Collection.tiers.map((x, i) => `<i class="${x.name.toLowerCase()} ${i < got ? 'got' : ''}" title="${t(x.name)}: ${x.n}">${icon('medal')}</i>`).join('')}</span>${next ? `${meter(n, next.n)}<small>${num(n)} / ${num(next.n)}</small>` : `<small>${t('Complete')}: ${num(n)}</small>`}</span>
        <span class="best">${Collection.ready(id) ? button(t('Claim {n}', { n: next.coins }), 'claimFood', id, 'main') : next ? coins(next.coins) : ''}</span></div>`;
    }).join('')}</div>`, `<span class="count">${done} / ${all.length * Collection.tiers.length}</span>`);
  }

  const swatches = ['#48a944', '#2f9bff', '#ff4d74', '#ffb02e', '#8a5cff', '#20c5b5', '#f2f4ff', '#2b2f45'];
  const lookNames = { plain: 'Plain', stripes: 'Stripes', spots: 'Spots', diamonds: 'Diamonds', bands: 'Bands', zigzag: 'Zigzag', round: 'Round', big: 'Big', slit: 'Cobra', sleepy: 'Sleepy', angry: 'Angry', robot: 'Robot' };
  function customize() {
    const c = S().custom, on = S().skins.selected === 'custom';
    const paint = (key, label) => `<div class="setting choice"><strong>${t(label)}</strong><span class="paints" role="group" aria-label="${t(label)}">${swatches.map((x) => `<button class="swatch" style="background:${x}" data-do="design" data-arg="${key}:${x}" aria-pressed="${c[key] === x}" aria-label="${x}"></button>`).join('')}<label class="swatch any"><input type="color" data-paint="${key}" value="${c[key]}" aria-label="${t('Any colour')}">${icon('palette')}</label></span></div>`;
    const pick = (key, label, list) => `<div class="setting choice"><strong>${t(label)}</strong><span class="choice" role="group" aria-label="${t(label)}">${list.map((x) => `<button data-do="design" data-arg="${key}:${x}" aria-pressed="${c[key] === x}">${t(lookNames[x])}</button>`).join('')}</span></div>`;
    return page(t('My Snake'), `<div class="columns"><section class="panel sticky"><canvas class="big" data-skin="custom" width="10" height="10"></canvas>${growth('custom')}${on ? `<p class="center">${t('Selected')}</p>` : button(t('Use this snake'), 'skin', 'custom', 'main', 'check')}${button(t('Surprise me'), 'surprise', '', '', 'dice')}</section>
      <section class="panel">${paint('body', 'Body colour')}${paint('accent', 'Pattern colour')}${pick('pattern', 'Pattern', Skins.patterns)}${pick('eyes', 'Eyes', Skins.eyeStyles)}</section></div>`);
  }

  function profile() {
    const p = S().profile, fav = Statistics.favouriteSnake();
    return page(t('Player profile'), `${levelCard()}<div class="columns">
      <section class="panel"><label class="field" for="playerName"><span>${t('Player name')}</span><input id="playerName" maxlength="16" autocomplete="off" value="${safe(p.name)}"></label>
        <h2>${t('Favourite snake')}</h2><canvas class="big" data-skin="${fav}" width="10" height="10"></canvas><p class="center">${t(Skins.get(fav).name)}</p></section>
      <section class="panel"><h2>${t('Progress')}</h2><dl>${[['Games played', num(p.games)], ['Food eaten', num(p.food)], ['Highest score', num(p.highScore)], ['Distance travelled', t('{n} squares', { n: num(p.distance) })], ['Coins earned', num(p.coinsEarned)], ['Playtime', Statistics.clock(p.playtime)], ['Challenges won', num(p.challengesDone)], ['Unlocked snakes', `${S().skins.owned.length} / ${Skins.list.length}`], ['Achievements', `${Object.keys(S().achievements).length} / ${Achievements.list.length}`]].map(([k, v]) => `<div><dt>${t(k)}</dt><dd>${v}</dd></div>`).join('')}</dl></section></div>
      <section class="panel"><h2>${t('Unlocked snakes')}</h2><div class="owned">${S().skins.owned.map((id) => `<figure><canvas data-skin="${id}" width="10" height="10"></canvas><figcaption>${t(Skins.get(id).name)}</figcaption></figure>`).join('')}</div></section>`);
  }

  function missions() {
    return page(t('Daily missions'), `<p class="note">${t('Three new missions every day. Progress counts in any game.')}</p><div class="cards modes">${Missions.today().map((m, i) => {
      const ready = m.done >= m.goal;
      return `<div class="card row ${m.claimed ? 'got' : ''}"><span class="badge ${ready ? 'done' : ''}">${icon(ready ? 'check' : 'target')}</span><span class="text"><strong>${Missions.describe(m)}</strong>${meter(m.done, m.goal)}<small>${num(Math.min(m.done, m.goal))} / ${num(m.goal)}</small></span>
        <span class="best">${m.claimed ? t('Claimed') : ready ? button(t('Claim {n}', { n: m.coins }), 'claim', i, 'main') : coins(m.coins)}</span></div>`;
    }).join('')}</div>
      <section class="panel gift-panel"><div><h2>${t('Daily gift')}</h2><p>${DailyGift.ready() ? t('Your gift is ready.') : t('Collected. Come back tomorrow.')}</p></div>${button(t('Open'), 'gift', '', DailyGift.ready() ? 'main' : '', 'gift')}</section>`);
  }

  function help() {
    const keys = [['Arrow keys / W A S D', 'Turn the snake'], ['Space', 'Pause or resume'], ['Esc', 'Pause menu'], ['1 - 5', 'Use a power-up'], ['W A S D / Arrow keys', 'Two players'], ['Swipe', 'Turn on a touch screen'], ['On-screen buttons', 'Turn on a touch screen']];
    return page(t('How to Play'), `<div class="columns"><section class="panel"><h2>${t('The basics')}</h2><ol><li>${t('Steer the snake to the food. Each bite makes it one square longer.')}</li><li>${t('Hitting a wall or your own body ends the game, unless the mode says otherwise.')}</li><li>${t('Every 5 foods you go up a level and the snake speeds up.')}</li><li>${t('Spend coins on new snakes and themes.')}</li></ol>${button(t('Play the tutorial'), 'tutorial', '', 'main', 'play')}</section>
      <section class="panel"><h2>${t('Controls')}</h2><dl>${keys.map(([k, v]) => `<div><dt><kbd>${t(k)}</kbd></dt><dd>${t(v)}</dd></div>`).join('')}</dl></section></div>
      <section class="panel"><h2>${t('Food')}</h2><div class="foods">${Object.entries(Foods.types).map(([id, f]) => `<div><canvas data-food="${id}" width="10" height="10"></canvas><strong>${t(f.name)}</strong><small>${t(f.info)}</small></div>`).join('')}</div></section>
      <section class="panel"><h2>${t('Tips')}</h2><ul>${tips.map((x) => `<li>${t(x)}</li>`).join('')}</ul></section>`);
  }

  /* Your public contact links. Add them like this and they appear on the About page:
     ['LinkedIn', 'https://www.linkedin.com/in/your-name'], ['Email', 'mailto:you@example.com'] */
  const contacts = [];

  function about() {
    return page(t('About Game'), `<div class="columns"><section class="panel credit"><p>${t('Created & Developed By')}</p><h2>Anurag Seth</h2><canvas class="big" data-skin="${S().skins.selected}" width="10" height="10"></canvas></section>
      <section class="panel prose"><h2>SnakeVerse</h2><p>${t('A modern take on the snake game many of us first played on a small green phone screen.')}</p>
      <p>${t('Made with HTML, CSS and JavaScript on a canvas. No libraries. The pictures and sounds are drawn and played by code.')}</p>
      <p>${t('Your progress stays in this browser. Clearing browser data removes it.')}</p>${button(t('Full screen'), 'fullscreen', '', '', 'expand')}</section>
      <section class="panel"><h2>${t('App information')}</h2><dl>${[['Version', '2.0'], ['Release year', '2026'], ['Game Modes', Modes.list.length], ['Snakes', Skins.list.length], ['Themes', Themes.list.length], ['Languages', 'English, हिन्दी, Español']].map(([k, v]) => `<div><dt>${t(k)}</dt><dd>${v}</dd></div>`).join('')}</dl></section>
      ${PWA.portal ? '' : `<section class="panel"><h2>${t('Install the app')}</h2><p>${PWA.installed() ? t('SnakeVerse is installed on this device.') : PWA.iPhone() ? t('In Safari, tap Share, then Add to Home Screen.') : t('Adds an icon to your device and works without internet.')}</p>${PWA.installed() || PWA.iPhone() ? '' : `<div class="actions"><a class="btn main" href="${APK}" download>${icon('phone')}<span>${t('Download Android app')}</span></a>${button(t('Install'), 'install', '', '', 'download')}</div>`}</section>`}
      <section class="panel"><h2>${t('Contact')}</h2><p>${t('Developer')}: Anurag Seth</p>${contacts.length ? contacts.map(([label, url]) => `<a class="btn" href="${safe(url)}" rel="noopener" target="_blank">${icon('mail')}<span>${safe(label)}</span></a>`).join('') : `<p class="note">${t('Contact links will be added here.')}</p>`}<a class="link" href="privacy.html">${t('Privacy Policy')}</a></section></div>`);
  }

  /* ---- Animated pictures inside the cards ----
     The browser reports which pictures are on screen, and each frame paints
     as many as fit in a small time budget, so buttons always stay quick. */
  let pictures = [], turn = 0;
  const seen = new Map();
  const watcher = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting && e.boundingClientRect.width) seen.set(e.target, [e.boundingClientRect.width, e.boundingClientRect.height]); else seen.delete(e.target);
  }), { rootMargin: '60px' });
  function collectPictures() {
    const now = [...document.querySelectorAll('canvas[data-skin],canvas[data-theme],canvas[data-food]')], old = new Set(pictures);
    now.forEach((p) => { if (!old.delete(p)) watcher.observe(p); });
    old.forEach((p) => { watcher.unobserve(p); seen.delete(p); });      // no longer on the page
    pictures = now;
  }

  function paintPreviews(time) {
    const still = !Settings.get('animation'), end = performance.now() + (Settings.get('quality') === 'low' ? 1.5 : 3);
    for (let i = 0; i < pictures.length; i++) {
      const canvas = pictures[turn++ % pictures.length], size = seen.get(canvas);
      if (!size) continue;
      const rate = time - (canvas.painted || 0);
      if (canvas.painted && rate < 0.045) continue;
      canvas.painted = time;
      paintOne(canvas, size, still ? 1.2 : time);
      if (performance.now() > end) break;
    }
  }
  function paintOne(canvas, [w, h], time) {
    const dpr = Math.min(2, devicePixelRatio || 1), W = Math.round(w * dpr), H = Math.round(h * dpr);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    const c = canvas.getContext('2d'), { skin, food, theme, stage } = canvas.dataset;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
    if (skin) SnakeArt.preview(c, w, h, Skins.get(skin), time, { bright: Themes.current().bright, stage: stage ? Number(stage) : Evolution.stage(skin) }, stage ? 7 : 9);
    else if (food) Foods.draw(c, { type: food, x: 0, age: 1 }, w / 2, h / 2, Math.min(w, h) * 0.8, time, true);
    else paintTheme(c, w, h, Themes.get(theme), time, dpr);
  }
  // The sky, tiles and walls never move, so they are drawn once and kept.
  const scenes = new Map();
  function paintTheme(c, w, h, theme, time, dpr) {
    const s = Math.floor(h / 6), key = `${theme.id} ${w} ${h} ${dpr}`;
    if (!scenes.has(key)) {
      if (scenes.size > 30) scenes.clear();
      const scene = document.createElement('canvas');
      scene.width = Math.round(w * dpr); scene.height = Math.round(h * dpr);
      const sc = scene.getContext('2d'); sc.scale(dpr, dpr); paintScene(sc, w, h, s, theme);
      scenes.set(key, scene);
    }
    c.drawImage(scenes.get(key), 0, 0, w, h);
    c.save(); c.translate(0, s);
    Foods.draw(c, { type: 'apple', x: 0, age: 1 }, w - s * 1.4, s * 2.5, s, time, true);
    c.translate(-s * 0.8, s * 1.1); SnakeArt.preview(c, w - s, s * 2.8, Skins.current(), time, { bright: theme.bright }, 7);
    c.restore();
  }
  function paintScene(c, w, h, s, theme) {
    const cols = Math.ceil(w / s), g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, theme.sky[0]); g.addColorStop(1, theme.sky[1]); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.translate(0, s);
    for (let y = 0; y < 5; y++) for (let x = 0; x < cols; x++) { c.fillStyle = theme.tiles[(x + y) % 2]; c.fillRect(x * s, y * s, s, s); if (y === 0 || y === 4) Themes.drawWall(c, theme, x * s, y * s, s, x * 7 + y); }
  }

  return { topbar, home, skins, themes, modes, challenges, options, achievements, leaderboard, stats, profile, missions, help, about, career, powers, collection, customize, footer, paintPreviews, collectPictures, menu, keys, tip, coins, button, num, safe };
})();
