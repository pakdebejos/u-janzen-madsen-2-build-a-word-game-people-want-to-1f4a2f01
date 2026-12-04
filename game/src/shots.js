// Staged screenshot scenes behind ?shot=start|play|end.
export function applyShot(w, name) {
  if (name === 'start') {
    w.state = 'title';
  } else if (name === 'play') {
    w.state = 'playing';
    w.score = 300; w.time = 96;
    // mark the first two targets found, trace the third halfway
    for (let k = 0; k < 2 && k < w.targets.length; k++) {
      w.targets[k].found = true;
      w.foundCount += 1;
    }
    const t = w.targets[2];
    if (t && t.cells && t.cells.length > 2) w.path = t.cells.slice(0, 3);
    w.flash = 'Two down — keep tracing';
    w.flashKind = 'good';
    w.flashT = 99;
  } else if (name === 'end') {
    w.state = 'finished';
    w.score = 750; w.foundCount = w.targets.length;
    w.targets.forEach((t) => { t.found = true; });
  }
}
