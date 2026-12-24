import { buzz } from './moments';
const TOP = [0, 82, 124, 168, 212, 258, 306]; // km/h at the limiter, by gear
const LIMIT = 8000, SHIFT = 7500, FIRST = 4200;
export const ZONES: [string, number, string][] = [['Calm', 0, '#B08CF0'], ['Focused', 85, '#5BA8FF'], ['Elevated', 100, '#3DDC84'], ['High', 118, '#FFB020'], ['Peak', 143, '#FF4D4D']];
type Opts = { auto?: boolean; bpm?: number; onShift?: (lights: number, gear: number) => void };
/** A small engine model: hold the throttle, revs climb, shift at the blue flash. */
export class Dash {
  rpm = 1200; gear = 1; lap = 23.4; delta = -0.309; bpm: number; held = false; lights = 0;
  private raf = 0; private prev = 0; private flash = 0; private f: Record<string, HTMLElement> = {}; private leds: Element[]; private zs: Element[]; private pinned = false;
  constructor(public el: HTMLElement, private o: Opts = {}) {
    el.querySelectorAll<HTMLElement>('[data-f]').forEach((n) => (this.f[n.dataset.f!] = n));
    this.leds = [...el.querySelectorAll('.lights i')]; this.zs = [...el.querySelectorAll('.zones i')];
    this.bpm = o.bpm ?? 82; this.paint();
  }
  /** Show a frozen moment, for dashes nobody is driving. */
  pose(gear: number, rpm: number) { this.gear = gear; this.rpm = rpm; this.paint(); }
  setBpm(v: number) { this.bpm = v; this.pinned = true; this.paint(); }
  throttle(on: boolean) { this.held = on; if (on && !this.raf) { this.prev = performance.now(); this.raf = requestAnimationFrame(this.step); } }
  shift() {
    if (this.gear >= 6) return;
    const n = this.lights;
    const good = n >= 15;
    this.delta += good ? -0.12 : 0.03 * (15 - n);
    this.delta = Math.max(-0.99, Math.min(0.99, this.delta));
    const v = (this.rpm / LIMIT) * TOP[this.gear]; this.gear++; this.rpm = Math.max(1500, (v / TOP[this.gear]) * LIMIT); this.flash = 0;
    buzz(good ? 25 : 8); this.paint(); this.o.onShift?.(n, this.gear);
  }
  private step = (now: number) => {
    const dt = Math.min(0.05, (now - this.prev) / 1000); this.prev = now;
    if (this.held) {
      this.rpm += (5200 / Math.pow(this.gear, 0.85)) * dt;
      if (this.rpm > LIMIT) this.rpm = LIMIT - 140;
      if (!this.pinned && this.bpm < 131) this.bpm += dt * 5;
      if (this.rpm >= SHIFT) { this.flash += dt; if (this.o.auto && this.flash > 0.32 && this.gear < 6) this.shift(); } else this.flash = 0;
    } else {
      this.flash = 0; this.rpm -= 3000 * dt;
      if (this.rpm < 3000 && this.gear > 1) { const v = (this.rpm / LIMIT) * TOP[this.gear]; this.gear--; this.rpm = (v / TOP[this.gear]) * LIMIT; }
      if (!this.pinned && this.bpm > 82) this.bpm -= dt * 3;
    }
    if (this.rpm > 1200 || this.held) this.lap += dt;
    this.paint();
    if (!this.held && this.gear === 1 && this.rpm <= 1200) { this.rpm = 1200; this.raf = 0; this.paint(); return; }
    this.raf = requestAnimationFrame(this.step);
  };
  private set(k: string, v: string) { const n = this.f[k]; if (n && n.textContent !== v) n.textContent = v; }
  private paint() {
    this.lights = Math.max(0, Math.min(15, Math.floor(((this.rpm - FIRST) / (SHIFT - FIRST)) * 15)));
    this.leds.forEach((l, i) => l.classList.toggle('on', i < this.lights));
    this.el.classList.toggle('shift', this.lights >= 15);
    this.el.classList.toggle('blink', this.lights >= 15 && !matchMedia('(prefers-reduced-motion: reduce)').matches && Math.floor(this.flash * 5) % 2 === 1); // under 3 flashes a second
    this.set('gear', String(this.gear)); this.set('speed', String(Math.round(Math.max(0, (this.rpm - 1200) / (LIMIT - 1200)) * TOP[this.gear])));
    this.set('rpm', Math.round(this.rpm / 10) * 10 + ' rpm');
    const s = this.lap % 60; this.set('lap', Math.floor(this.lap / 60) + ':' + s.toFixed(3).padStart(6, '0'));
    this.set('delta', (this.delta < 0 ? '−' : '+') + Math.abs(this.delta).toFixed(3));
    this.f.gain?.style.setProperty('--v', String(Math.max(0, -this.delta))); this.f.lose?.style.setProperty('--v', String(Math.max(0, this.delta)));
    this.f.delta?.parentElement?.classList.toggle('slow', this.delta > 0);
    let z = 0; ZONES.forEach((q, i) => { if (Math.round(this.bpm) >= q[1]) z = i; });
    this.set('bpm', String(Math.round(this.bpm))); this.set('zone', ZONES[z][0]); this.el.style.setProperty('--z', ZONES[z][2]);
    this.zs.forEach((n, i) => n.classList.toggle('on', i === z));
  }
}
/** Press-and-hold for pointer and keyboard alike. */
export function hold(el: HTMLElement, down: () => void, up: () => void) {
  let on = false;
  const d = () => { if (!on) { on = true; el.classList.add('down'); down(); } }, u = () => { if (on) { on = false; el.classList.remove('down'); up(); } };
  el.addEventListener('pointerdown', (e) => { if (e.button) return; try { el.setPointerCapture(e.pointerId); } catch { /* gone */ } d(); });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) el.addEventListener(t, u);
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  el.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); d(); } });
  el.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') u(); });
}
