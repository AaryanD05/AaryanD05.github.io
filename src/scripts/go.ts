/** Moving between pages. Plain script, not the browser's own page transitions: those switch themselves off inside
    sandboxed frames and in some browsers. A click lifts the project's object, the next sheet slides up over the mat,
    and the object flies to where it lives on the next page. The next page then takes over from the same spot. */
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const OBJ = '.hero .phone, #tool, #bottle, .hero .mc, #scene', KEY = 'bench-go', EASE = 'cubic-bezier(.3,.8,.25,1)';
// Where each hero object sits: [centre across the text column, top, width] at 1000 and 1440 wide, then on a 390 phone. And height / width.
type Spot = [number, number, number];
const SPOTS: Record<string, { bg: string; d: Spot; w: Spot; m: Spot; r: number }> = {
  capsule: { bg: '#F2E1D9', d: [0.81, 106, 350], w: [0.845, 106, 350], m: [0.5, 598, 350], r: 2.057 },
  coil: { bg: '#C3997F', d: [0.652, 136, 336], w: [0.65, 136, 413], m: [0.37, 326, 231], r: 0.928 },
  simhud: { bg: '#000', d: [0.329, 313, 606], w: [0.361, 366, 814], m: [0.5, 261, 366], r: 0.44 },
  'heinz-assist': { bg: '#F5E3C3', d: [0.803, 112, 330], w: [0.801, 112, 330], m: [0.5, 378, 179], r: 1.712 },
  latent: { bg: '#1C1813', d: [0.803, 104, 310], w: [0.801, 104, 310], m: [0.5, 487, 280], r: 2.074 },
  valence: { bg: '#101211', d: [0.804, 102, 360], w: [0.802, 102, 404], m: [0.5, 392, 350], r: 1.544 },
  restride: { bg: 'linear-gradient(100deg, #FDE3C2, #FBEEDF 34%, #DCE9FE 66%, #C9CBF7)', d: [0.81, 112, 350], w: [0.845, 112, 350], m: [0.5, 411, 350], r: 2.057 },
  wallport: { bg: '#D4D1BA', d: [0.761, 112, 440], w: [0.759, 112, 544], m: [0.5, 396, 350], r: 1.224 },
};
type Box = { x: number; y: number; w: number; h: number };
const slugOf = (u: string) => new URL(u, location.href).pathname.match(/\/work\/([\w-]+)/)?.[1];
const pageOf = (u: string) => new URL(u, location.href).pathname.replace(/index\.html$/, '');
const box = (e: Element): Box => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
const between = (a: Box, b: Box, tilt = 0) => `translate(${a.x + a.w / 2 - b.x - b.w / 2}px, ${a.y + a.h / 2 - b.y - b.h / 2}px) scale(${a.h / b.h}) rotate(${tilt}deg)`;
const target = (slug: string): Box => {
  const s = SPOTS[slug], vw = document.documentElement.clientWidth, gut = Math.min(56, Math.max(20, vw * 0.04)), wrap = Math.min(1240, vw), left = (vw - wrap) / 2 + gut, col = wrap - 2 * gut;
  const k = Math.min(1, Math.max(0, (vw - 1000) / 440)), mix = (i: 0 | 1 | 2) => s.d[i] + (s.w[i] - s.d[i]) * k;
  const [fx, y, w] = vw < 800 ? [s.m[0], s.m[1], Math.min(s.m[2], s.m[2] * (vw / 390))] : [mix(0), mix(1), mix(2)];
  return { x: left + col * fx - w / 2, y, w, h: w * s.r };
};

// Leaving
let busy = false, extra: HTMLElement[] = [];
const clean = () => { extra.forEach((e) => e.remove()); extra = []; busy = false; document.querySelectorAll<HTMLElement>('[data-lifted]').forEach((e) => { e.style.visibility = ''; e.removeAttribute('data-lifted'); }); };
const add = (e: HTMLElement, css: string) => { e.style.cssText += ';position:fixed;pointer-events:none;margin:0;' + css; e.setAttribute('aria-hidden', 'true'); document.body.append(e); extra.push(e); return e; };
document.addEventListener('click', (e) => {
  const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href]');
  if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || calm.matches) return;
  const u = new URL(a.href, location.href);
  if (u.protocol !== location.protocol || u.host !== location.host || /\.(pdf|png|jpg)$/i.test(u.pathname) || pageOf(a.href) === pageOf(location.href)) return;
  if (busy) { if (busy && a.dataset.go !== '1') e.preventDefault(); return; }
  e.preventDefault(); busy = true;
  const slug = slugOf(a.href), known = slug && SPOTS[slug], vh = innerHeight, top = document.querySelector<HTMLElement>('.bench-top')!;
  const bar = top.cloneNode(true) as HTMLElement, barH = top.offsetHeight - (document.body.classList.contains('p-home') ? 0 : 26), away = top.getBoundingClientRect().bottom < 20;
  const mat = add(document.createElement('div'), 'inset:0;z-index:60;'); mat.className = 'mat-bg'; mat.animate([{ opacity: 0 }, { opacity: 1 }], { duration: known ? 260 : 200, fill: 'both' });
  let ms = 210;
  if (known) {
    ms = 470;
    const sheet = add(document.createElement('div'), `left:0;right:0;top:${barH}px;height:${vh}px;z-index:61;border-radius:26px 26px 0 0;box-shadow:0 -5px 14px rgba(4,28,20,.32);background:${SPOTS[slug!].bg};`);
    sheet.animate([{ transform: `translateY(${vh}px)` }, { transform: 'none' }], { duration: ms, easing: EASE, fill: 'both' });
    const img = a.querySelector<HTMLImageElement>('img') ?? document.querySelector<HTMLImageElement>(`[data-obj] a[href="${a.getAttribute('href')}"]`)?.closest('[data-obj]')?.querySelector<HTMLImageElement>('.thing > img, .thing .coil > img') ?? null;
    const thing = a.querySelector('img') ? null : a.closest('[data-obj]')?.querySelector<HTMLElement>('.thing') ?? null, src = thing ?? img;
    if (src) {
      const from = box(src), to = target(slug!); let c: HTMLElement;
      if (thing && !(thing.firstElementChild instanceof HTMLImageElement)) { // a live object: copy it at its own size and scale that
        c = add(thing.cloneNode(true) as HTMLElement, `left:${to.x + to.w / 2 - from.w / 2}px;top:${to.y + to.h / 2 - from.h / 2}px;width:${from.w}px;height:${from.h}px;translate:none;z-index:62;`);
        c.animate([{ transform: `translate(${from.x + from.w / 2 - to.x - to.w / 2}px, ${from.y + from.h / 2 - to.y - to.h / 2}px)` }, { transform: `scale(${to.h / from.h})` }], { duration: ms, easing: EASE, fill: 'both' });
      } else {
        const im = document.createElement('img'); im.src = (thing?.firstElementChild as HTMLImageElement ?? img!).src; im.alt = ''; im.className = 'flyer'; if (!im.src.includes('/bench/')) im.style.borderRadius = SPOTS[slug!].r > 1.6 ? '30px' : '14px';
        c = add(im, `left:${to.x}px;top:${to.y}px;width:${to.w}px;height:${to.h}px;max-width:none;object-fit:contain;z-index:62;`);
        c.animate([{ transform: between(from, to) }, { transform: between({ x: (from.x * 2 + to.x) / 3, y: (from.y * 2 + to.y) / 3 - 26, w: 0, h: from.h + (to.h - from.h) * 0.4 } as Box, { ...to, w: 0 }, -5), offset: 0.35 }, { transform: 'none' }], { duration: ms, easing: 'cubic-bezier(.35,.3,.25,1)', fill: 'both' });
      }
      c.querySelectorAll('[id]').forEach((n) => { if (!n.matches('symbol, symbol *')) n.removeAttribute('id'); });
      src.setAttribute('data-lifted', ''); src.style.visibility = 'hidden';
      const note = JSON.stringify({ slug, to, t: Date.now(), src: (c as HTMLImageElement).src ?? '' }); try { sessionStorage.setItem(KEY, note); } catch { window.name = KEY + note; /* storage is off in sandboxed frames */ }
    }
  }
  add(bar, `left:0;right:0;top:0;z-index:60;padding-bottom:26px;`); if (away) bar.animate([{ transform: 'translateY(-100%)' }, { transform: 'none' }], { duration: 240, easing: EASE });
  setTimeout(() => { a.dataset.go = '1'; a.click(); delete a.dataset.go; setTimeout(clean, 4000); }, ms - 30);
});
addEventListener('pageshow', (e) => { if (e.persisted) clean(); });

// Arriving: pick the object up from where the last page left it
(() => {
  let n: { slug: string; to: Box; t: number; src: string } | null = null;
  try { n = JSON.parse(sessionStorage.getItem(KEY) || 'null'); sessionStorage.removeItem(KEY); } catch { if (window.name.startsWith(KEY)) { try { n = JSON.parse(window.name.slice(KEY.length)); } catch { /* not ours */ } window.name = ''; } }
  const o = document.querySelector<HTMLElement>(OBJ);
  if (!n || !o || calm.matches || n.slug !== slugOf(location.href) || Date.now() - n.t > 5000 || scrollY > 4) return;
  o.style.animation = 'none'; const b = box(o); // measure where it really sits, not mid-entrance
  o.animate([{ transform: between(n.to, b) }, { transform: 'none' }], { duration: 260, easing: EASE });
  if (n.src && !(o instanceof HTMLImageElement)) { const im = document.createElement('img'); im.src = n.src; im.alt = ''; add(im, `left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px;max-width:none;object-fit:contain;z-index:30;`).animate([{ transform: between(n.to, b), opacity: 1 }, { transform: 'none', opacity: 0 }], { duration: 260, easing: EASE }).finished.then(() => im.remove()); }
})();

// Fetch a page the moment it looks like you'll open it, so nothing waits
const got = new Set<string>();
const warm = (e: Event) => { const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href]'); if (!a || a.host !== location.host || a.hash || /\.pdf$/.test(a.pathname) || got.has(a.href)) return; got.add(a.href); const l = document.createElement('link'); l.rel = 'prefetch'; l.href = a.href; document.head.append(l); };
document.addEventListener('pointerover', warm, { passive: true }); document.addEventListener('touchstart', warm, { passive: true });
export {};
