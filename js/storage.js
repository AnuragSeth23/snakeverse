/* storage.js
   One job: keep the player's saved data.
   Every other file reads and changes `Store.state`, then calls `Store.save()`.
   The whole state is one object, saved as JSON text in the browser's localStorage. */
const Store = (() => {
  const KEY = 'snakeverse.save.v1';

  // What a brand-new player starts with. New fields added here later are
  // merged into old saves automatically (see mergeDefaults).
  const defaults = () => ({
    settings: {
      speed: 'normal', customSpeed: 100, difficulty: 'normal',
      boardSize: 'medium', customCols: 24, customRows: 18, boardShape: 'rectangle',
      wallCollision: true, grid: true, showScore: true, animation: true,
      sound: true, soundVolume: 70, music: false, musicVolume: 40, vibration: true,
      sensitivity: 6, touchButtons: 'auto', padSize: 'normal', quality: 'auto', colorMode: 'dark', language: 'en',
    },
    profile: {
      name: 'Player 1', games: 0, food: 0, highScore: 0, totalScore: 0,
      distance: 0, coinsEarned: 0, playtime: 0, longest: 0, highestLevel: 0,
      challengesDone: 0, foodByType: {}, snakeUse: {},
    },
    coins: 50,
    xp: 0,
    evolution: {},         // { snakeId: food eaten while using it }
    custom: { body: '#2f9bff', accent: '#ffe14d', pattern: 'stripes', eyes: 'round' },
    powers: { shield: 1, magnet: 1, ghost: 1, double: 1, slow: 1 },
    collection: {},        // { foodId: number of prizes claimed }
    boss: { level: 1, wins: 0, lastWin: '' },
    duo: { p1: 0, p2: 0 },
    skins: { owned: ['classic', 'greenCobra', 'custom'], selected: 'greenCobra' },
    themes: { owned: ['nokia', 'dark', 'retro'], selected: 'nokia' },
    achievements: {},      // { achievementId: time it was unlocked }
    challenges: {},        // { challengeId: true }
    bestByMode: {},        // { modeId: best score }
    records: {},           // { modeId: { length, level, time } }
    lastMode: 'classic',
    leaderboard: [],
    history: [],
    daily: { date: '', missions: [] },
    reward: { lastDate: '', streak: 0 },
    savedRun: null,        // a paused game that can be continued
    tutorialDone: false,
  });

  const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

  // Copies saved values over the defaults, but only when the type matches,
  // so a damaged save can never crash the game.
  function mergeDefaults(base, saved) {
    if (!isObject(saved)) return base;
    for (const key of Object.keys(saved)) {
      const value = saved[key];
      if (!(key in base)) { base[key] = value; continue; }
      if (base[key] === null) base[key] = isObject(value) ? value : null;
      else if (isObject(base[key])) base[key] = mergeDefaults(base[key], value);
      else if (Array.isArray(base[key])) { if (Array.isArray(value)) base[key] = value; }
      else if (typeof value === typeof base[key] && !Number.isNaN(value)) base[key] = value;
    }
    return base;
  }

  // Removes single broken entries (a missing score, a word where a number belongs).
  function clean(s) {
    const good = (n) => typeof n === 'number' && Number.isFinite(n);
    const counters = (o) => { for (const k of Object.keys(o)) if (!good(o[k]) || o[k] < 0) delete o[k]; };
    for (const key of ['leaderboard', 'history']) s[key] = s[key].filter((e) => isObject(e) && typeof e.mode === 'string' && ['score', 'length', 'level', 'date'].every((k) => good(e[k])));
    for (const o of [s.bestByMode, s.evolution, s.collection, s.profile.foodByType, s.profile.snakeUse]) counters(o);
    for (const k of Object.keys(s.records)) if (!isObject(s.records[k])) delete s.records[k];
    for (const k of Object.keys(s.powers)) if (!good(s.powers[k]) || s.powers[k] < 0) s.powers[k] = 0;
    for (const [o, k, low] of [[s, 'coins', 0], [s, 'xp', 0], [s.boss, 'level', 1]]) if (!good(o[k]) || o[k] < low) o[k] = low;
    for (const o of [s.skins, s.themes]) o.owned = o.owned.filter((id) => typeof id === 'string');
    s.daily.missions = s.daily.missions.filter((m) => isObject(m) && good(m.goal) && good(m.done));
    for (const [k, fallback] of [['body', '#2f9bff'], ['accent', '#ffe14d']]) if (!/^#[0-9a-f]{6}$/i.test(s.custom[k])) s.custom[k] = fallback;
    if (s.savedRun && (!isObject(s.savedRun.board) || !isObject(s.savedRun.snake) || !good(s.savedRun.score))) s.savedRun = null;
    return s;
  }

  let available = true;    // false when the browser blocks localStorage
  let recovered = '';      // 'backup' or 'fresh' when the save was damaged
  let state = load(), timer = 0;

  function load() {
    const read = (key) => {
      const data = JSON.parse(localStorage.getItem(key));
      return isObject(data) ? clean(mergeDefaults(defaults(), data)) : null;
    };
    let text = null;
    try { text = localStorage.getItem(KEY); } catch (err) { available = false; }
    if (!text) return defaults();
    try {
      const good = read(KEY);
      if (!good) throw new Error('not a save');
      // A copy of the last good save, used if this one is ever damaged.
      try { localStorage.setItem(KEY + '.backup', text); } catch (err) { /* storage is full: play on without a copy */ }
      return good;
    } catch (err) {
      console.info('SnakeVerse: the save was damaged.', err.message);
      let old = null;
      try { old = read(KEY + '.backup'); } catch (err2) { /* the copy is damaged too */ }
      recovered = old ? 'backup' : 'fresh';
      return old || defaults();
    }
  }

  // For values that change many times a second, such as sliders.
  function saveSoon() { clearTimeout(timer); timer = setTimeout(save, 300); }
  function flush() { if (timer) save(); }

  function save() {
    clearTimeout(timer); timer = 0;
    if (!available) return false;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      return true;
    } catch (err) {
      available = false;
      console.warn('SnakeVerse: could not save.', err);
      return false;
    }
  }

  function reset() {
    state = defaults();
    try { localStorage.removeItem(KEY + '.backup'); } catch (err) { /* nothing to remove */ }
    return save();
  }

  function addCoins(amount) {
    state.coins += amount;
    if (amount > 0) state.profile.coinsEarned += amount;
  }

  // Today's date in the player's own time zone, as "2026-12-24".
  function today(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const two = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
  }

  return {
    get state() { return state; },
    get available() { return available; },
    get recovered() { return recovered; },
    save, saveSoon, flush, reset, addCoins, today,
  };
})();
