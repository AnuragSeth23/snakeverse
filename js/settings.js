/* settings.js
   Lists every setting once. The settings screen is drawn from this list,
   and the game reads values through Settings.get('name').
   Changing a value saves it straight away. */
const Settings = (() => {
  const groups = [
    { title: 'Gameplay', items: [
      { key: 'speed', type: 'choice', label: 'Game speed', options: [['slow', 'Slow'], ['normal', 'Normal'], ['fast', 'Fast'], ['extreme', 'Extreme']] },
      { key: 'customSpeed', type: 'range', label: 'Fine-tune speed', min: 60, max: 160, step: 5, unit: '%' },
      { key: 'difficulty', type: 'choice', label: 'Difficulty', options: [['easy', 'Easy'], ['normal', 'Normal'], ['hard', 'Hard']], hint: 'Hard speeds up sooner and pays 50% more coins.' },
      { key: 'wallCollision', type: 'toggle', label: 'Wall collision', hint: 'Off lets the snake pass through the outer wall. No Wall and Zen always do.' },
    ] },
    { title: 'Board', items: [
      { key: 'boardSize', type: 'choice', label: 'Board size', options: [['small', 'Small'], ['medium', 'Medium'], ['large', 'Large'], ['custom', 'Custom']] },
      { key: 'customCols', type: 'range', label: 'Custom width', min: 12, max: 40, step: 1, unit: '', when: (s) => s.boardSize === 'custom' },
      { key: 'customRows', type: 'range', label: 'Custom height', min: 12, max: 40, step: 1, unit: '', when: (s) => s.boardSize === 'custom' },
      { key: 'boardShape', type: 'choice', label: 'Board shape', options: [['rectangle', 'Rectangle'], ['rounded', 'Rounded'], ['cross', 'Cross'], ['diamond', 'Diamond'], ['ring', 'Ring'], ['hourglass', 'Hourglass']], hint: 'Maze and Challenge use their own boards.' },
      { key: 'grid', type: 'toggle', label: 'Grid' },
    ] },
    { title: 'Sound', items: [
      { key: 'sound', type: 'toggle', label: 'Sound effects' },
      { key: 'soundVolume', type: 'range', label: 'Effects volume', min: 0, max: 100, step: 5, unit: '%' },
      { key: 'music', type: 'toggle', label: 'Background music' },
      { key: 'musicVolume', type: 'range', label: 'Music volume', min: 0, max: 100, step: 5, unit: '%' },
      { key: 'vibration', type: 'toggle', label: 'Vibration', hint: 'Works on phones that support it.' },
    ] },
    { title: 'Controls', items: [
      { key: 'sensitivity', type: 'range', label: 'Swipe sensitivity', min: 1, max: 10, step: 1, unit: '' },
      { key: 'touchButtons', type: 'choice', label: 'On-screen buttons', options: [['auto', 'Auto'], ['on', 'On'], ['off', 'Off']] },
      { key: 'padSize', type: 'choice', label: 'Button size', options: [['normal', 'Normal'], ['large', 'Large']] },
    ] },
    { title: 'Display', items: [
      { key: 'colorMode', type: 'choice', label: 'Appearance', options: [['dark', 'Dark'], ['light', 'Light']] },
      { key: 'animation', type: 'toggle', label: 'Animations' },
      { key: 'quality', type: 'choice', label: 'Graphics', options: [['auto', 'Auto'], ['high', 'High'], ['low', 'Battery saver']], hint: 'Auto lowers the detail if the game is not smooth.' },
      { key: 'showScore', type: 'toggle', label: 'Show score' },
      { key: 'language', type: 'choice', label: 'Language', raw: true, options: [['en', 'English'], ['hi', 'हिन्दी'], ['es', 'Español']] },
    ] },
  ];

  const byKey = {};
  groups.forEach((g) => g.items.forEach((item) => { byKey[item.key] = item; }));
  const listeners = [];

  // Returns a safe value even if the save holds something unexpected.
  function get(key) {
    const value = Store.state.settings[key];
    const item = byKey[key];
    if (item.type === 'choice' && !item.options.some(([id]) => id === value)) return item.options[0][0];
    if (item.type === 'range') return Math.min(item.max, Math.max(item.min, value));
    return value;
  }

  function set(key, value) {
    const item = byKey[key];
    if (!item) return;
    if (item.type === 'range') value = Number(value);
    if (item.type === 'toggle') value = Boolean(value);
    Store.state.settings[key] = value;
    if (item.type === 'range') Store.saveSoon(); else Store.save();
    listeners.forEach((fn) => fn(key, value));
  }

  const onChange = (fn) => listeners.push(fn);
  return { groups, get, set, onChange };
})();
