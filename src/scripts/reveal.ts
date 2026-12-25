/** Content settles into place as you reach it. Only ever hides what is still below the fold, and does nothing for reduced motion. */
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const GROUPS = '.split, .pts, .piv, .pairs, .vs, .mats, .two, .duo, .stepper, .scale, .prose, .pair, .specs, .list, .swaps, .meter';
const EASE = 'cubic-bezier(.2,.8,.2,1)';
if (!calm && 'IntersectionObserver' in window && 'animate' in Element.prototype) {
  const parts: HTMLElement[] = [];
  const walk = (el: HTMLElement) => { for (const c of [...el.children] as HTMLElement[]) { if (c.matches('script, style, .swipe')) continue; if (c.matches(GROUPS)) walk(c); else parts.push(c); } };
  document.querySelectorAll<HTMLElement>('main .sec').forEach(walk);
  document.querySelectorAll<HTMLElement>('main .sum > *, .next > div').forEach((e) => parts.push(e));
  const late = parts.filter((e) => e.getBoundingClientRect().top > innerHeight * 0.92);
  const inner = (e: HTMLElement) => (e.matches('.rail') ? ([...e.children] as HTMLElement[]) : [e]);
  const show = (e: HTMLElement, n: number, quiet = false) => {
    io.unobserve(e); inner(e).forEach((k, i) => {
      k.classList.remove('wait'); if (quiet) return;
      const slot = k.matches('.slot'), pic = !slot && (k.matches('figure, .phone') || !!k.querySelector('img, canvas'));
      const o: KeyframeAnimationOptions = { duration: 700, delay: Math.min(6, n + i) * 75, easing: EASE, fill: 'backwards' };
      k.animate([{ opacity: 0, transform: pic ? 'translateY(34px) scale(.97)' : 'translateY(18px)' }, { opacity: 1, transform: 'none' }], o);
      // the next project drops into its outline, and the rule above each point draws itself
      if (slot) k.querySelector('img')?.animate([{ transform: 'translate(46px, -64px) rotate(11deg)' }, { transform: 'none' }], { ...o, duration: 850 });
      if (k.parentElement!.matches('.pts')) k.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { ...o, duration: 900, pseudoElement: '::before' });
    });
  };
  const io = new IntersectionObserver((es) => {
    let n = 0;
    for (const e of es) { const el = e.target as HTMLElement; if (e.isIntersecting) show(el, n++); else if (e.boundingClientRect.bottom < 0) show(el, 0, true); }
  }, { rootMargin: '0px 0px -7% 0px' });
  late.forEach((e) => { inner(e).forEach((k) => k.classList.add('wait')); io.observe(e); });
  const all = () => late.forEach((e) => show(e, 0, true));
  addEventListener('beforeprint', all);
  document.addEventListener('focusin', (e) => { const w = (e.target as Element).closest?.('.wait'); if (w) show((w.parentElement!.matches('.rail') ? w.parentElement! : w) as HTMLElement, 0, true); });
}
