/** Seeded noise for the code-drawn scenery (#235): the same place always gives the same value. */

/** A number in [0, 1) for a whole point. */
export function hash(x: number, y: number, seed = 0): number {
  let h =
    Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(seed | 0, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = Math.imul(h ^ (h >>> 16), 2246822519);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}

/** Smooth noise in [0, 1), its bumps `size` px wide. */
export function noise(x: number, y: number, size: number, seed = 0): number {
  const u = x / size;
  const v = y / size;
  const x0 = Math.floor(u);
  const y0 = Math.floor(v);
  const ease = (t: number): number => t * t * (3 - 2 * t);
  const fx = ease(u - x0);
  const fy = ease(v - y0);
  const top = hash(x0, y0, seed) * (1 - fx) + hash(x0 + 1, y0, seed) * fx;
  const low = hash(x0, y0 + 1, seed) * (1 - fx) + hash(x0 + 1, y0 + 1, seed) * fx;
  return top * (1 - fy) + low * fy;
}
