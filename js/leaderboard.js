/* leaderboard.js
   Best scores on THIS device only. Nothing is sent online. */
const Leaderboard = (() => {
  const LIMIT = 100;

  // Zen has no way to lose, so it is not ranked.
  function add(run) {
    if (!Modes.ranked(run.mode) || run.score <= 0) return null;
    const entry = { name: Store.state.profile.name, score: run.score, mode: run.mode, skin: run.skin, length: run.length, level: run.level, date: Date.now() };
    const table = Store.state.leaderboard;
    table.push(entry);
    table.sort((a, b) => b.score - a.score || a.date - b.date);
    table.length = Math.min(LIMIT, table.length);
    const place = table.indexOf(entry);
    return place < 0 ? null : place + 1;
  }

  const top = (mode = 'all', count = 20) => Store.state.leaderboard.filter((e) => mode === 'all' || e.mode === mode).slice(0, count);
  return { add, top };
})();
