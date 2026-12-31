/** What a guardian leaves where he sat, when nobody saw him go (docs/year-6.md, step 6). Drawn in code. */
import { ART_PALETTE as P } from '../../../../data/palette';
import { both, Figure, limb, not, oval, poly } from '../figure';
import { hash } from '../noise';
import { parseHex, type Bitmap } from '../pixels';
import { ramp } from '../sculpt';

const c = parseHex;
const INK = c(P.ink);

/** Where four fires went out. */
export function traceFox(): Bitmap {
  const f = new Figure(64, 36, INK);
  for (let i = 0; i < 4; i++) {
    const turn = (i / 4) * Math.PI * 2 - Math.PI / 5;
    const [x, y] = [32 + Math.cos(turn) * 22, 18 + Math.sin(turn) * 11];
    const ring = both(oval(x, y, 6.5, 4), not(oval(x, y, 3.4, 1.8)));
    f.fill((px, py) => (ring(px, py) && hash(px, py, 650) > 0.18 ? c(P.stone[0]) : null));
    f.fill((px, py) => (oval(x, y, 3.4, 1.8)(px, py) ? c(P.stone[1]) : null));
  }
  return f.image;
}

/** His bowl, upside down, and where its water ran. */
export function traceKappa(): Bitmap {
  const f = new Figure(64, 36, INK);
  f.fill((x, y) =>
    oval(36, 24, 24, 8)(x, y) && hash(x >> 1, y, 651) > 0.12 ? c(P.stone[2]) : null,
  );
  f.part(
    ramp(P.washi[2], P.washi[1], P.washi[0], P.white),
    [both(oval(30, 23, 15, 12), (_x, y) => y < 25)],
    { light: 2, shade: 3 },
  );
  f.part(ramp(P.wood[1], P.washi[2], P.washi[1]), [oval(30, 12, 5, 2)], { light: 1, shade: 1 });
  return f.outline().image;
}

/** His leaves, all let go at once. */
export function traceBamboo(): Bitmap {
  const f = new Figure(64, 40, INK);
  const dry = [P.tea[1], P.straw[2], P.straw[1], P.straw[3]];
  for (let i = 0; i < 26; i++) {
    const turn = hash(i, 1, 652) * Math.PI * 2;
    const far = 0.55 + hash(i, 2, 652) * 0.45;
    const [x, y] = [32 + Math.cos(turn) * 25 * far, 20 + Math.sin(turn) * 14 * far];
    const lie = hash(i, 3, 652) * Math.PI;
    const [dx, dy] = [Math.cos(lie) * 6, Math.sin(lie) * 3.4];
    const color = dry[i % dry.length] ?? P.tea[1];
    f.part(
      ramp(P.tea[0], color, color),
      [poly([x - dx, y - dy], [x - dy * 0.5, y + 2], [x + dx, y + dy], [x + dy * 0.5, y - 2])],
      { light: 0, shade: 1 },
    );
    f.tint(c(P.tea[0]), limb([x - dx * 0.6, y - dy * 0.6], 0.4, [x + dx * 0.6, y + dy * 0.6], 0.4));
  }
  return f.outline().image;
}
