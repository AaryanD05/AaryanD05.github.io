/** Leaving a page. The project's object lifts off, the page fades back to the bare mat, and we go straight away.
    The next page does the flying (see Arrive.astro), because only it knows where the object really lands, and by then its content is there.
    Plain script, not the browser's own page transitions: those switch off inside sandboxed frames and in some browsers. */
const KEY = 'bench-go', EASE = 'cubic-bezier(.2,.8,.2,1)', LIFT = 150;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const page = (u: string) => new URL(u, location.href).pathname.replace(/index\.html$/, '');
const inside = (a: HTMLAnchorElement) => /^https?:$/.test(a.protocol) && a.host === location.host && !a.target && !/\.\w+$/.test(page(a.href)) && page(a.href) !== page(location.href);

let busy = false, extra: HTMLElement[] = [], undo: (() => void)[] = [];
const clean = () => { extra.forEach((e) => e.remove()); undo.forEach((f) => f()); extra = []; undo = []; busy = false; };
const add = <T extends HTMLElement>(e: T, css: string) => { e.style.cssText += ';position:fixed;pointer-events:none;margin:0;' + css; e.setAttribute('aria-hidden', 'true'); document.body.append(e); extra.push(e); return e; };
const set = (e: HTMLElement, k: 'visibility' | 'clipPath', v: string) => { const was = e.style[k]; e.style[k] = v; undo.push(() => { e.style[k] = was; }); };

document.addEventListener('click', (e) => {
  const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href]');
  if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || calm.matches || !inside(a)) return;
  if (busy) { if (a.dataset.go !== '1') e.preventDefault(); return; }
  const slug = page(a.href).match(/\/work\/([\w-]+)/)?.[1], sheet = !document.body.matches('.p-home');
  if (!slug && !sheet) return; // mat to mat: nothing to put away
  e.preventDefault(); busy = true;
  const top = document.querySelector<HTMLElement>('.bench-top')!, bar = top.cloneNode(true) as HTMLElement, vh = innerHeight;
  const mat = document.createElement('div'); mat.className = 'mat-bg'; add(mat, `inset:0;z-index:${slug ? 60 : 20};`);
  if (slug) mat.animate([{ opacity: 0 }, { opacity: 1 }], { duration: LIFT, fill: 'both' });
  add(bar, `left:0;right:0;top:0;z-index:${slug ? 61 : 21};`); if (top.getBoundingClientRect().bottom < 40) bar.animate([{ transform: 'translateY(-100%)' }, { transform: 'none' }], { duration: LIFT, easing: EASE });

  // The object: the tile or bench object you tapped on the way in, the hero object on the way back
  const link = (k: string, id: string) => document.querySelector<HTMLLinkElement>(`link[data-${k}="${id}"]`), here = page(location.href).match(/\/work\/([\w-]+)/)?.[1];
  const go: Record<string, unknown> = { t: Date.now(), slug, back: slug ? undefined : here, from: here ? document.querySelector<HTMLElement>('[data-back]')?.dataset.back : page(location.href).includes('/projects') ? 'projects' : page(location.href).includes('/about') ? 'about' : 'home' };
  const lift = (src: string, from: HTMLElement, cx: number, cy: number, h: number, rot: number, same: boolean) => {
    const pic = document.createElement('img'); pic.src = src; pic.alt = '';
    add(pic, `left:${cx}px;top:${cy}px;height:${h}px;width:auto;max-width:none;translate:-50% -50%;z-index:62;`);
    const s = slug ? 1.05 : 0.96; // towards you on the way in, away on the way back
    pic.animate([{ transform: `rotate(${rot}deg)`, opacity: same ? 1 : 0 }, { opacity: 1, offset: 0.6 }, { transform: `translateY(-10px) scale(${s})`, opacity: 1 }], { duration: LIFT, easing: EASE, fill: 'both' });
    if (same) set(from, 'visibility', 'hidden');
    // still waiting on a slow connection: hover, so it never looks stuck
    pic.animate([{ translate: '-50% -50%' }, { translate: '-50% calc(-50% - 9px)' }], { duration: 620, delay: 500, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
    Object.assign(go, { src: pic.src, x: cx, y: cy - 10, h: h * s });
  };
  if (slug) {
    const obj = a.closest<HTMLElement>('[data-obj]'), img = a.querySelector<HTMLImageElement>('img[data-fly]'), live = obj?.querySelector<HTMLElement>('.thing');
    const src = img ? img.currentSrc || img.src : ((innerWidth < 800 && link('small', slug)) || link('thing', slug))?.href, from = img ?? live;
    if (src && from) {
      const r = from.getBoundingClientRect(), m = new DOMMatrix(getComputedStyle(from).transform), rot = (Math.atan2(m.b, m.a) * 180) / Math.PI, s = Math.hypot(m.a, m.b);
      const ratio = img ? img.naturalWidth / img.naturalHeight || 1 : from.offsetWidth / from.offsetHeight;
      lift(src, from, r.left + r.width / 2, r.top + r.height / 2, Math.min(from.offsetHeight, from.offsetWidth / ratio) * s, rot, !!img);
    }
  } else { // back to the mat: the sheet drops away and leaves the object behind
    const main = document.querySelector<HTMLElement>('main')!, o = document.querySelector<HTMLElement>('.hero .phone, #tool, #bottle, .hero .mc, #scene'), l = link('thing', here!), r = o?.getBoundingClientRect();
    if (o && l && r && r.bottom > 140 && r.top < vh - 90) {
      const { k, ox, oy } = l.dataset; lift(((innerWidth < 800 && link('small', here!)) || l).href, o, r.left + r.width / 2 + +ox! * r.height, r.top + r.height / 2 + +oy! * r.height, r.height * +k!, 0, false);
      set(o, 'visibility', 'hidden');
    }
    main.querySelectorAll<HTMLElement>('.dock').forEach((d) => set(d, 'visibility', 'hidden'));
    set(main, 'clipPath', `inset(${Math.max(0, -main.getBoundingClientRect().top)}px 0 0 0 round 26px 26px 0 0)`);
    const drop = main.animate([{ transform: 'none' }, { transform: `translateY(${vh}px)` }], { duration: LIFT + 60, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' }); undo.push(() => drop.cancel());
  }
  const note = JSON.stringify(go);
  setTimeout(() => {
    try { sessionStorage.setItem(KEY, note); } catch { window.name = KEY + note; /* storage is off in sandboxed frames */ }
    a.dataset.go = '1'; a.click(); delete a.dataset.go;
    setTimeout(clean, 12000); // the page never came: give this one back
  }, slug ? LIFT : LIFT + 40);
});
addEventListener('pageshow', (e) => { if (e.persisted) clean(); });

// Fetch the pages you can see links to, so the next one is already here when you tap
const got = new Set<string>(), slow = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
const warm = (a: HTMLAnchorElement | null | undefined) => { if (!a || !inside(a) || got.has(a.href)) return; got.add(a.href); const l = document.createElement('link'); l.rel = 'prefetch'; l.href = a.href; document.head.append(l); };
for (const t of ['pointerover', 'touchstart', 'focusin']) document.addEventListener(t, (e) => warm((e.target as Element).closest?.<HTMLAnchorElement>('a[href]')), { passive: true });
if (!slow && 'IntersectionObserver' in window) addEventListener('load', () => { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); warm(e.target as HTMLAnchorElement); } })); document.querySelectorAll<HTMLAnchorElement>('main a[href*="work/"], [data-back]').forEach((a) => io.observe(a)); });
export {};
