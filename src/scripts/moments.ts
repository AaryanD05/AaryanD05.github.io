// What a visitor does on the site, kept as Capsule-style moments. Lives in this tab only.
export type Moment = { t: number; key: string; n: number; text: string };
const K = 'bench-moments';
let mem: Moment[] | null = null;
export const moments = (): Moment[] => {
  if (mem) return mem;
  try { const v = JSON.parse(sessionStorage.getItem(K) || '[]'); mem = Array.isArray(v) ? v : []; } catch { mem = []; }
  return mem!;
};
/** Repeats of the latest action update it in place, so ten staples are one line, not ten. */
export function log(key: string, text: (n: number) => string) {
  const all = moments(), last = all[all.length - 1];
  if (last && last.key === key) { last.n++; last.t = Date.now(); last.text = text(last.n); }
  else all.push({ t: Date.now(), key, n: 1, text: text(1) });
  if (all.length > 40) all.shift();
  try { sessionStorage.setItem(K, JSON.stringify(all)); } catch { /* private mode: keep it in memory */ }
  dispatchEvent(new CustomEvent('moment'));
}
export const buzz = (p: number | number[]) => { try { navigator.vibrate?.(p); } catch { /* not supported */ } };
