// The drivetrain from my GT3 engine simulator: real ratios, torque curve, drag and engine braking.
const G = [3.75, 2.38, 1.72, 1.34, 1.11, 0.96, 0.84], FD = 4.19, RW = 0.352, M = 1510, IE = 0.2;
const TQ = [[0, 0], [600, 230], [1000, 262], [1500, 300], [2500, 355], [3500, 395], [4500, 420], [5500, 440], [6250, 450], [7000, 446], [8000, 432], [8500, 423], [9000, 398], [9600, 330]];
export const RED = 9000, IDLE = 900;
const torque = (r: number) => { for (let i = 1; i < TQ.length; i++) if (r <= TQ[i][0]) { const [a, b] = TQ[i - 1], [c, d] = TQ[i]; return b + ((d - b) * (r - a)) / (c - a); } return 330; };
const drag0 = (r: number) => 15 + 0.004 * r + 3e-7 * r * r;
export class Car {
  v = 0; rpm = IDLE; gear = 0; thr = 0; brk = 0; g = 0; load = 0; cut = 0; slip = false;
  tIn = 0; bIn = 0;
  private lim = false; private settle = 0; blip = 0; pop = 0;
  constructor(public auto = false) {}
  get kmh() { return this.v * 3.6; }
  private at(gear: number) { return (this.v / RW) * 9.5493 * G[gear - 1] * FD; }
  /** Put the car at a steady moment. */
  pose(gear: number, rpm: number) { this.gear = gear; this.rpm = rpm; this.v = (rpm / 9.5493 / G[gear - 1] / FD) * RW; }
  up() { if (this.gear >= G.length) return false; this.gear++; this.cut = this.gear > 1 ? 0.055 : 0; this.settle = 0.14; return true; }
  down() { if (this.gear <= 1 || this.at(this.gear - 1) > 8900) return false; this.gear--; this.blip = 0.16; this.settle = 0.26; this.pop = 0.9; return true; }
  step(dt: number) {
    this.thr += (this.tIn - this.thr) * Math.min(1, dt * 9); this.brk += (this.bIn - this.brk) * Math.min(1, dt * 9);
    this.cut = Math.max(0, this.cut - dt); this.settle = Math.max(0, this.settle - dt); this.blip = Math.max(0, this.blip - dt); this.pop = Math.max(0, this.pop - dt);
    if (!this.gear && this.tIn > 0) this.gear = 1;
    if (this.rpm >= RED) this.lim = true; else if (this.rpm < RED - 180) this.lim = false;
    const cut = this.lim || this.cut > 0, idle = Math.min(0.35, Math.max(0, 0.075 + (IDLE - this.rpm) * 0.0005)), t = Math.max(this.thr, idle);
    let F = 0, meff = M; this.slip = false;
    if (this.gear) {
      const ratio = G[this.gear - 1] * FD, geared = this.at(this.gear), bite = this.gear <= 2 ? 1050 + Math.max(0, t - 0.2) * 3200 : 1050;
      if (geared < bite) {
        const to = this.tIn > 0 || this.v > 1 ? bite : IDLE; // clutch slipping off the line
        this.rpm += (to - this.rpm) * Math.min(1, dt * 8); F = this.thr < 0.05 ? 0 : (torque(this.rpm) * t * 0.95 * ratio * 0.9) / RW;
      } else {
        this.rpm = this.settle > 0 ? this.rpm + (geared - this.rpm) * (1 - Math.exp(-dt / (this.blip > 0 ? 0.06 : 0.04))) : geared;
        const net = (cut ? 0 : torque(this.rpm) * t) - drag0(this.rpm); F = (net * ratio * (net > 0 ? 0.9 : 1)) / RW;
        if (this.cut > 0) F = Math.min(F, 0);
        meff += IE * (ratio / RW) ** 2;
      }
      this.slip = F > 12000 && this.v < 22; F = Math.min(F, 12800);
    } else this.rpm += (IDLE - this.rpm) * Math.min(1, dt * 3);
    const roll = this.v > 0.05 ? 0.013 * M * 9.81 : 0, br = this.v > 0.01 ? this.brk * 1.35 * M * 9.81 : 0;
    const a = (F - 0.48 * this.v * this.v - roll - br) / meff, v = Math.max(0, this.v + a * dt);
    this.g += ((this.v > 0 || F > 0 ? a / 9.81 : 0) - this.g) * Math.min(1, dt * 18); this.v = v;
    if (this.v < 0.4 && this.tIn === 0) { this.v = 0; this.gear = 0; }
    this.load = cut ? 0 : Math.max(t, this.blip > 0 ? 0.7 : 0);
    if (this.gear > 1 && this.settle <= 0) {
      // lifting: hold the gear until the revs have really dropped, like a driver would
      const floor = this.brk > 0.3 ? 4200 : this.auto ? 2300 : 1400;
      if (this.tIn === 0 && this.rpm < floor && this.at(this.gear - 1) < 7600) this.down();
      else if (this.auto && this.tIn > 0 && this.rpm < 3200 && this.at(this.gear - 1) < 7600) this.down(); // kick down
    }
  }
}
