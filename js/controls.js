/* controls.js
   Turns keys, swipes and on-screen buttons into simple commands:
   turn(direction), pause and menu. app.js says what each command does. */
const Controls = (() => {
  const UP = { x: 0, y: -1 }, DOWN = { x: 0, y: 1 }, LEFT = { x: -1, y: 0 }, RIGHT = { x: 1, y: 0 };
  const directions = { up: UP, down: DOWN, left: LEFT, right: RIGHT };
  // event.code names the physical key, so WASD works on any keyboard layout.
  const keys = { ArrowUp: UP, KeyW: UP, ArrowDown: DOWN, KeyS: DOWN, ArrowLeft: LEFT, KeyA: LEFT, ArrowRight: RIGHT, KeyD: RIGHT };

  // Sensitivity 1 needs a long swipe (64 px); 10 needs a short one (10 px).
  const swipeDistance = () => 70 - Settings.get('sensitivity') * 6;

  const flip = { up: DOWN, down: UP, left: RIGHT, right: LEFT };
  const upright = matchMedia('(orientation: portrait)');

  // onTurn(direction, player): player 2 only exists in the two-player mode.
  function setup({ surface, pad, pad2, isPlaying, isDuo, onTurn, onPause, onMenu, onPower }) {
    document.addEventListener('keydown', (e) => {
      if (!isPlaying() || e.ctrlKey || e.metaKey || e.altKey) return;
      if (keys[e.code]) { e.preventDefault(); if (!e.repeat) onTurn(keys[e.code], isDuo() && e.code.startsWith('Arrow') ? 2 : 1); }
      else if (/^(Digit|Numpad)[1-5]$/.test(e.code)) { if (!e.repeat) onPower(Number(e.code.slice(-1)) - 1); }
      else if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) onPause(); }
      else if (e.code === 'Escape') { e.preventDefault(); if (!e.repeat) onMenu(); }
    });

    // Swipes: each time the finger travels far enough, the snake turns and the
    // measuring starts again, so one long drag can make several turns.
    // Every finger is followed on its own, so two players can swipe together:
    // player 2 has the top half of the board (or the right half when sideways).
    const fingers = new Map();
    surface.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      const box = surface.getBoundingClientRect();
      const second = upright.matches ? e.clientY < box.top + box.height / 2 : e.clientX > box.left + box.width / 2;
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, player: isDuo() && second ? 2 : 1 });
    });
    surface.addEventListener('pointermove', (e) => {
      const from = fingers.get(e.pointerId);
      if (!from || !isPlaying()) return;
      const dx = e.clientX - from.x, dy = e.clientY - from.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < swipeDistance()) return;
      onTurn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? RIGHT : LEFT) : (dy > 0 ? DOWN : UP), from.player);
      from.x = e.clientX; from.y = e.clientY;
    });
    for (const type of ['pointerup', 'pointercancel']) addEventListener(type, (e) => fingers.delete(e.pointerId));

    // Held upright, player 2 sits opposite and that pad is drawn upside down,
    // so its directions are flipped to match what the player sees.
    [pad, pad2].forEach((el, i) => {
      el.addEventListener('pointerdown', (e) => {
        const button = e.target.closest('[data-dir]');
        if (!button) return;
        e.preventDefault();
        if (isPlaying()) onTurn((i && upright.matches ? flip : directions)[button.dataset.dir], i + 1);
      });
      el.addEventListener('contextmenu', (e) => e.preventDefault());
    });
  }

  // Auto shows the buttons only on touch screens.
  function showButtons() {
    const choice = Settings.get('touchButtons');
    return choice === 'on' || (choice === 'auto' && matchMedia('(pointer: coarse)').matches);
  }

  return { setup, showButtons, directions };
})();
