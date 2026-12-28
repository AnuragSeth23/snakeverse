/* audio.js
   Every sound is made in code with the Web Audio API: no sound files and
   no copyright problems. Sound.play('eat') plays an effect.
   The music is an original tune that follows the selected theme. */
const Sound = (() => {
  let ctx = null, sfxGain = null, musicGain = null;
  let musicTimer = null, nextNoteTime = 0, stepIndex = 0;
  let tempo = 1, wantMusic = false;

  // Browsers only allow sound after the player clicks or presses a key,
  // so the audio engine is created on the first input.
  function unlock() {
    const Engine = window.AudioContext || window.webkitAudioContext;
    if (!Engine) return;
    try {
      if (!ctx) {
        ctx = new Engine();
        sfxGain = ctx.createGain(); sfxGain.connect(ctx.destination);
        musicGain = ctx.createGain(); musicGain.connect(ctx.destination);
        applyVolume();
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      if (wantMusic) startMusic();
    } catch (err) { console.warn('SnakeVerse: sound is unavailable.', err); }
  }

  function applyVolume() {
    if (!ctx) return;
    sfxGain.gain.value = Settings.get('sound') ? Settings.get('soundVolume') / 100 * 0.5 : 0;
    musicGain.gain.value = Settings.get('music') ? Settings.get('musicVolume') / 100 * 0.35 : 0;
  }

  // One note: frequency slides from `from` to `to`, then fades out.
  function note(from, to, start, length, type = 'square', volume = 0.3, out = sfxGain) {
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, start);
    if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, start + length);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(gain); gain.connect(out);
    osc.start(start); osc.stop(start + length + 0.02);
  }

  function noise(start, length, volume) {
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const source = ctx.createBufferSource(), gain = ctx.createGain();
    source.buffer = buffer; gain.gain.value = volume;
    source.connect(gain); gain.connect(sfxGain); source.start(start);
  }

  const melody = (notes, gap, length, type, volume) => (t) =>
    notes.forEach((f, i) => note(f, f, t + i * gap, length, type, volume));

  const effects = {
    click: (t) => note(720, 520, t, 0.05, 'square', 0.18),
    turn: (t) => note(300, 340, t, 0.03, 'triangle', 0.12),
    eat: (t) => { note(420, 840, t, 0.09, 'square', 0.25); note(840, 1260, t + 0.06, 0.08, 'triangle', 0.25); },
    special: melody([660, 880, 1175, 1568], 0.055, 0.12, 'triangle', 0.4),
    coin: melody([988, 1319], 0.07, 0.18, 'square', 0.2),
    level: melody([523, 659, 784, 1047], 0.09, 0.2, 'square', 0.25),
    unlock: melody([392, 523, 659, 784, 1047, 1319], 0.08, 0.28, 'triangle', 0.4),
    achievement: melody([784, 988, 1175, 1568], 0.1, 0.3, 'triangle', 0.4),
    count: (t) => note(440, 440, t, 0.12, 'square', 0.25),
    go: (t) => note(880, 880, t, 0.28, 'square', 0.25),
    life: (t) => { note(500, 160, t, 0.25, 'sawtooth', 0.25); noise(t, 0.15, 0.25); },
    over: (t) => { noise(t, 0.3, 0.4); [392, 330, 262, 196].forEach((f, i) => note(f, f * 0.94, t + 0.12 + i * 0.15, 0.22, 'square', 0.25)); },
    win: melody([523, 659, 784, 1047, 784, 1047, 1319], 0.11, 0.3, 'square', 0.25),
    denied: (t) => note(180, 130, t, 0.16, 'square', 0.25),
  };

  function play(name) {
    if (!ctx || !effects[name] || !Settings.get('sound')) return;
    try { effects[name](ctx.currentTime + 0.005); } catch (err) { /* a missed beep is harmless */ }
  }

  /* ---- Music: 64 steps, two voices. Numbers are positions in the scale. ---- */
  const LEAD = [0, , 2, , 4, , 2, , 5, , 4, , 2, , , , 1, , 3, , 5, , 3, , 4, , , , 2, , , , 0, , 2, , 4, , 7, , 6, , 5, , 4, , , , 3, , 4, , 1, , 2, , 0, , , , , , , ,];
  const BASS = [0, 0, 5, 5, 3, 3, 4, 4];
  const SCALES = { major: [0, 2, 4, 7, 9], minor: [0, 3, 5, 7, 10] };

  function pitch(root, scale, degree) {
    const s = SCALES[scale];
    return root * 2 ** ((s[degree % 5] + 12 * Math.floor(degree / 5)) / 12);
  }

  function schedule() {
    // Queue a little ahead of time so the rhythm stays steady.
    while (nextNoteTime < ctx.currentTime + 0.25) {
      const { root, scale } = Themes.current().music;
      const stepLength = 0.14 / tempo, i = stepIndex % 64;
      if (LEAD[i] !== undefined) note(pitch(root * 2, scale, LEAD[i]), pitch(root * 2, scale, LEAD[i]), nextNoteTime, stepLength * 1.8, 'square', 0.16, musicGain);
      if (i % 4 === 0) { const f = pitch(root / 2, scale, BASS[i >> 3]); note(f, f, nextNoteTime, stepLength * 3, 'triangle', 0.5, musicGain); }
      if (i % 4 === 2) { const f = pitch(root, scale, BASS[i >> 3] + 2); note(f, f, nextNoteTime, stepLength, 'triangle', 0.2, musicGain); }
      nextNoteTime += stepLength;
      stepIndex++;
    }
  }

  function startMusic() {
    wantMusic = true;
    if (!ctx || musicTimer || !Settings.get('music')) return;
    nextNoteTime = ctx.currentTime + 0.05;
    musicTimer = setInterval(schedule, 80);
  }

  function stopMusic() {
    clearInterval(musicTimer);
    musicTimer = null;
  }

  Settings.onChange((key, on) => {
    applyVolume();
    if (key === 'music') { if (on) startMusic(); else stopMusic(); }
  });

  // Stay silent while the tab is hidden.
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) { stopMusic(); ctx.suspend().catch(() => {}); }
    else { ctx.resume().catch(() => {}); if (wantMusic) startMusic(); }
  });

  return {
    unlock, play, startMusic, stopMusic,
    setTempo(value) { tempo = value; },
    vibrate(pattern) { if (Settings.get('vibration') && navigator.vibrate) { try { navigator.vibrate(pattern); } catch (e) { /* not allowed here */ } } },
    get musicPlaying() { return musicTimer !== null; },
  };
})();
