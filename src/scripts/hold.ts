/** Press-and-hold for pointer and keyboard alike. */
export function hold(el: HTMLElement, down: () => void, up: () => void) {
  let on = false;
  const d = () => { if (!on) { on = true; el.classList.add('down'); down(); } }, u = () => { if (on) { on = false; el.classList.remove('down'); up(); } };
  el.addEventListener('pointerdown', (e) => { if (e.button) return; try { el.setPointerCapture(e.pointerId); } catch { /* gone */ } d(); });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) el.addEventListener(t, u);
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  el.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); d(); } });
  el.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') u(); });
}
