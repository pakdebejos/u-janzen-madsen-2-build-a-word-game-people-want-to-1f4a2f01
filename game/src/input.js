// Input queue. One clear job: collect clicks and key presses between
// frames and hand them to the world step as events.
export function makeInput(canvas) {
  const q = { clicks: [], keys: [] };
  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect();
    q.clicks.push({
      x: (e.clientX - r.left) * (canvas.width / r.width),
      y: (e.clientY - r.top) * (canvas.height / r.height),
    });
  });
  addEventListener('keydown', (e) => {
    if (e.code === 'Enter' || e.code === 'Backspace' || /^Key[A-Z]$/.test(e.code)) {
      q.keys.push(e.code);
      e.preventDefault();
    }
  });
  return q;
}
