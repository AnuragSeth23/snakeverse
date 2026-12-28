/* statistics.js
   Adds each finished game to the player's totals and works out the
   numbers for the profile and statistics screens. */
const Statistics = (() => {
  // Called once when a game ends. Returns what is worth celebrating.
  function record(run) {
    const s = Store.state, p = s.profile, ranked = Modes.ranked(run.mode);
    const oldBest = s.bestByMode[run.mode] || 0;
    p.games++;
    p.food += run.eaten;
    p.distance += run.distance;
    p.playtime += run.time;
    for (const [type, n] of Object.entries(run.foodByType)) p.foodByType[type] = (p.foodByType[type] || 0) + n;
    p.snakeUse[run.skin] = (p.snakeUse[run.skin] || 0) + 1;
    p.totalScore += run.score;
    if (ranked) {
      p.longest = Math.max(p.longest, run.length);
      p.highestLevel = Math.max(p.highestLevel, run.level);
      p.highScore = Math.max(p.highScore, run.score);
    }
    const newBest = ranked && run.score > oldBest;
    if (ranked) s.bestByMode[run.mode] = Math.max(oldBest, run.score);

    if (ranked) {
      const r = s.records[run.mode] || (s.records[run.mode] = {});
      for (const k of ['length', 'level', 'time']) r[k] = Math.max(Number(r[k]) || 0, Math.round(run[k]));
    }

    const extras = [];
    if (run.won && run.boss) {
      extras.push({ label: 'Boss defeated', coins: run.boss.coins });
      if (s.boss.lastWin !== Store.today()) extras.push({ label: 'First boss today', coins: 50 });
      s.boss.wins++; s.boss.lastWin = Store.today(); s.boss.level = Math.max(s.boss.level, run.boss.level + 1);
    }
    if (newBest && oldBest > 0) extras.push({ label: 'New high score', coins: 25 });
    if (run.won && run.challenge) {
      p.challengesDone++;
      const first = run.challenge.id === 'random' || !s.challenges[run.challenge.id];
      if (run.challenge.id !== 'random') s.challenges[run.challenge.id] = true;
      extras.push({ label: 'Challenge complete', coins: first ? run.challenge.coins : Math.ceil(run.challenge.coins / 4) });
    }
    Store.addCoins(run.coins + extras.reduce((sum, e) => sum + e.coins, 0));

    const xp = Career.earned(run), levels = Career.add(xp), evolved = Evolution.add(run.skin, run.eaten);
    const place = Leaderboard.add(run);
    s.history.unshift({ mode: run.mode, score: run.score, length: run.length, level: run.level, time: Math.round(run.time), coins: run.coins, skin: run.skin, won: run.won, date: Date.now() });
    s.history.length = Math.min(50, s.history.length);
    const missions = Missions.record(run);
    s.savedRun = null;
    Store.save();
    return { newBest: newBest && run.score > 0, oldBest, extras, place, missions, xp, levels, evolved };
  }

  function favouriteSnake() {
    const uses = Object.entries(Store.state.profile.snakeUse).sort((a, b) => b[1] - a[1]);
    return uses.length ? uses[0][0] : Store.state.skins.selected;
  }
  const average = () => { const p = Store.state.profile; return p.games ? Math.round(p.totalScore / p.games * 10) / 10 : 0; };

  function clock(seconds) {
    const n = Math.floor(seconds), h = Math.floor(n / 3600), m = Math.floor(n / 60) % 60, s = n % 60;
    return h ? `${h}h ${m}m` : m ? `${m}m ${s}s` : `${s}s`;
  }
  return { record, favouriteSnake, average, clock };
})();
