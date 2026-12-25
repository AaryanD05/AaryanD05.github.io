/** One picture per project, rendered from what its page opens with, so the object you tap is the object you land on.
    If a hero's opening state changes, re-render its picture. r: corner radius as a share of the width (0 for cut-outs).
    t + inset: a traced outline. k, ox, oy: how the picture sits on the hero object (height ratio, centre offset as a share of its height). small: the phone version, where the hero itself lays out differently. */
export interface Thing { src: string; w: number; h: number; r: number; t?: string; inset?: string; k?: number; ox?: number; oy?: number; small?: string }
export const things: Record<string, Thing> = {
  capsule: { src: '/bench/t-capsule.webp', w: 736, h: 1476, r: .139, k: 738 / 720 },
  coil: { src: '/bench/t-coil.webp', w: 826, h: 766, r: 0, t: '/bench/coil-trace.webp', inset: '-5.54% -5.14%' },
  simhud: { src: '/bench/t-simhud.webp', w: 1628, h: 714, r: .037, small: '/bench/t-simhud-s.webp' },
  'heinz-assist': { src: '/bench/ketchup.webp', w: 427, h: 731, r: 0, t: '/bench/ketchup-trace.webp', inset: '-5.01% -8.57%' },
  latent: { src: '/bench/t-latent.webp', w: 660, h: 1326, r: .152, k: 663 / 643 },
  valence: { src: '/bench/t-valence.webp', w: 808, h: 1246, r: .035 },
  restride: { src: '/bench/t-restride.webp', w: 732, h: 1472, r: .148, k: 736 / 720 },
  wallport: { src: '/bench/t-wallport.webp', w: 974, h: 1130, r: 0, t: '/bench/wallport-trace.webp', inset: '-5.31% -6.16%', k: .849, ox: -.006, oy: -.029 },
};
