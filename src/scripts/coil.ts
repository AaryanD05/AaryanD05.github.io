import { buzz } from './moments';
export const FULL = 3; // one wind, three staples
/** Winding and firing for a CoilTool. One crank turn stores one shot. */
export class Coil {
  charge: number; angle = 0;
  private busy = false;
  constructor(public el: HTMLElement, private onChange: (c: Coil) => void, private onShot: () => void = () => {}) {
    this.charge = Number(el.dataset.charge ?? FULL);
    const crank = el.querySelector<HTMLElement>('.coil-crank');
    if (crank) this.bind(crank);
  }
  private turn(deg: number) {
    const before = Math.floor(this.charge * 8);
    const room = (FULL - this.charge) * 360, d = Math.min(deg, room);
    this.angle += d; this.charge = Math.min(FULL, this.charge + d / 360);
    if (FULL - this.charge < 0.002) this.charge = FULL;
    this.el.style.setProperty('--a', this.angle + 'deg');
    if (d > 0 && this.charge === FULL) buzz(30); else if (Math.floor(this.charge * 8) !== before) buzz(4);
    this.onChange(this);
  }
  private bind(crank: HTMLElement) {
    let last = 0, on = false;
    const at = (e: PointerEvent) => { const r = crank.getBoundingClientRect(); return (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI; };
    crank.addEventListener('pointerdown', (e) => { if (this.busy) return; e.preventDefault(); e.stopPropagation(); on = true; last = at(e); crank.setPointerCapture(e.pointerId); });
    crank.addEventListener('pointermove', (e) => {
      if (!on) return;
      let d = at(e) - last; if (d > 180) d -= 360; if (d < -180) d += 360;
      last = at(e);
      if (d > 0) this.turn(d); // a pawl stops it unwinding
    });
    const off = () => { on = false; };
    crank.addEventListener('pointerup', off); crank.addEventListener('pointercancel', off);
  }
  /** Wind to full without dragging, for the key and the keyboard. */
  wind(): Promise<void> {
    if (this.busy || this.timer || this.charge >= FULL) return Promise.resolve();
    this.busy = true;
    return new Promise((done) => {
      let prev = performance.now();
      const step = (now: number) => {
        const dt = Math.min(50, now - prev); prev = now;
        this.turn(dt * 1.1);
        if (this.charge < FULL) requestAnimationFrame(step); else { this.busy = false; this.onChange(this); done(); }
      };
      requestAnimationFrame(step);
    });
  }
  get winding() { return this.busy; }
  /** One shot takes this long, tool step included. Faster presses wait their turn. */
  static readonly BEAT = 230;
  private timer = 0; private waiting = 0; private moves: Animation[] = [];
  get firing() { return this.timer !== 0; }
  press() {
    if (this.busy) return;
    if (this.timer) { this.waiting = Math.min(this.waiting + 1, Math.floor(this.charge + 0.001)); return; }
    this.shoot();
  }
  stop() { clearTimeout(this.timer); this.timer = 0; this.waiting = 0; }
  private shoot() {
    const ok = this.charge >= 0.999;
    this.moves.forEach((m) => m.cancel()); this.moves = [];
    const play = (el: Element | null, k: Keyframe[], duration: number) => { if (el && !matchMedia('(prefers-reduced-motion: reduce)').matches) this.moves.push(el.animate(k, { duration, easing: 'ease-out' })); };
    if (!ok) { play(this.el, [{ transform: 'none' }, { transform: 'translateY(.8%)' }, { transform: 'none' }], 180); return; }
    play(this.el, [{ transform: 'none' }, { transform: 'translateY(2.2%)', offset: 0.3 }, { transform: 'translateY(-2.6%) rotate(.8deg)', offset: 0.55 }, { transform: 'none' }], 210);
    const from = this.angle;
    this.charge = Math.max(0, this.charge - 1); this.angle -= 360; buzz(18);
    this.el.style.setProperty('--a', this.angle + 'deg');
    play(this.el.querySelector('.coil-drum'), [{ rotate: from + 'deg' }, { rotate: this.angle + 'deg' }], 220);
    this.timer = window.setTimeout(() => { this.timer = 0; if (this.waiting > 0) { this.waiting--; this.shoot(); } }, Coil.BEAT);
    this.onShot(); this.onChange(this);
  }
}
/** Where an element sits inside an ancestor, ignoring scroll, transforms and anything mid-animation. */
export function spot(el: HTMLElement, inside: HTMLElement) {
  let x = 0, y = 0, e: HTMLElement | null = el;
  while (e && e !== inside) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent as HTMLElement | null; }
  return { x, y };
}
