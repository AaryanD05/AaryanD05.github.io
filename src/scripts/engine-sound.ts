// Off until someone asks for it. Nothing is fetched or created before the first click.
import type { Car } from './car';
let ctx: AudioContext | null = null, node: AudioWorkletNode | null = null, on = false;
export async function toggleSound(): Promise<boolean> {
  if (on) { on = false; await ctx?.suspend(); return false; }
  if (!ctx) {
    const dsp = (await import('./engine-dsp.txt?raw')).default;
    const c = new AudioContext({ latencyHint: 'interactive' });
    const src = dsp + "\nclass P extends AudioWorkletProcessor{constructor(){super();this.e=new Engine(sampleRate);this.port.onmessage=m=>this.e.set(m.data)}process(i,o){const c=o[0];this.e.process(c[0],c[1]||new Float32Array(c[0].length),c[0].length);return true}}registerProcessor('gt3',P);";
    await c.audioWorklet.addModule(URL.createObjectURL(new Blob([src], { type: 'application/javascript' })));
    node = new AudioWorkletNode(c, 'gt3', { numberOfInputs: 0, outputChannelCount: [2] }); node.connect(c.destination); ctx = c;
  }
  on = true; await ctx.resume(); return true;
}
/** Called every frame. When the car is parked the engine goes quiet rather than idling at the reader forever. */
export function feed(c: Car, moving: boolean) {
  if (!node || !on) return;
  node.port.postMessage({ rpm: moving ? c.rpm : 0, load: moving ? c.load : 0, thr: moving ? Math.max(c.thr, c.blip > 0 ? 0.6 : 0) : 0, cut: moving && c.load > 0 ? 0 : 1, speed: c.kmh, view: 0, pop: c.pop > 0 ? 1 : 0, vol: moving ? 0.5 : 0 });
}
