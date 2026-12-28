/* progress.js
   Long-term progress: player XP and ranks, snake evolution, the power-up
   inventory and the food collection. Everything is stored in Store.state. */
const Career = (() => {
  const ranks = [
    { level: 1, name: 'Hatchling' }, { level: 3, name: 'Crawler' }, { level: 5, name: 'Hunter' }, { level: 8, name: 'Viper' },
    { level: 12, name: 'Python' }, { level: 16, name: 'Cobra Master' }, { level: 22, name: 'Dragon Lord' }, { level: 30, name: 'Snake Legend' },
  ];
  // XP needed to go from this level to the next one.
  const need = (level) => 60 + (level - 1) * 40;

  function info(xp = Store.state.xp) {
    let level = 1, left = Math.max(0, xp);
    while (left >= need(level)) { left -= need(level); level++; }
    return { level, have: Math.floor(left), need: need(level), rank: [...ranks].reverse().find((r) => level >= r.level) };
  }

  const reward = (level) => ({ coins: 20 + level * 5, power: Powers.list[level % Powers.list.length].id });
  const earned = (run) => Math.round((run.eaten * 2 + run.score * 0.5 + run.time / 10 + (run.won ? 20 : 0)) * (run.mode === 'zen' ? 0.5 : 1)) + (run.bonusXp || 0);

  // Adds XP and hands out the reward of every level reached.
  function add(amount) {
    const before = info().level;
    Store.state.xp += amount;
    const after = info().level, ups = [];
    for (let level = before + 1; level <= after; level++) {
      const prize = reward(level);
      Store.addCoins(prize.coins); Powers.give(prize.power);
      ups.push({ level, ...prize });
    }
    return ups;
  }
  return { ranks, need, info, reward, earned, add };
})();

/* Each snake grows up by itself: food eaten while using it moves it through
   five stages. Every stage changes its look and adds 5% coins. */
const Evolution = (() => {
  const stages = [
    { food: 0, name: 'Baby', look: 'Plain look' }, { food: 40, name: 'Young', look: 'Golden back marks' }, { food: 120, name: 'Adult', look: 'Glowing aura' },
    { food: 300, name: 'Elder', look: 'Sparkling scales' }, { food: 700, name: 'Mythic', look: 'Crown' },
  ];
  const food = (id) => Store.state.evolution[id] || 0;
  function stage(id) { let n = 0; stages.forEach((s, i) => { if (food(id) >= s.food) n = i; }); return n; }
  function add(id, eaten) {
    const before = stage(id);
    Store.state.evolution[id] = food(id) + eaten;
    return stage(id) > before ? stage(id) : 0;
  }
  return { stages, food, stage, add, bonus: (n) => 1 + n * 0.05 };
})();

const Powers = (() => {
  const list = [
    { id: 'shield', name: 'Shield', icon: 'shield', price: 40, about: 'Survive one crash without losing length.' },
    { id: 'magnet', name: 'Magnet', icon: 'magnet', price: 30, about: 'Pulls in food up to 2 squares away for 10 seconds.' },
    { id: 'ghost', name: 'Ghost', icon: 'ghost', price: 35, about: 'Pass through your tail and the outer wall for 6 seconds.' },
    { id: 'double', name: 'Double', icon: 'double', price: 30, about: 'Double points for 15 seconds.' },
    { id: 'slow', name: 'Slow motion', icon: 'clock', price: 20, about: 'Slows the game for 8 seconds.' },
  ];
  const get = (id) => list.find((p) => p.id === id);
  const count = (id) => Store.state.powers[id] || 0;
  const give = (id, n = 1) => { Store.state.powers[id] = Math.min(99, count(id) + n); };
  function take(id) { if (count(id) < 1) return false; Store.state.powers[id]--; Store.save(); return true; }
  function buy(id) {
    const p = get(id);
    if (!p || Store.state.coins < p.price || count(id) >= 99) return false;
    Store.state.coins -= p.price; give(id); Store.save();
    return true;
  }
  return { list, get, count, give, take, buy };
})();

const Collection = (() => {
  const tiers = [{ n: 10, coins: 20, name: 'Bronze' }, { n: 50, coins: 60, name: 'Silver' }, { n: 200, coins: 150, name: 'Gold' }];
  const eaten = (id) => Store.state.profile.foodByType[id] || 0;
  const claimed = (id) => Math.min(tiers.length, Store.state.collection[id] || 0);
  const next = (id) => tiers[claimed(id)] || null;
  const ready = (id) => Boolean(next(id)) && eaten(id) >= next(id).n;
  function claim(id) {
    if (!Foods.types[id] || !ready(id)) return 0;
    const prize = next(id).coins;
    Store.state.collection[id] = claimed(id) + 1;
    Store.addCoins(prize); Store.save();
    return prize;
  }
  const waiting = () => Object.keys(Foods.types).filter(ready).length;
  return { tiers, eaten, claimed, next, ready, claim, waiting };
})();
