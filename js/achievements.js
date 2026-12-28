/* achievements.js
   Goals and rewards: achievements, challenge missions, the three daily
   missions, and the daily login gift. */
const Achievements = (() => {
  // value() reads the totals; when it reaches `goal`, the achievement unlocks.
  const list = [
    { id: 'firstFood', name: 'First Food', about: 'Eat your first food', goal: 1, coins: 10, value: (x) => x.food },
    { id: 'score10', name: 'Score 10', about: 'Score 10 points in one game', goal: 10, coins: 15, value: (x) => x.best },
    { id: 'score50', name: 'Score 50', about: 'Score 50 points in one game', goal: 50, coins: 40, value: (x) => x.best },
    { id: 'score100', name: 'Score 100', about: 'Score 100 points in one game', goal: 100, coins: 100, value: (x) => x.best },
    { id: 'level5', name: 'Reach Level 5', about: 'Reach level 5 in any mode', goal: 5, coins: 30, value: (x) => x.level },
    { id: 'level10', name: 'Reach Level 10', about: 'Reach level 10 in any mode', goal: 10, coins: 80, value: (x) => x.level },
    { id: 'food100', name: 'Eat 100 Foods', about: 'Eat 100 foods in total', goal: 100, coins: 50, value: (x) => x.food },
    { id: 'games10', name: 'Play 10 Games', about: 'Finish 10 games', goal: 10, coins: 30, value: (x) => x.games },
    { id: 'skins5', name: 'Unlock 5 Snakes', about: 'Own 5 different snakes', goal: 5, coins: 75, value: (x) => x.skins },
    { id: 'challenges10', name: 'Complete 10 Challenges', about: 'Win 10 challenge missions', goal: 10, coins: 150, value: (x) => x.challenges },
    { id: 'length25', name: 'Long One', about: 'Grow to 25 squares', goal: 25, coins: 40, value: (x) => x.length },
    { id: 'length50', name: 'Very Long One', about: 'Grow to 50 squares', goal: 50, coins: 120, value: (x) => x.length },
    { id: 'diamonds10', name: 'Gem Collector', about: 'Eat 10 diamonds', goal: 10, coins: 60, value: (x) => x.diamonds },
    { id: 'distance5000', name: 'Long Haul', about: 'Travel 5,000 squares', goal: 5000, coins: 60, value: (x) => x.distance },
    { id: 'coins1000', name: 'Saver', about: 'Earn 1,000 coins in total', goal: 1000, coins: 100, value: (x) => x.coins },
    { id: 'streak7', name: 'Seven in a Row', about: 'Collect the daily gift 7 days running', goal: 7, coins: 120, value: () => Store.state.reward.streak },
    { id: 'boss1', name: 'Boss Slayer', about: 'Defeat a boss', goal: 1, coins: 60, value: () => Store.state.boss.wins },
    { id: 'boss5', name: 'Boss Hunter', about: 'Defeat 5 bosses', goal: 5, coins: 200, value: () => Store.state.boss.wins },
    { id: 'player10', name: 'Veteran', about: 'Reach player level 10', goal: 10, coins: 150, value: () => Career.info().level },
    { id: 'mythic', name: 'Fully Grown', about: 'Evolve a snake to its last stage', goal: 4, coins: 250, value: () => Math.max(0, ...Object.keys(Store.state.evolution).map(Evolution.stage)) },
  ];

  // Adds the run in progress to the saved totals, so rewards appear mid-game.
  function totals(run) {
    const { profile: p, skins, bestByMode } = Store.state, zen = run && !Modes.ranked(run.mode);
    const n = (k) => (run ? run[k] || 0 : 0);
    return {
      food: p.food + n('eaten'), best: Math.max(p.highScore, zen ? 0 : n('score')), level: Math.max(p.highestLevel, zen ? 0 : n('level')),
      games: p.games, skins: skins.owned.length, challenges: p.challengesDone, length: Math.max(p.longest, zen ? 0 : n('length')),
      diamonds: (p.foodByType.diamond || 0) + (run ? run.foodByType.diamond || 0 : 0), distance: p.distance + n('distance'), coins: p.coinsEarned,
      modes: Object.keys(bestByMode).length,
    };
  }

  const progress = (item) => Math.min(item.goal, Math.floor(item.value(totals())));

  // Unlocks whatever has been reached and returns the new ones.
  function check(run = null) {
    const fresh = [];
    for (const item of list) {
      if (Store.state.achievements[item.id] || item.value(totals(run)) < item.goal) continue;
      Store.state.achievements[item.id] = Date.now();
      Store.addCoins(item.coins);
      fresh.push(item);
    }
    if (fresh.length) Store.save();
    return fresh;
  }

  return { list, check, progress };
})();

const Challenges = (() => {
  // goal.type: eat, score, length or survive     time: seconds allowed
  const list = [
    { id: 'c1', name: 'Warm-up', goal: { type: 'eat', n: 8 }, coins: 20 },
    { id: 'c2', name: 'Against the clock', goal: { type: 'eat', n: 10 }, time: 45, coins: 30 },
    { id: 'c3', name: 'Berry picker', goal: { type: 'eat', n: 3, food: 'strawberry' }, coins: 35 },
    { id: 'c4', name: 'Through the wall', goal: { type: 'score', n: 25 }, wrap: true, coins: 35 },
    { id: 'c5', name: 'Pillars', goal: { type: 'eat', n: 12 }, layout: 0, coins: 40 },
    { id: 'c6', name: 'Stay alive', goal: { type: 'survive', n: 60 }, pace: 1.4, coins: 45 },
    { id: 'c7', name: 'Growing up', goal: { type: 'length', n: 20 }, layout: 2, coins: 50 },
    { id: 'c8', name: 'Around the hole', goal: { type: 'score', n: 30 }, shape: 'ring', coins: 55 },
    { id: 'c9', name: 'Lost and hungry', goal: { type: 'eat', n: 10 }, maze: true, pace: 0.85, coins: 60 },
    { id: 'c10', name: 'Gold rush', goal: { type: 'eat', n: 4, food: 'golden' }, time: 90, coins: 65 },
    { id: 'c11', name: 'Fences', goal: { type: 'score', n: 35 }, layout: 4, coins: 75 },
    { id: 'c12', name: 'Full throttle', goal: { type: 'length', n: 25 }, pace: 1.7, coins: 100 },
  ];

  const pick = (items) => items[Math.floor(Math.random() * items.length)];
  function random() {
    const goal = pick([{ type: 'eat', n: pick([8, 10, 12, 15]) }, { type: 'score', n: pick([15, 20, 30]) }, { type: 'length', n: pick([12, 16, 20]) }, { type: 'survive', n: pick([40, 60, 75]) }, { type: 'eat', n: 2, food: pick(['strawberry', 'golden', 'bonus']) }]);
    const twist = pick([{}, { layout: pick([0, 1, 2, 3, 4, 5]) }, { wrap: true }, { maze: true, pace: 0.85 }, { pace: 1.4 }, { shape: pick(['ring', 'cross', 'hourglass']) }]);
    return { id: 'random', name: 'Random challenge', goal, ...twist, coins: 25 + goal.n };
  }

  function describe({ goal, time }) {
    const text = goal.type === 'eat' ? (goal.food ? t('Eat {n} × {food}', { n: goal.n, food: t(Foods.types[goal.food].name) }) : t('Eat {n} foods', { n: goal.n }))
      : goal.type === 'score' ? t('Score {n} points', { n: goal.n })
        : goal.type === 'length' ? t('Grow to {n} squares', { n: goal.n }) : t('Survive {n} seconds', { n: goal.n });
    return time ? `${text}. ${t('Time limit: {n} seconds', { n: time })}` : text;
  }
  return { list, random, describe, get: (id) => list.find((c) => c.id === id) };
})();

const Missions = (() => {
  const pool = [
    { type: 'food', goal: 30, coins: 30 }, { type: 'food', goal: 50, coins: 45 }, { type: 'kind', kind: 'strawberry', goal: 5, coins: 35 },
    { type: 'kind', kind: 'golden', goal: 3, coins: 35 }, { type: 'score', goal: 30, coins: 35 }, { type: 'score', goal: 60, coins: 60 },
    { type: 'games', goal: 3, coins: 25 }, { type: 'games', goal: 5, coins: 40 }, { type: 'level', goal: 4, coins: 35 }, { type: 'level', goal: 6, coins: 55 },
    { type: 'mode', kind: 'maze', goal: 1, coins: 30 }, { type: 'mode', kind: 'survival', goal: 1, coins: 30 }, { type: 'mode', kind: 'time', goal: 1, coins: 30 },
    { type: 'mode', kind: 'wall', goal: 1, coins: 30 }, { type: 'challenge', goal: 1, coins: 40 }, { type: 'length', goal: 18, coins: 40 }, { type: 'mode', kind: 'boss', goal: 1, coins: 40 },
  ];

  // The date decides today's three missions, one per type.
  function today() {
    const date = Store.today(), daily = Store.state.daily;
    if (daily.date === date && daily.missions.length === 3) return daily.missions;
    let seed = [...date].reduce((sum, ch) => (sum * 31 + ch.charCodeAt(0)) >>> 0, 7);
    const next = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
    const chosen = [];
    while (chosen.length < 3) { const m = pool[Math.floor(next() * pool.length)]; if (!chosen.some((c) => c.type === m.type)) chosen.push({ ...m, done: 0, claimed: false }); }
    daily.date = date; daily.missions = chosen;
    Store.save();
    return chosen;
  }

  // Adds a finished game to today's missions; returns those just completed.
  function record(run) {
    const finished = [];
    for (const m of today()) {
      const before = m.done;
      if (m.type === 'food') m.done += run.eaten;
      if (m.type === 'kind') m.done += run.foodByType[m.kind] || 0;
      if (m.type === 'games') m.done += 1;
      if (m.type === 'mode' && run.mode === m.kind) m.done += 1;
      if (m.type === 'challenge' && run.won && run.mode === 'challenge') m.done += 1;
      if (['score', 'level', 'length'].includes(m.type) && Modes.ranked(run.mode)) m.done = Math.max(m.done, run[m.type]);
      if (before < m.goal && m.done >= m.goal) finished.push(m);
    }
    return finished;
  }

  function claim(index) {
    const m = today()[index];
    if (!m || m.claimed || m.done < m.goal) return 0;
    m.claimed = true;
    Store.addCoins(m.coins);
    Store.save();
    return m.coins;
  }

  function describe(m) {
    const n = m.goal;
    return {
      food: () => t('Eat {n} foods', { n }), kind: () => t('Eat {n} × {food}', { n, food: t(Foods.types[m.kind].name) }), score: () => t('Score {n} points in one game', { n }),
      games: () => t('Play {n} games', { n }), level: () => t('Reach level {n}', { n }), mode: () => t('Play a game of {mode}', { mode: t(Modes.get(m.kind).name) }),
      challenge: () => t('Win a challenge'), length: () => t('Grow to {n} squares', { n }),
    }[m.type]();
  }
  const waiting = () => today().filter((m) => !m.claimed && m.done >= m.goal).length;
  return { today, record, claim, describe, waiting };
})();

const DailyGift = (() => {
  const amounts = [20, 30, 40, 50, 60, 80, 150];
  const ready = () => Store.state.reward.lastDate !== Store.today();
  // Missing a day starts the week again.
  const nextStreak = () => (Store.state.reward.lastDate === Store.today(-1) ? Store.state.reward.streak + 1 : 1);
  function claim() {
    if (!ready()) return 0;
    const streak = nextStreak(), coins = amounts[(streak - 1) % 7];
    Store.state.reward = { lastDate: Store.today(), streak };
    Store.addCoins(coins);
    Store.save();
    return coins;
  }
  return { amounts, ready, nextStreak, claim };
})();
