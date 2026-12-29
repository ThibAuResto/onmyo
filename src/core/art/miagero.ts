/**
 * Miagero (docs/bestiary.md), the shadow that grows as one looks up: a cloak of
 * night with no feet, a neck without an end, a string of road lanterns round it.
 * One drawing for the map and the fight. No single eye, no mouth, no monk: it is
 * not angry, it is as big as everyone's fear.
 */
import { ART_PALETTE as P } from '../../../data/palette';
import { BLINK, breathOf, INK, type Painter } from './creaturePose';
import { both, Figure, limb, oval, poly, type Point } from './figure';
import { hash } from './noise';
import { blit, parseHex } from './pixels';
import { ramp } from './sculpt';

const c = parseHex;
const SIDE = 128;
const ON_MAP = 192;

const DARK = ramp(P.ink, P.hairInk[1], P.indigo[0], P.indigo[3]);
const FOLD = ramp(P.ink, P.ink, P.hairInk[1], P.indigo[2]);
const PAPER = ramp(P.lines.washi, P.vermilion[1], P.gold[0], P.washi[0]);
const CORD = ramp(P.ink, P.wood[0], P.wood[1], P.wood[2]);

/** The middle of the neck, from the shoulders (0) to the head (1). */
const neckAt = (t: number, up: number, m: number): Point => [
  64 + m * Math.sin(t * Math.PI * 1.7) * (6 + t * 13),
  88 - t * (64 + up),
];
/** How thick it is there: it leaves the shoulders without a seam, then is only a thread more than a line. */
const thickAt = (t: number): number => 5.2 + 13 * Math.max(0, 1 - t * 3.2) ** 2 + (1 - t) * 1.6;

/** A road lantern, hung by its cord, still lit. */
function lantern(f: Figure, x: number, y: number, r: number): void {
  f.part(PAPER, [oval(x, y, r, r * 1.25)], { light: 1, shade: 1 });
  for (const at of [-1, 1])
    f.tint(INK, limb([x - r * 0.6, y + at * r * 1.25], 0.8, [x + r * 0.6, y + at * r * 1.25], 0.8));
  f.tint(c(P.white), oval(x, y, r * 0.4, r * 0.6));
}

function whole(f: Figure, { up, blink, back }: { up: number; blink: boolean; back: boolean }) {
  const m = back ? -1 : 1;
  // Behind the head, what it trails: smoke, or hair.
  const [hx, hy] = neckAt(1, up, m);
  for (let i = 0; i < 5; i++) {
    const [x, y] = [hx - m * (4 + i * 1.5), hy - 8 + i * 3.4];
    const long = 15 + hash(i, 3, 451) * 13;
    const mid: Point = [x - m * long * 0.6, y - 2 + i * 1.2];
    f.part(
      DARK,
      [limb([x, y], 2.6, mid, 1.5), limb(mid, 1.5, [x - m * long, y + 1 + i * 2], 0.5)],
      {
        light: 1,
        shade: 1,
      },
    );
  }

  // The cloak and the neck in one: wide at the ground, where it comes apart like smoke.
  const steps = 30;
  f.part(
    DARK,
    [
      poly([64, 70], [78, 80], [88, 96], [98, 116], [30, 116], [40, 96], [50, 80]),
      ...Array.from({ length: 9 }, (_, i) => {
        const x = 32 + i * 8;
        const lean = (x - 64) * 0.24;
        const long = 5 + hash(i, 1, 451) * 7;
        return poly([x - 6, 112], [x + 6, 112], [x + lean + 2, 116 + long], [x + lean, 116 + long]);
      }),
      ...Array.from({ length: steps }, (_, i) =>
        limb(
          neckAt(i / steps, up, m),
          thickAt(i / steps),
          neckAt((i + 1) / steps, up, m),
          thickAt((i + 1) / steps),
        ),
      ),
    ],
    { light: 1, shade: 3 },
  );
  for (const [x, lean, y] of [
    [52, -12, 92],
    [60, -5, 98],
    [69, 5, 98],
    [77, 13, 92],
  ] as const)
    f.part(FOLD, [limb([x, y], 0.8, [x + lean, 115], 2.4)], { light: 1, shade: 1, line: false });

  // The head: small, long, bent over whoever looks up.
  f.part(DARK, [oval(hx + m * 3, hy, 14, 10.5, m * 0.35)], { light: 1, shade: 3 });
  if (!back) {
    for (const side of [-1, 1]) {
      const [x, y] = [hx + m * 4 + side * 5.6, hy + 1.5 + m * side * 1.6];
      if (blink) {
        f.tint(c(P.snow[0]), limb([x - 2.6, y], 0.7, [x + 2.6, y], 0.7));
        continue;
      }
      // Two pale moons under lids that fall outwards: it is sorry to be there.
      const lid = both(oval(x, y, 3.8, 3.6), (u, v) => v > y - 1.9 + side * (u - x) * 0.45);
      f.tint(c(P.snow[1]), lid);
      f.tint(c(P.white), both(oval(x - 0.6, y + 0.4, 1.9, 1.7), lid));
    }
  }

  // The lanterns of the road, one after the other, now round its neck.
  const string = (t: number): Point => [
    64 + Math.cos(Math.PI * (1 - t)) * 21,
    82 + Math.sin(Math.PI * t) * (back ? 6 : 17),
  ];
  f.part(
    CORD,
    Array.from({ length: 16 }, (_, i) => limb(string(i / 16), 0.9, string((i + 1) / 16), 0.9)),
    { light: 0, shade: 0 },
  );
  for (let i = 0; i < 7; i++) {
    const [x, y] = string((i + 0.5) / 7);
    lantern(f, x, y + 5, i === 3 ? 4.6 : 3.7);
  }
  f.outline();
}

/** On the map: the same from every side. It never stops growing, and coming back. */
export const miagero: Painter = (s, _view, step) => {
  const f = new Figure(ON_MAP, ON_MAP, INK, false, { zoom: ON_MAP / SIDE, x: 0, y: 0 });
  whole(f, { up: breathOf(step) * 4, blink: step === BLINK, back: false });
  blit(s.image, f.image, 0, 0);
};

export const miageroFights = ({
  f,
  back,
}: {
  readonly f: Figure;
  readonly back: boolean;
}): void => {
  const drawn = new Figure(SIDE, SIDE, INK);
  whole(drawn, { up: 6, blink: false, back });
  blit(f.image, drawn.image, 0, 0);
};
