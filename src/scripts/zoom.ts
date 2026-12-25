// Tap a dense drawing to read it. On a small screen it opens larger than the screen, and you drag to look around.
const pics = document.querySelectorAll<HTMLImageElement>('img[data-zoom]');
if (pics.length) {
  const still = matchMedia('(prefers-reduced-motion: reduce)'), ease = 'cubic-bezier(.2,.8,.2,1)';
  const box = document.createElement('dialog'); box.className = 'zoom';
  box.innerHTML = '<div class="pan" tabindex="0" role="group"></div><button class="zoom-x" type="button" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button>';
  document.body.append(box);
  const pan = box.querySelector<HTMLElement>('.pan')!, big = new Image(); let from: HTMLImageElement | null = null;
  const fly = (back: boolean) => {
    const a = from!.getBoundingClientRect(), b = big.getBoundingClientRect(), small = { transform: `translate(${a.x + a.width / 2 - b.x - b.width / 2}px, ${a.y + a.height / 2 - b.y - b.height / 2}px) scale(${a.width / b.width})` };
    const o = { duration: back ? 200 : 300, easing: ease, fill: back ? 'forwards' as const : 'none' as const };
    box.animate([{ opacity: 0 }, { opacity: 1 }], { duration: o.duration, direction: back ? 'reverse' : 'normal', pseudoElement: '::backdrop', fill: o.fill });
    return big.animate(back ? [{ transform: 'none' }, small] : [small, { transform: 'none' }], o);
  };
  const open = (img: HTMLImageElement) => {
    from = img; pan.append(big); big.src = img.currentSrc || img.src; big.alt = img.alt; pan.setAttribute('aria-label', img.alt);
    const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, fit = Math.min((innerWidth - 24) / w, (innerHeight - 24) / h);
    const s = Math.max(fit, innerWidth < 800 ? Math.min(1, 1100 / w) : Math.min(1, (innerWidth - 24) / w));
    big.style.width = w * s + 'px'; big.style.height = h * s + 'px';
    document.documentElement.style.overflow = 'hidden'; box.showModal();
    pan.scrollTo({ left: (pan.scrollWidth - pan.clientWidth) / 2, top: 0, behavior: 'instant' });
    if (!still.matches) fly(false);
  };
  let closing = false;
  const close = () => {
    if (closing || !box.open) return; closing = true;
    const end = () => { box.close(); document.documentElement.style.overflow = ''; closing = false; [...box.getAnimations({ subtree: true })].forEach((x) => x.cancel()); };
    if (still.matches) end(); else fly(true).finished.then(end, end);
  };
  box.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  box.addEventListener('click', close);
  pics.forEach((img) => {
    const w = document.createElement('span'); w.className = 'zoomable'; img.replaceWith(w); w.append(img);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'zoomer'; b.setAttribute('aria-label', 'Enlarge: ' + img.alt);
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg>'; w.append(b);
    w.addEventListener('click', () => open(img));
  });
}
