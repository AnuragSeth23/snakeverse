/* boards.js
   Builds the playing field: its size, its shape, and any walls inside it.
   A board is a grid of numbers: 0 = free, 1 = wall, 2 = outside the shape. */
const Boards = (() => {
  const SIZES = { small: [16, 12], medium: [22, 16], large: [30, 21] };
  const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];

  // Phones held upright get a tall board; wide screens get a wide one.
  function dimensions(portrait) {
    const size = Settings.get('boardSize');
    if (size === 'custom') return [Settings.get('customCols'), Settings.get('customRows')];
    const [long, short] = SIZES[size];
    return portrait ? [short, long] : [long, short];
  }

  /* ---- Shapes: return true when a cell is inside the board ---- */
  const shapes = {
    rectangle: () => true,
    rounded: (x, y, c, r) => {
      const k = Math.min(c, r) * 0.3, dx = Math.max(k - x - 0.5, x + 0.5 - (c - k), 0), dy = Math.max(k - y - 0.5, y + 0.5 - (r - k), 0);
      return dx * dx + dy * dy <= k * k;
    },
    cross: (x, y, c, r) => {
      const a = Math.round(c * 0.25), b = Math.round(r * 0.25);
      return (x >= a && x < c - a) || (y >= b && y < r - b);
    },
    diamond: (x, y, c, r) => Math.abs((x + 0.5) / c - 0.5) + Math.abs((y + 0.5) / r - 0.5) <= 0.62,
    ring: (x, y, c, r) => !(Math.abs(x + 0.5 - c / 2) < c * 0.17 && Math.abs(y + 0.5 - r / 2) < r * 0.17),
    hourglass: (x, y, c, r) => c >= r
      ? Math.abs((y + 0.5) / r - 0.5) <= 0.26 + 0.6 * Math.abs((x + 0.5) / c - 0.5)
      : Math.abs((x + 0.5) / c - 0.5) <= 0.26 + 0.6 * Math.abs((y + 0.5) / r - 0.5),
  };

  /* ---- Wall Mode layouts: return true where a wall block belongs ---- */
  const layouts = [
    // four pillars
    (x, y, c, r) => [[0.27, 0.27], [0.73, 0.27], [0.27, 0.73], [0.73, 0.73]].some(([a, b]) => Math.abs(x - Math.round(c * a)) + Math.abs(y - Math.round(r * b)) <= 1),
    // two long bars
    (x, y, c, r) => (y === Math.round(r * 0.3) || y === Math.round(r * 0.7)) && x > c * 0.22 && x < c * 0.75,
    // corner brackets
    (x, y, c, r) => {
      const X = Math.min(x, c - 1 - x), Y = Math.min(y, r - 1 - y);
      return (X === 3 && Y >= 3 && Y < r * 0.38) || (Y === 3 && X >= 3 && X < c * 0.36);
    },
    // broken cross
    (x, y, c, r) => (x === c >> 1 && Math.abs(y - (r >> 1)) > 1 && y > 1 && y < r - 2) || (y === r >> 1 && Math.abs(x - (c >> 1)) > 2 && x > 1 && x < c - 2),
    // staggered fences
    (x, y, c, r) => x % 5 === 3 && x < c - 2 && ((x - 3) / 5 % 2 ? y < r * 0.62 : y > r * 0.36),
    // open rooms
    (x, y, c, r) => {
      const X = Math.abs(x - (c - 1) / 2), Y = Math.abs(y - (r - 1) / 2), w = Math.floor(c * 0.3) + (c % 2 ? 0 : 0.5), h = Math.floor(r * 0.28) + (r % 2 ? 0 : 0.5);
      return ((X === w && Y <= h) || (Y === h && X <= w)) && X > 1.5 && Y > 1.5;
    },
  ];

  function create({ cols, rows, shape = 'rectangle', layout = null, maze = false }) {
    const board = { cols, rows, cells: new Array(cols * rows).fill(0) };
    const inside = shapes[shape] || shapes.rectangle;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (!inside(x, y, cols, rows)) board.cells[y * cols + x] = 2;
      else if (layout !== null && layouts[layout % layouts.length](x, y, cols, rows)) board.cells[y * cols + x] = 1;
    }
    if (maze) carveMaze(board);
    return board;
  }

  const at = (board, x, y) => (x < 0 || y < 0 || x >= board.cols || y >= board.rows ? 2 : board.cells[y * board.cols + x]);

  /* Maze: corridors two cells wide, walls one cell thick, and no dead ends,
     so there is always a way to turn around. */
  function carveMaze(board) {
    const { cols, rows, cells } = board;
    const across = Math.floor((cols + 1) / 3), down = Math.floor((rows + 1) / 3);
    const lastX = across * 3 - 1, lastY = down * 3 - 1;
    const wallAt = (x, y) => (x % 3 === 2 && x < lastX) || (y % 3 === 2 && y < lastY);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (wallAt(x, y)) cells[y * cols + x] = 1;

    const openings = new Map();              // room -> set of open directions
    const id = (a, b) => b * across + a;
    for (let i = 0; i < across * down; i++) openings.set(i, new Set());

    function open(a, b, d) {
      const [dx, dy] = DIRS[d];
      openings.get(id(a, b)).add(d);
      openings.get(id(a + dx, b + dy)).add((d + 2) % 4);
      for (let k = 0; k < 2; k++) {
        const x = dx ? a * 3 + (dx > 0 ? 2 : -1) : a * 3 + k;
        const y = dy ? b * 3 + (dy > 0 ? 2 : -1) : b * 3 + k;
        cells[y * cols + x] = 0;
      }
    }
    const canGo = (a, b, d) => { const x = a + DIRS[d][0], y = b + DIRS[d][1]; return x >= 0 && y >= 0 && x < across && y < down; };

    // 1. Walk to random unvisited rooms, stepping back when stuck.
    const seen = new Set([0]), stack = [[0, 0]];
    while (stack.length) {
      const [a, b] = stack[stack.length - 1];
      const options = [0, 1, 2, 3].filter((d) => canGo(a, b, d) && !seen.has(id(a + DIRS[d][0], b + DIRS[d][1])));
      if (!options.length) { stack.pop(); continue; }
      const d = options[Math.floor(Math.random() * options.length)];
      open(a, b, d);
      const next = [a + DIRS[d][0], b + DIRS[d][1]];
      seen.add(id(...next)); stack.push(next);
    }
    // 2. Open every dead end, plus a few extra gaps.
    for (let b = 0; b < down; b++) for (let a = 0; a < across; a++) {
      const has = openings.get(id(a, b));
      const closed = [0, 1, 2, 3].filter((d) => canGo(a, b, d) && !has.has(d));
      if (closed.length && (has.size < 2 || Math.random() < 0.18)) open(a, b, closed[Math.floor(Math.random() * closed.length)]);
    }
  }

  // The best row to start on: long, straight, and close to the middle.
  function startPosition(board) {
    let best = null;
    for (let y = 0; y < board.rows; y++) {
      let run = 0;
      for (let x = 0; x <= board.cols; x++) {
        if (x < board.cols && at(board, x, y) === 0) { run++; continue; }
        const score = Math.min(run, 12) * 10 - Math.abs(y - board.rows / 2);
        if (run >= 4 && (!best || score > best.score)) best = { score, x: x - run + 2, y };
        run = 0;
      }
    }
    return best || { x: 2, y: 0 };
  }

  // Every free cell that can be reached from a point.
  function reachable(board, from) {
    const seen = new Set([from.y * board.cols + from.x]), queue = [from];
    while (queue.length) {
      const p = queue.pop();
      for (const [dx, dy] of DIRS) {
        const x = p.x + dx, y = p.y + dy, key = y * board.cols + x;
        if (at(board, x, y) === 0 && !seen.has(key)) { seen.add(key); queue.push({ x, y }); }
      }
    }
    return seen;
  }

  // Would a block here split the board or create a dead end?
  function canBlock(board, x, y) {
    if (at(board, x, y) !== 0) return false;
    for (const [dx, dy] of DIRS) {
      if (at(board, x + dx, y + dy) !== 0) return false;   // keep blocks apart
      const free = DIRS.filter(([a, b]) => at(board, x + dx + a, y + dy + b) === 0).length;
      if (free < 3) return false;
    }
    return true;
  }

  return { create, dimensions, startPosition, reachable, canBlock, at, layoutCount: layouts.length, DIRS };
})();
