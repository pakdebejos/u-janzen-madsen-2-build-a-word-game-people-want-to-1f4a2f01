// Word Grid renderer. One clear job: draw the grid, the traced path,
// the checklist of hidden words, and the title / finish screens.
import { THEME, GRID_N } from './config.js';
import { LAY, cellXY } from './world.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function text(ctx, s, x, y, size, color, align = 'center', bold = true) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? '700 ' : ''}${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

export function render(ctx, w) {
  ctx.fillStyle = THEME.bg;
  ctx.fillRect(0, 0, 1280, 720);
  if (w.state === 'title') {
    text(ctx, THEME.name, 640, 210, 92, THEME.accent);
    text(ctx, THEME.sub, 640, 285, 30, THEME.ink);
    text(ctx, 'Click a letter, then its neighbours, to trace a hidden word.', 640, 380, 24, THEME.dim, 'center', false);
    text(ctx, 'Words run across, down, or diagonally — and they can cross.', 640, 418, 24, THEME.dim, 'center', false);
    text(ctx, 'Find all five before the clock runs out. Each one scores 150.', 640, 456, 24, THEME.dim, 'center', false);
    rr(ctx, 490, 520, 300, 64, 12);
    ctx.fillStyle = THEME.accent; ctx.fill();
    text(ctx, 'START TRACING', 640, 553, 24, '#06231e');
    return;
  }
  if (w.state === 'finished') {
    const all = w.foundCount === w.targets.length;
    text(ctx, all ? 'GRID CLEARED!' : 'TIME — THE GRID KEEPS ITS SECRETS', 640, 200, 52, THEME.accent);
    text(ctx, `You found ${w.foundCount} of ${w.targets.length} words`, 640, 300, 36, THEME.ink);
    text(ctx, `Final score  ${w.score}`, 640, 362, 44, THEME.accent2);
    text(ctx, 'Press R to play again', 640, 470, 24, THEME.dim, 'center', false);
    return;
  }
  text(ctx, `SCORE ${w.score}`, 40, 48, 30, THEME.ink, 'left');
  text(ctx, `FOUND ${w.foundCount} / ${w.targets.length}`, 640, 48, 30, THEME.ink);
  text(ctx, `${Math.ceil(w.time)}s`, 1240, 48, 30, w.time < 20 ? THEME.bad : THEME.ink, 'right');
  ctx.fillStyle = '#08141a';
  ctx.fillRect(40, 78, 1200, 14);
  ctx.fillStyle = w.time < 20 ? THEME.bad : THEME.accent;
  ctx.fillRect(40, 78, 1200 * (w.time / THEME.timeTotal), 14);

  const foundCells = new Set();
  w.targets.forEach((t) => { if (t.found) (t.cells || []).forEach((c) => foundCells.add(c)); });
  for (let i = 0; i < w.grid.length; i++) {
    const { x, y } = cellXY(i);
    const inPath = w.path.includes(i);
    rr(ctx, x, y, LAY.tile, LAY.tile, 12);
    ctx.fillStyle = inPath ? THEME.accent : (foundCells.has(i) ? '#14532d' : THEME.tile);
    ctx.fill();
    ctx.strokeStyle = inPath ? '#ffffff' : THEME.tileEdge; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, w.grid[i], x + LAY.tile / 2, y + LAY.tile / 2 + 2, 46, inPath ? '#06231e' : THEME.ink);
  }
  // checklist
  text(ctx, 'HIDDEN WORDS', 700, 168, 22, THEME.dim, 'left');
  w.targets.forEach((t, k) => {
    const y = 214 + k * 62;
    text(ctx, t.found ? `✓ ${t.word}` : `• ${t.word.length} letters — ${t.clue}`, 700, y, 25,
      t.found ? THEME.good : THEME.ink, 'left');
  });
  // current trace + buttons
  const cur = w.path.map((i) => w.grid[i]).join('');
  text(ctx, cur ? `TRACING: ${cur}` : 'Click letters to trace a word', 700, 516, 26, THEME.accent2, 'left');
  const btn = (r, label, fill, fg) => {
    rr(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fillStyle = fill; ctx.fill();
    text(ctx, label, r.x + r.w / 2, r.y + r.h / 2 + 1, 26, fg);
  };
  btn(LAY.trace, 'TRACE IT', THEME.accent, '#06231e');
  btn(LAY.clearBtn, 'CLEAR', '#17333d', THEME.ink);
  if (w.flashT > 0) text(ctx, w.flash, 640, 676, 28, w.flashKind === 'good' ? THEME.good : THEME.bad);
}
