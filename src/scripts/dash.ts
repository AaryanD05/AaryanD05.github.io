import { buzz } from './moments';
import { Car, RED } from './car';
const SHIFT = 8400, FIRST = 5200, LAP = 5800; // rpm for all lights, rpm for the first, metres a lap
export const ZONES: [string, number, string][] = [['Calm', 0, '#B08CF0'], ['Focused', 85, '#5BA8FF'], ['Elevated', 100, '#3DDC84'], ['High', 118, '#FFB020'], ['Peak', 143, '#FF4D4D']];
type Opts = { auto?: boolean; bpm?: number; shake?: HTMLElement; onShift?: (lights: number, gear: number) => void; onFrame?: (c: Car, moving: boolean) => void };
const calm = matchMedia('(prefers-reduced-motion: reduce)');
/** The dash, fed by a simulated car. The loop stops when the car does, or when the dash is off screen. */
export class Dash {
  car: Car; lap = 0; lapNo = 7; dist = 0; delta = 0; bpm: number; lights = 0; seen = true;
  private raf = 0; private prev = 0; private flash = 0; private kick = 0; private tyre = [71, 65, 64, 70]; private f: Record<string, HTMLElement> = {}; private leds: Element[]; private zs: Element[]; private ty: HTMLElement[]; private pinned = false;
  constructor(public el: HTMLElement, private o: Opts = {}) {
    this.car = new Car(o.auto);
    el.querySelectorAll<HTMLElement>('[data-f]').forEach((n) => (this.f[n.dataset.f!] = n));
    this.leds = [...el.querySelectorAll('.lights i')]; this.zs = [...el.querySelectorAll('.zones i')]; this.ty = [...el.querySelectorAll<HTMLElement>('.tyres i')];
    this.bpm = o.bpm ?? 82; this.paint();
    new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; if (this.seen) this.run(); else { this.throttle(false); this.brake(false); } }).observe(el);
  }
  /** Show a frozen moment, for dashes nobody is driving. */
  pose(gear: number, rpm: number, lap = 23.4, delta = -0.309) { this.car.pose(gear, rpm); this.lap = lap; this.delta = delta; this.seen = false; this.o.onFrame = undefined; this.pinned = true; this.paint(); }
  private get live() { return this.car.tIn > 0 || this.car.v > 0 || this.car.rpm > 930 || Math.abs(this.car.g) > 0.01; }
  private run() { if (!this.raf && this.seen && this.live && !this.pinned) { this.prev = performance.now(); this.raf = requestAnimationFrame(this.step); } }
  throttle(on: boolean) { this.car.tIn = on ? 1 : 0; this.run(); }
  brake(on: boolean) { this.car.bIn = on ? 1 : 0; this.run(); }
  up() {
    const n = this.lights, was = this.car.gear; if (!this.car.up()) return;
    const good = n >= 15; if (was) this.delta += good ? -0.06 : 0.01 * (15 - n);
    this.flash = 0; this.kick = 1; buzz(good ? 25 : 8); this.run(); this.paint(); if (was) this.o.onShift?.(n, this.car.gear);
  }
  down() { if (!this.car.down()) return false; this.kick = 0.7; buzz(8); this.paint(); return true; }
  private step = (now: number) => {
    const dt = Math.min(0.05, (now - this.prev) / 1000), c = this.car; this.prev = now;
    const gear = c.gear;
    for (let i = 0; i < 4; i++) c.step(dt / 4);
    if (c.gear < gear) this.kick = Math.max(this.kick, 0.5);
    if (c.rpm >= SHIFT) { this.flash += dt; if (this.o.auto && c.rpm > 8750) this.up(); } else this.flash = 0;
    const on = c.tIn > 0;
    if (!this.pinned) this.bpm = on ? Math.min(136, this.bpm + dt * 3.2) : Math.max(82, this.bpm - dt * 1.4);
    if (c.v > 1) {
      this.lap += dt; this.dist += c.v * dt; this.delta = Math.max(-0.99, Math.min(0.99, this.delta + dt * (on ? -0.012 : 0.03)));
      if (this.dist > LAP) { this.set('last', time(this.lap)); this.dist = 0; this.lap = 0; this.delta = 0; this.lapNo = this.lapNo % 10 + 1; }
    }
    this.tyre = this.tyre.map((t, i) => t + ((c.v > 8 ? 78 + (i > 1 ? 7 * Math.abs(c.g) : 0) + (i % 3 ? 0 : 3) : 64) - t) * dt * 0.03);
    this.kick *= Math.exp(-dt * 11); this.shake(now); this.paint(); this.o.onFrame?.(c, true);
    if (!this.live || !this.seen) { this.raf = 0; if (this.o.shake) this.o.shake.style.transform = ''; this.o.onFrame?.(c, false); return; }
    this.raf = requestAnimationFrame(this.step);
  };
  /** Engine buzz that grows with revs, a lean under acceleration, a jolt on each shift. */
  private shake(now: number) {
    const el = this.o.shake; if (!el || calm.matches) return;
    const c = this.car, t = now / 1000, a = 0.25 + (c.rpm / RED) ** 1.7 * (0.7 + 1.5 * c.thr) + c.v * 0.012, k = this.kick * 5;
    const x = (Math.sin(t * 97) + Math.sin(t * 61)) * a * 0.5 - c.g * 5, y = (Math.sin(t * 83 + 1) + Math.sin(t * 131)) * a * 0.6 + k * Math.sin(t * 40);
    el.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${(-c.g * 0.9 + Math.sin(t * 71) * a * 0.07).toFixed(3)}deg)`;
  }
  private set(k: string, v: string) { const n = this.f[k]; if (n && n.textContent !== v) n.textContent = v; }
  private paint() {
    const c = this.car;
    this.lights = Math.max(0, Math.min(15, Math.floor(((c.rpm - FIRST) / (SHIFT - FIRST)) * 15)));
    this.leds.forEach((l, i) => l.classList.toggle('on', i < this.lights));
    this.el.classList.toggle('shift', this.lights >= 15);
    this.el.classList.toggle('blink', this.lights >= 15 && !calm.matches && Math.floor(this.flash * 5) % 2 === 1); // under 3 flashes a second
    this.el.classList.toggle('tc', c.slip && c.tIn > 0);
    this.el.style.setProperty('--thr', c.thr.toFixed(2)); this.el.style.setProperty('--brk', c.brk.toFixed(2));
    this.set('gear', c.gear ? String(c.gear) : 'N'); this.set('speed', String(Math.round(c.kmh))); this.set('rpm', Math.round(c.rpm / 10) * 10 + ' rpm');
    this.set('lap', time(this.lap)); this.set('lapn', 'L' + this.lapNo); this.set('delta', (this.delta <= 0 ? '−' : '+') + Math.abs(this.delta).toFixed(3));
    this.f.gain?.style.setProperty('--v', String(Math.max(0, -this.delta))); this.f.lose?.style.setProperty('--v', String(Math.max(0, this.delta)));
    const d = this.f.delta?.parentElement; d?.classList.toggle('slow', this.delta > 0.0005); d?.classList.toggle('even', Math.abs(this.delta) <= 0.0005);
    this.ty.forEach((n, i) => { const t = Math.round(this.tyre[i]); if (n.textContent !== String(t)) n.textContent = String(t); n.className = t < 68 ? 'cool' : 'g'; });
    let z = 0; ZONES.forEach((q, i) => { if (Math.round(this.bpm) >= q[1]) z = i; });
    this.set('bpm', String(Math.round(this.bpm))); this.set('zone', ZONES[z][0]); this.el.style.setProperty('--z', ZONES[z][2]);
    this.zs.forEach((n, i) => n.classList.toggle('on', i === z));
  }
}
const time = (t: number) => Math.floor(t / 60) + ':' + (t % 60).toFixed(3).padStart(6, '0');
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
