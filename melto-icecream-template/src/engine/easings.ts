export const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeSineInOut = (t: number) => -(Math.cos(Math.PI * clamp(t)) - 1) / 2;

export function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const sampleX = (t: number) =>
    3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t;
  const sampleY = (t: number) =>
    3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t;
  const sampleDX = (t: number) =>
    3 * (1 - t) * (1 - t) * x1 + 6 * (1 - t) * t * (x2 - x1) + 3 * t * t * (1 - x2);

  return (x: number): number => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const dx = sampleDX(t);
      if (Math.abs(dx) < 1e-6) break;
      const err = sampleX(t) - x;
      t = clamp(t - err / dx, 0, 1);
    }
    return sampleY(t);
  };
}

export const easeGlide = cubicBezier(0.25, 0.75, 0.2, 1);
export const easeSweep = cubicBezier(0.16, 1, 0.3, 1);
export const easeInOutSmooth = cubicBezier(0.42, 0, 0.58, 1);

export interface StormSeed {
  angle: number;
  phase: number;
  spin: number;
  size: number;
  useActiveBit: boolean;
  randBit: number;
}

export function generateStormSeeds(count = 20): StormSeed[] {
  let s = 42197;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  const out: StormSeed[] = [];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (rand() - 0.5) * 0.36;
    const phase = i / count + rand() * 0.03;
    const spin = (rand() < 0.5 ? -1 : 1) * (200 + rand() * 160);
    const size = 0.7 + rand() * 0.7;
    const useActiveBit = rand() < 0.7;
    const randBit = Math.floor(rand() * 5);
    out.push({ angle, phase, spin, size, useActiveBit, randBit });
  }
  return out;
}
