import { buzz } from './moments';
export const FULL = 3; // one wind, three staples
/** Winding and firing for a CoilTool. One crank turn stores one shot. */
export class Coil {
  charge: number; angle = 0;
  private busy = false;
  constructor(public el: HTMLElement, private onChange: (c: Coil) => void) {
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
    if (this.busy || this.charge >= FULL) return Promise.resolve();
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
  fire(): boolean {
    if (this.busy) return false;
    const ok = this.charge >= 0.999;
    this.el.classList.remove('fire', 'dry'); void this.el.offsetWidth;
    this.el.classList.add(ok ? 'fire' : 'dry');
    if (ok) {
      this.charge = Math.max(0, this.charge - 1); this.angle -= 360; buzz(18);
      const drum = this.el.querySelector<HTMLElement>('.coil-drum');
      const from = this.angle + 360;
      drum?.animate?.([{ rotate: from + 'deg' }, { rotate: this.angle + 'deg' }], { duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 260, easing: 'ease-out' });
      this.el.style.setProperty('--a', this.angle + 'deg');
    }
    this.onChange(this);
    return ok;
  }
}
