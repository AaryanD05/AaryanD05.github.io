/** Swipeable picture rows: adds arrows, "2 of 4" and ticks under each one. */
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 4-1.4 1.4 5.6 5.6H4v2h12.2l-5.6 5.6L12 20l8-8-8-8Z"/></svg>';
document.querySelectorAll<HTMLElement>('.rail').forEach((rail) => {
  const pics = [...rail.children] as HTMLElement[], bar = document.createElement('div');
  bar.className = 'swipe';
  bar.innerHTML = `<div class="where"><span></span><div class="ticks" aria-hidden="true">${'<i></i>'.repeat(pics.length)}</div></div><button class="key" type="button" aria-label="Previous picture">${arrow}</button><button class="key" type="button" aria-label="Next picture">${arrow}</button>`;
  rail.after(bar);
  const text = bar.querySelector('span')!, ticks = bar.querySelectorAll('i'), [prev, next] = bar.querySelectorAll('button');
  let at = 0, goal = -1, t = 0, touched = false;
  const paint = () => {
    text.textContent = touched ? `${at + 1} of ${pics.length}` : `Swipe for ${pics.length - 1} more`;
    ticks.forEach((d, i) => d.classList.toggle('on', i === at)); prev.disabled = at === 0; next.disabled = at === pics.length - 1;
  };
  const read = () => {
    const pad = pics[0].offsetLeft, end = rail.scrollWidth - rail.clientWidth;
    let k = 0; pics.forEach((p, i) => { if (Math.abs(p.offsetLeft - pad - rail.scrollLeft) < Math.abs(pics[k].offsetLeft - pad - rail.scrollLeft)) k = i; });
    if (rail.scrollLeft >= end - 4 && end > 4) k = pics.length - 1;
    if (rail.scrollLeft > 8) touched = true;
    if (goal >= 0) k = goal; // on the way to a tapped picture
    at = k; paint();
  };
  const go = (i: number) => { goal = Math.max(0, Math.min(pics.length - 1, i)); touched = true; rail.scrollTo({ left: pics[goal].offsetLeft - pics[0].offsetLeft, behavior: calm.matches ? 'auto' : 'smooth' }); read(); clearTimeout(t); t = window.setTimeout(() => { goal = -1; read(); }, 700); };
  prev.addEventListener('click', () => go(at - 1)); next.addEventListener('click', () => go(at + 1));
  rail.addEventListener('scroll', read, { passive: true }); paint();
});
