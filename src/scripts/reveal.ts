/** Sections rise in, one row after another and quickly. Things side by side come up together, so nothing runs across the page.
    Anything further down a long section comes in as you reach it. Only ever hides what is still below the fold. */
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const GROUPS = '.split, .pts, .piv, .pairs, .vs, .mats, .two, .duo, .stepper, .scale, .prose, .pair, .specs, .list, .swaps';
const EASE = 'cubic-bezier(.2,.8,.2,1)', MS = 380, GAP = 35;
if (!calm && 'IntersectionObserver' in window && 'animate' in Element.prototype) {
  const waiting = new Set<HTMLElement>();
  const show = (k: HTMLElement, i: number, quiet = false) => {
    if (!waiting.delete(k)) return; late.unobserve(k.closest<HTMLElement>('.rail') ?? k); k.classList.remove('wait'); if (quiet) return;
    const slot = k.matches('.slot'), pic = !slot && (k.matches('figure, .phone') || !!k.querySelector('img, canvas')), o: KeyframeAnimationOptions = { duration: MS, delay: Math.min(8, i) * GAP, easing: EASE, fill: 'backwards' };
    k.animate([{ opacity: 0, transform: pic ? 'translateY(30px) scale(.96)' : 'translateY(20px)' }, { opacity: 1, transform: 'none' }], o);
    // the next project drops into its outline
    if (slot) k.querySelector('img')?.animate([{ transform: 'translate(40px, -56px) rotate(11deg)' }, { transform: 'none' }], { ...o, duration: 480 });
  };
  const rise = (ks: HTMLElement[], from = 0) => { // what shares a row shares a delay
    const tops = ks.map((k) => Math.round(k.getBoundingClientRect().top / 12)), rows = [...new Set(tops)].sort((a, b) => a - b);
    ks.forEach((k, i) => show(k, from + rows.indexOf(tops[i])));
  };
  const near = (k: HTMLElement) => k.getBoundingClientRect().top < innerHeight;
  const parts = (root: HTMLElement): HTMLElement[] => ([...root.children] as HTMLElement[]).flatMap((c) => (c.matches('script, style, .swipe, .bed') ? [] : c.matches(GROUPS) || c.matches('.rail') ? parts(c) : [c]));
  const late = new IntersectionObserver((es) => {
    const up: HTMLElement[] = [];
    for (const e of es) { const el = e.target as HTMLElement, gone = e.boundingClientRect.bottom < 0; if (!e.isIntersecting && !gone) continue; const ks = el.matches('.rail') ? ([...el.children] as HTMLElement[]) : [el]; if (gone) ks.forEach((k) => show(k, 0, true)); else up.push(...ks); }
    rise(up);
  }, { rootMargin: '0px 0px -4% 0px' });
  const arrive = new IntersectionObserver((es) => {
    for (const e of es) {
      const s = e.target as HTMLElement, gone = e.boundingClientRect.bottom < 0; if (!e.isIntersecting && !gone) continue;
      arrive.unobserve(s); const ks = parts(s);
      if (gone) { ks.forEach((k) => show(k, 0, true)); continue; }
      rise(ks.filter(near), 1); ks.forEach((k) => { if (waiting.has(k)) late.observe(k.closest<HTMLElement>('.rail') ?? k); });
    }
  }, { rootMargin: '0px 0px -14% 0px' });
  const main = document.querySelector('main')!, slid = new DOMMatrix(getComputedStyle(main).transform).m42; // the page may still be sliding up
  document.querySelectorAll<HTMLElement>('main .sec, main .next, main .sum').forEach((s) => {
    if (s.getBoundingClientRect().top - slid < innerHeight * 0.9) return;
    parts(s).forEach((k) => { k.classList.add('wait'); waiting.add(k); }); arrive.observe(s);
  });
  const all = () => { [...waiting].forEach((k) => show(k, 0, true)); };
  addEventListener('beforeprint', all);
  document.addEventListener('focusin', (e) => { const w = (e.target as Element).closest?.<HTMLElement>('.wait'); if (w) show(w, 0, true); });
}
