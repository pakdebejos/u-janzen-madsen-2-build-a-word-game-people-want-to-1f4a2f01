// Word Grid world. One clear job: own the grid, the hidden words
// placed through it, the player's traced path, score and the clock.
import { THEME, WORDS, GRID_N } from './config.js';
import { makeRng } from './random.js';

export const LAY = {
  gx: 80, gy: 150, tile: 96, gap: 10,
  trace: { x: 700, y: 560, w: 220, h: 64 },
  clearBtn: { x: 950, y: 560, w: 220, h: 64 },
};
export function cellXY(i) {
  const r = Math.floor(i / GRID_N), c = i % GRID_N;
  return { x: LAY.gx + c * (LAY.tile + LAY.gap), y: LAY.gy + r * (LAY.tile + LAY.gap) };
}
function adjacent(a, b) {
  const ar = Math.floor(a / GRID_N), ac = a % GRID_N;
  const br = Math.floor(b / GRID_N), bc = b % GRID_N;
  return Math.abs(ar - br) <= 1 && Math.abs(ac - bc) <= 1 && a !== b;
}

export function makeWorld(seed) {
  const rng = makeRng(seed * 104729 + 7);
  const N = GRID_N;
  const grid = new Array(N * N).fill('');
  const placed = [];
  // place each word straight, down, or diagonal, crossing on matches
  for (const [word, clue] of WORDS) {
    let done = false;
    for (let tries = 0; tries < 400 && !done; tries++) {
      const dirs = [[0, 1], [1, 0], [1, 1], [0, -1], [-1, 0]];
      const [dr, dc] = dirs[Math.floor(rng() * dirs.length)];
      const r0 = Math.floor(rng() * N), c0 = Math.floor(rng() * N);
      const cells = [];
      let ok = true;
      for (let k = 0; k < word.length; k++) {
        const r = r0 + dr * k, c = c0 + dc * k;
        if (r < 0 || r >= N || c < 0 || c >= N) { ok = false; break; }
        const cell = r * N + c;
        if (grid[cell] !== '' && grid[cell] !== word[k]) { ok = false; break; }
        cells.push(cell);
      }
      if (ok) {
        cells.forEach((cell, k) => { grid[cell] = word[k]; });
        placed.push({ word, clue, cells, found: false });
        done = true;
      }
    }
    if (!done) placed.push({ word, clue, cells: [], found: false });
  }
  const letters = 'ETAOINSHRDLUCMFWYPVBGKQJXZ';
  for (let i = 0; i < grid.length; i++) if (grid[i] === '') grid[i] = letters[Math.floor(rng() * 20)];
  return {
    state: 'title', rng, grid, targets: placed,
    path: [], score: 0, foundCount: 0,
    time: THEME.timeTotal, flash: '', flashT: 0, flashKind: '',
  };
}
function inRect(x, y, r) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }
function trace(w) {
  const s = w.path.map((i) => w.grid[i]).join('');
  const rev = s.split('').reverse().join('');
  const t = w.targets.find((tt) => !tt.found && (tt.word === s || tt.word === rev));
  if (t) {
    t.found = true;
    t.cells = (tt => tt)(w.path.slice());
    w.score += 150;
    w.foundCount += 1;
    w.flash = `${t.word} found! +150`;
    w.flashKind = 'good';
    w.flashT = 1.4;
    w.path = [];
    if (w.foundCount === w.targets.length) w.state = 'finished';
  } else {
    w.flash = s.length < 3 ? 'Trace a whole word first' : 'Not a hidden word';
    w.flashKind = 'bad';
    w.flashT = 1.2;
    w.path = [];
  }
}
export function step(w, input, dt) {
  if (w.flashT > 0) w.flashT -= dt;
  if (w.state !== 'playing') { input.clicks.length = 0; input.keys.length = 0; return; }
  w.time -= dt;
  if (w.time <= 0) { w.time = 0; w.state = 'finished'; return; }
  for (const c of input.clicks) {
    if (inRect(c.x, c.y, LAY.trace)) { trace(w); continue; }
    if (inRect(c.x, c.y, LAY.clearBtn)) { w.path = []; continue; }
    for (let i = 0; i < w.grid.length; i++) {
      const { x, y } = cellXY(i);
      if (c.x >= x && c.x <= x + LAY.tile && c.y >= y && c.y <= y + LAY.tile) {
        if (w.path.length === 0) w.path = [i];
        else if (w.path[w.path.length - 1] === i) w.path.pop();
        else if (w.path[0] === i) w.path = [];
        else if (!w.path.includes(i) && adjacent(w.path[w.path.length - 1], i)) w.path.push(i);
      }
    }
  }
  input.clicks.length = 0;
  for (const k of input.keys) {
    if (k === 'Enter') trace(w);
    else if (k === 'Backspace') w.path.pop();
  }
  input.keys.length = 0;
}
