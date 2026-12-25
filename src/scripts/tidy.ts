/** The bench gets swept. A broom grows out of the button, wiggles, sweeps across kicking up dust,
    everything is put back while nobody can see it, and the dust clears. */
const BROOM = `<svg viewBox="0 0 120 260" aria-hidden="true"><rect x="53" y="4" width="14" height="158" rx="7" fill="#C98F4E"/><rect x="53" y="4" width="5" height="158" rx="2.500" fill="#E2B277"/><path d="M36 158h48l7 26H29z" fill="#B3241B"/><path d="M29 184h62l19 62c-9 8-17 1-24 7-8 6-16 1-26 3-10 2-17-2-25-3-9-1-17 1-25-7z" fill="#F4C63D"/><path d="M42 188 30 246M56 188l-5 62M70 188l5 62M82 188l13 58" stroke="#B78A12" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M31 177h58" stroke="#7F1710" stroke-width="4"/></svg>`;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
export async function sweep(mat: HTMLElement, from: HTMLElement, put: () => void) {
  let done = false; const reset = () => { if (!done) { done = true; put(); } };
  try { await run(mat, from, reset); } catch { mat.querySelector('.air')?.remove(); reset(); }
  from.style.visibility = '';
}
async function run(mat: HTMLElement, from: HTMLElement, reset: () => void) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !mat.animate) { reset(); return; }
  const m = mat.getBoundingClientRect(), b = from.getBoundingClientRect(), W = m.width, y0 = Math.max(0, -m.top), y1 = Math.min(m.height, innerHeight - m.top), H = y1 - y0;
  const air = document.createElement('div'); air.className = 'air'; air.setAttribute('aria-hidden', 'true'); mat.append(air);
  const size = Math.min(230, Math.max(150, W * 0.2)), broom = document.createElement('div'); broom.className = 'broom'; broom.innerHTML = BROOM; broom.style.height = size + 'px'; air.append(broom);
  const bw = size * 0.46, at = (x: number, y: number, r: number, s = 1) => `translate(${x - bw / 2}px, ${y - size * 0.7}px) rotate(${r}deg) scale(${s})`;
  const bx = b.left - m.left + 26, by = b.top - m.top + b.height / 2, mid = Math.min(by, y0 + H * 0.62);
  from.style.visibility = 'hidden';
  // 1. out of the button, with a wiggle
  await broom.animate([{ transform: at(bx, by, -14, 0.1) }, { transform: at(bx, mid, 10, 1.12), offset: 0.4 }, { transform: at(bx, mid, -16, 1), offset: 0.58 }, { transform: at(bx, mid, 14, 1), offset: 0.74 }, { transform: at(bx, mid, -9, 1), offset: 0.88 }, { transform: at(bx, mid, 0, 1) }], { duration: 620, easing: 'ease-out', fill: 'forwards' }).finished;
  // 2. across the bench, left to right, dust following behind
  const SWEEP = 760, STROKES = 6, path: Keyframe[] = [{ transform: at(bx, mid, 0) }, { transform: at(0, mid, -24), offset: 0.2 }];
  for (let i = 1; i <= STROKES; i++) path.push({ transform: at((W * 1.12 * i) / STROKES, mid + (i % 2 ? -H * 0.09 : H * 0.05), i % 2 ? 26 : -20), offset: i === STROKES ? 1 : 0.2 + (0.8 * i) / STROKES });
  broom.animate(path, { duration: SWEEP, easing: 'linear', fill: 'forwards' });
  const gap = Math.max(105, Math.min(170, Math.sqrt((W * H) / 48))), cols = Math.ceil(W / gap) + 1, rows = Math.ceil(H / gap) + 1, CLEAR = SWEEP + 260, out: Promise<unknown>[] = [], tones = ['#F6F3E8', '#ECE8DA', '#E2DDCC'];
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
    const d = document.createElement('i'), s = gap * (1.75 + Math.random() * 0.5), x = c * gap + (Math.random() - 0.5) * gap * 0.35, y = y0 + r * gap + (Math.random() - 0.5) * gap * 0.35;
    d.style.cssText = `width:${s}px;height:${s}px;left:${x - s / 2}px;top:${y - s / 2}px;background:${tones[(c + r * 2 + (Math.random() < 0.3 ? 1 : 0)) % 3]}`; air.prepend(d);
    const start = SWEEP * (0.2 + 0.72 * Math.min(1, (c + 0.4) / cols)) + Math.random() * 60, end = CLEAR + (c / cols) * 260 + Math.random() * 130, total = end + 340;
    out.push(d.animate([{ transform: 'scale(0)', offset: 0 }, { transform: 'scale(0)', offset: start / total, easing: 'cubic-bezier(.2,1.3,.4,1)' }, { transform: 'scale(1)', offset: (start + 240) / total, easing: 'linear' }, { transform: 'scale(1.03) translateY(-6px)', offset: end / total, easing: 'cubic-bezier(.5,0,.8,.4)' }, { transform: 'scale(0) translateY(-60px)', offset: 1 }], { duration: total, fill: 'both' }).finished);
  }
  // 3. put everything back behind the dust, then let it drop into its outline as the dust clears
  await wait(CLEAR - 40); reset(); broom.style.visibility = 'hidden';
  mat.querySelectorAll<HTMLElement>('.place').forEach((p, i) => p.querySelector<HTMLElement>('.thing')?.animate([{ transform: 'translateY(-16px) rotate(-1.500deg) scale(1.03)' }, { transform: 'translateY(4px) scale(.995)', offset: 0.6 }, { transform: 'none' }], { duration: 420, delay: 150 + i * 70, easing: 'ease-out', fill: 'backwards' }));
  await Promise.all(out); air.remove();
}
