// Builds Capsule cards the way the app draws them: title, text, picture, file, audio, footer.
export type Cap = { title?: string; text?: string; pic?: string; file?: string; audio?: string; when: string; pin?: boolean; moment?: string };
export const ico = (id: string, cls = 'i') => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); u.setAttribute('href', '#' + id); s.setAttribute('class', cls); s.setAttribute('aria-hidden', 'true'); s.append(u); return s; };
export const el = (tag: string, cls = '', ...kids: (Node | string)[]) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids); return e; };
const lit = (e: HTMLElement, text: string, hit: string) => { const at = hit ? text.toLowerCase().indexOf(hit) : -1; if (at < 0) e.append(text); else e.append(text.slice(0, at), el('mark', '', text.slice(at, at + hit.length)), text.slice(at + hit.length)); return e; };
export const parts = (c: Cap, hit = '') => {
  const out: Node[] = [];
  if (c.title) out.push(lit(el('b'), c.title, hit));
  if (c.pic) { const s = ico('p-' + c.pic, 'pic'); s.setAttribute('viewBox', '0 0 160 100'); s.setAttribute('preserveAspectRatio', 'xMidYMid slice'); out.push(s); }
  if (c.text) out.push(lit(el('p'), c.text, hit));
  if (c.audio) { const w = ico('c-wave', 'wv'); w.setAttribute('viewBox', '0 0 92 24'); w.setAttribute('preserveAspectRatio', 'xMinYMid'); out.push(el('div', 'aud', el('span', 'pl', ico('c-play')), w, c.audio)); }
  if (c.file) out.push(el('span', 'file', ico('c-doc'), lit(el('span'), c.file, hit)));
  return out;
};
