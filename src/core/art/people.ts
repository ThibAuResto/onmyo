/**
 * The people of the island, drawn in code (#233): a sheet each, a column by
 * facing (down, up, left, right) as in every character sheet and a row by pose
 * (data/gait.ts, #329), and a portrait. Frames are 64 px: someone takes
 * one 32 px tile on the ground and rises half a tile over it.
 */
import { ART_PALETTE as P } from '../../../data/palette';
import { PERSON_POSES, POSE, strideOf } from '../../../data/gait';
import type { Extra, Hexes, PersonLook } from '../../../data/people';
import { both, Figure, limb, oval, poly, twins, type Point, type Shape } from './figure';
import { blit, createBitmap, parseHex, type Bitmap, type Rgb } from './pixels';
import type { Ramp } from './sculpt';

export const PERSON_FRAME = 64;
/** Side of a portrait, in px (data/characters.ts, PORTRAIT_SIZE). */
const PORTRAIT_PX = 38;

type View = 'down' | 'up' | 'side';

const INK = parseHex(P.ink);
const c = parseHex;
const ramp = (hexes: Hexes): Ramp => hexes.map(parseHex);

/** Where a body's parts are, in frame px. The feet stand on the frame's last rows. */
interface Body {
  readonly cx: number;
  readonly head: number;
  readonly shoulder: number;
  readonly hip: number;
  readonly foot: number;
  /** How far what hangs loose trails, at its end: hair, hems, a scarf. */
  readonly loose: { readonly x: number; readonly y: number };
}
const STILL = { x: 0, y: 0 };
const STUDENT: Body = { cx: 32, head: 27, shoulder: 37, hip: 49, foot: 61, loose: STILL };
const CHILD: Body = { cx: 32, head: 32, shoulder: 41.5, hip: 51, foot: 61, loose: STILL };
const ADULT: Body = { cx: 32, head: 21.5, shoulder: 32, hip: 46, foot: 61, loose: STILL };

const BODIES: Readonly<Record<PersonLook['build'], Body>> = {
  adult: ADULT,
  student: STUDENT,
  child: CHILD,
};

/** How far down someone sitting is, and how wide their knees spread, in px. */
const SEATED = { down: 11, knees: 14.5 };

function bodyOf(look: PersonLook): Body {
  const body = BODIES[look.build];
  if (!hasExtra(look, 'seated')) return body;
  const { down } = SEATED;
  return {
    ...body,
    head: body.head + down,
    shoulder: body.shoulder + down,
    hip: Math.min(body.hip + down, body.foot - 5),
  };
}

/** The knees of someone sitting, under the robe or the trousers. */
function lap(f: Figure, look: PersonLook, b: Body, view: View): void {
  if (!hasExtra(look, 'seated')) return;
  const cloth = ramp(look.build === 'adult' ? look.coat : look.trousers);
  const { knees } = SEATED;
  const wide =
    view === 'side' ? oval(b.cx - 3, b.foot - 4, 10.5, 4.4) : oval(b.cx, b.foot - 4, knees, 4.4);
  f.part(cloth, [wide], { light: 1, shade: 2 });
  if (view === 'down')
    f.tint(tone(cloth, 1), limb([b.cx, b.foot - 7], 0.6, [b.cx, b.foot - 2], 0.6));
}

/** A broom held upright: a long handle, its straw on the ground. */
function broom(f: Figure, look: PersonLook, b: Body, view: View, hand: number): void {
  if (!hasExtra(look, 'broom')) return;
  const x = view === 'side' ? b.cx - 10 : b.cx + (view === 'up' ? -13 : 13);
  const wood = ramp([P.lines.wood, P.wood[1], P.wood[2], P.wood[3]]);
  f.part(wood, [limb([x, hand - 20], 1, [x, b.foot - 9], 1)], { light: 0, shade: 1 });
  f.part(
    ramp([P.lines.gold, P.straw[1], P.straw[2], P.straw[3]]),
    [poly([x - 2, b.foot - 11], [x + 2, b.foot - 11], [x + 4.5, b.foot], [x - 4.5, b.foot])],
    { light: 1, shade: 1 },
  );
}

/** Someone at one moment. A leg is 1 or -1: the near one from the side, the one on the right else. */
interface Pose {
  /** Leaning ahead, arms bent, in long strides. */
  readonly run: boolean;
  /** How far leg 1 is ahead, from -1 to 1; the other leg, and arm 1, are as far behind. */
  readonly swing: number;
  /** How fast it goes forward, from -1 to 1: a leg is off the ground while it does. */
  readonly pace: number;
  /** The whole body, a px lower as a foot lands. */
  readonly sink: number;
  /** How high both feet are off the ground, between two steps of a run. */
  readonly air: number;
  /** The head and the shoulders alone, a px lower on a breath out. */
  readonly breath: number;
  readonly blink: boolean;
  /** Front and back: the body leans over the foot that carries it. */
  readonly sway: number;
  readonly loose: (view: View) => Body['loose'];
}

/** Someone who stands, breathing in. */
const STANDING: Pose = {
  run: false,
  swing: 0,
  pace: 0,
  sink: 0,
  air: 0,
  breath: 0,
  blink: false,
  sway: 0,
  loose: () => STILL,
};

function poseOf(row: number): Pose {
  const stride = strideOf(row);
  if (stride === null)
    return { ...STANDING, breath: row === POSE.breath ? 1 : 0, blink: row === POSE.blink };
  const { phase } = stride;
  const pace = Math.cos(phase);
  const swing = Math.sin(phase);
  // What hangs follows an eighth of a turn late.
  const late = phase - Math.PI / 4;
  const steps = { ...STANDING, swing, pace, sway: -Math.round(pace) };
  if (stride.pace === 'run') {
    // Low on the leg that pushes, up in the air as the legs are widest apart, then down on the other.
    const air = Math.max(0, Math.round(2 * Math.sin(phase * 2 - Math.PI / 2 - 0.4)));
    return {
      ...steps,
      run: true,
      sink: air > 0 ? 1 - air : 1,
      air,
      loose: (view) => ({
        x: view === 'side' ? 4 + Math.sin(late * 2) : Math.cos(late) * 1.8,
        y: (view === 'side' ? -3 : -1.5) + Math.cos(late * 2) * 1.5,
      }),
    };
  }
  return {
    ...steps,
    // Down as the front foot lands and takes the weight, up as the legs pass.
    sink: Math.sin(phase * 2 + 0.1) > 0 ? 0 : 1,
    loose: (view) => ({
      x: view === 'side' ? 1.6 + Math.sin(late * 2) : Math.cos(late) * 1.8,
      y: Math.cos(late * 2) * 1.1,
    }),
  };
}

/** How high a leg's foot is, on its way forward. */
const lifted = ({ pace, air }: Pose, leg: number, height: number): number =>
  Math.max(0, leg * pace) * height + air;

const tone = (colors: Ramp, i: number): Rgb => colors[i] ?? INK;

function hasExtra(look: PersonLook, extra: Extra): boolean {
  return look.extras?.includes(extra) ?? false;
}

/** Hair that falls behind the body and the head. */
function backHair(f: Figure, look: PersonLook, b: Body, view: View): void {
  const hair = ramp(look.hair.colors);
  const { cx, head: y } = b;
  const { x: lx, y: ly } = b.loose;
  const side = view === 'side';
  switch (look.hair.style) {
    case 'long':
      f.part(
        hair,
        side
          ? [
              poly(
                [cx - 1, y - 6],
                [cx + 9, y - 4],
                [cx + 11 + lx * 0.6, y + 12],
                [cx + 8 + lx, y + 19 + ly],
                [cx + 1 + lx, y + 17 + ly],
              ),
            ]
          : [
              poly(
                [cx - 10, y - 3],
                [cx + 10, y - 3],
                [cx + 11 + lx, y + 14],
                [cx + 7 + lx, y + 18 + ly],
                [cx - 7 + lx, y + 18 + ly],
                [cx - 11 + lx, y + 14],
              ),
            ],
      );
      break;
    case 'curly':
      f.part(
        hair,
        side
          ? [oval(cx + 6, y - 2, 7.5, 7), oval(cx + 6.5 + lx * 0.5, y + 5 + ly * 0.6, 5.5, 5.5)]
          : [twins(cx, oval(cx - 8, y - 2, 6, 6.5)), twins(cx, oval(cx - 8.5, y + 5, 5, 5))],
      );
      break;
    case 'ponytail':
      if (side) f.part(hair, [limb([cx + 8, y - 6], 3, [cx + 14 + lx * 1.4, y + 9 + ly], 1.6)]);
      else if (view === 'down')
        f.part(hair, [limb([cx + 8, y - 5], 3, [cx + 12 + lx, y + 8 + ly], 1.5)]);
      break;
    default:
  }
}

/** The hair over the head: the fringe of a face, or the whole back of a head. */
function hairCap(f: Figure, look: PersonLook, b: Body, view: View): void {
  const { style } = look.hair;
  const hair = ramp(look.hair.colors);
  const { cx, head: y } = b;
  const { x: lx, y: ly } = b.loose;
  const skull = oval(cx, y - 1, 10.4, 10);
  const above =
    (level: number): Shape =>
    (_x, py) =>
      py < level;

  if (style === 'bald') return;
  if (view === 'up') {
    const nape = style === 'long' || style === 'bob' ? y + 9 : y + 6.5;
    const shapes: Shape[] = [both(skull, above(nape))];
    if (style === 'bob')
      shapes.push(poly([cx - 10.5, y - 2], [cx + 10.5, y - 2], [cx + 11, y + 9], [cx - 11, y + 9]));
    if (style === 'long')
      shapes.push(
        poly(
          [cx - 10.5, y - 2],
          [cx + 10.5, y - 2],
          [cx + 11 + lx, y + 14],
          [cx + 7 + lx, y + 19 + ly],
          [cx - 7 + lx, y + 19 + ly],
          [cx - 11 + lx, y + 14],
        ),
      );
    if (style === 'curly')
      shapes.push(
        twins(cx, oval(cx - 8, y - 4, 5.5, 5.5)),
        twins(cx, oval(cx - 8.5, y + 3, 5, 5)),
        oval(cx, y - 8, 7, 5),
        oval(cx, y + 6, 6, 4),
      );
    f.part(hair, shapes, { light: 2, shade: 3 });
    spikes(f, style, hair, b, view);
    // Strands, a shade darker, so the back of a head is not one flat ball.
    const strand = tone(hair, 1);
    f.dots(
      strand,
      [cx - 4, y - 1],
      [cx - 4, y],
      [cx - 5, y + 1],
      [cx - 5, y + 2],
      [cx + 3, y - 3],
      [cx + 3, y - 2],
      [cx + 4, y - 1],
      [cx + 4, y],
      [cx, y + 2],
      [cx, y + 3],
      [cx - 1, y + 4],
    );
    if (style === 'ponytail')
      f.part(hair, [limb([cx, y - 5], 3.4, [cx + 1 + lx * 1.6, y + 13 + ly], 1.8)]);
    return;
  }

  if (view === 'side') {
    const back = both(skull, (px, py) => px > cx - 1 || py < y - 3.5);
    const shapes: Shape[] = [];
    switch (style) {
      case 'bob':
        shapes.push(
          back,
          poly(
            [cx - 1, y - 4],
            [cx + 10.4, y - 4],
            [cx + 10.6 + lx * 0.6, y + 8],
            [cx + lx * 0.4, y + 8],
          ),
        );
        break;
      case 'long':
        shapes.push(
          back,
          poly(
            [cx + 1, y - 4],
            [cx + 10.4, y - 4],
            [cx + 11 + lx * 0.6, y + 12],
            [cx + 5 + lx, y + 14],
          ),
        );
        break;
      case 'curly':
        shapes.push(
          oval(cx + 5, y - 5, 6.5, 6),
          oval(cx + 7, y + 1, 5.5, 5.5),
          oval(cx - 3, y - 7, 6.5, 4.6),
        );
        break;
      default:
        shapes.push(both(back, (px, py) => py < y + 5 || px > cx + 3));
    }
    // The fringe comes down over the brow.
    shapes.push(
      poly(
        [cx - 10.5, y - 3],
        [cx - 9, y - 8],
        [cx + 2, y - 8],
        [cx + 1, y - 2],
        [cx - 4, y - 3.5],
        [cx - 6, y - 1.5],
        [cx - 8, y - 3],
      ),
    );
    f.part(hair, shapes, { light: 2, shade: 3 });
    spikes(f, style, hair, b, view);
    return;
  }

  const cap = both(skull, above(y - 3.4));
  const locks: Shape[] = [cap];
  // The sides, down to the ears.
  if (style === 'bob')
    locks.push(
      twins(
        cx,
        poly(
          [cx - 10.6, y - 5],
          [cx - 6.8, y - 5],
          [cx - 7.2, y + 6],
          [cx - 10, y + 8.5],
          [cx - 11.2, y + 6],
        ),
      ),
    );
  else if (style === 'long')
    locks.push(
      twins(
        cx,
        poly(
          [cx - 10.6, y - 5],
          [cx - 7, y - 5],
          [cx - 7.6, y + 9],
          [cx - 9.6, y + 16],
          [cx - 11.4, y + 9],
        ),
      ),
    );
  else if (style === 'curly')
    locks.push(
      twins(cx, oval(cx - 7.5, y - 5, 5, 4.6)),
      twins(cx, oval(cx - 9.8, y + 0.5, 3.2, 4)),
      oval(cx, y - 8.5, 7, 4.5),
    );
  else if (style !== 'crown')
    locks.push(
      twins(cx, poly([cx - 10.6, y - 5], [cx - 7.4, y - 5], [cx - 8, y + 0.5], [cx - 9.6, y + 3])),
    );
  else locks.push(twins(cx, oval(cx - 9.4, y, 2.4, 4.4)));
  locks.push(...fringe(style, cx, y));
  f.part(hair, locks, { light: 2, shade: 2 });
  spikes(f, style, hair, b, view);
}

/** What falls over the brow, seen from the front. */
function fringe(style: PersonLook['hair']['style'], cx: number, y: number): Shape[] {
  switch (style) {
    case 'bob':
      return [
        poly(
          [cx - 9, y - 5],
          [cx + 9, y - 5],
          [cx + 8, y - 1],
          [cx + 4, y - 1.6],
          [cx, y - 1],
          [cx - 4, y - 1.6],
          [cx - 8, y - 1],
        ),
      ];
    case 'long':
      return [
        poly([cx - 1, y - 6], [cx - 9, y - 5], [cx - 8.4, y + 1], [cx - 5, y - 2.4]),
        poly([cx - 1, y - 6], [cx + 9, y - 5], [cx + 8.4, y + 1], [cx + 5, y - 2.4]),
      ];
    case 'swept':
      return [
        poly(
          [cx - 9, y - 5],
          [cx + 9, y - 5],
          [cx + 8.4, y + 0.6],
          [cx + 4, y - 2],
          [cx - 2, y - 2.6],
        ),
      ];
    case 'crown':
    case 'bun':
      return [
        poly(
          [cx - 9.6, y - 4],
          [cx, y - 6.5],
          [cx + 9.6, y - 4],
          [cx + 6, y - 3.2],
          [cx, y - 5],
          [cx - 6, y - 3.2],
        ),
      ];
    case 'curly':
      return [oval(cx - 4, y - 4.6, 3.6, 3), oval(cx + 3, y - 4.8, 3.8, 2.8)];
    default:
      return [
        poly([cx - 9, y - 5], [cx - 3, y - 5], [cx - 6.5, y + 0.6]),
        poly([cx - 6, y - 5], [cx + 3, y - 5], [cx - 1.5, y - 0.6]),
        poly([cx, y - 5], [cx + 9, y - 5], [cx + 5.5, y]),
      ];
  }
}

/** What stands off the head: spikes, a tuft, a bun, a topknot. */
function spikes(
  f: Figure,
  style: PersonLook['hair']['style'],
  hair: Ramp,
  b: Body,
  view: View,
): void {
  const { cx, head: y } = b;
  const k = view === 'side' ? 2 : 0;
  // Whole px: a tuft is too small to lean by halves.
  const lx = Math.round(b.loose.x * 0.6);
  const ly = Math.round(b.loose.y);
  switch (style) {
    case 'spiky':
      f.part(
        hair,
        [
          poly([cx - 9 + k, y - 5], [cx - 13 + 2 * k + lx, y - 9 + ly], [cx - 6 + k, y - 9]),
          poly([cx - 8 + k, y - 7], [cx - 8 + 2 * k + lx, y - 15 + ly], [cx - 1 + k, y - 9]),
          poly([cx - 4 + k, y - 8], [cx + 1 + 2 * k + lx, y - 17 + ly], [cx + 5 + k, y - 8]),
          poly([cx + 2 + k, y - 8], [cx + 9 + 2 * k + lx, y - 14 + ly], [cx + 9, y - 5]),
          poly([cx + 7, y - 7], [cx + 14 + lx, y - 7 + ly], [cx + 9, y - 1]),
        ],
        { line: false, light: 1, shade: 2 },
      );
      break;
    case 'short':
      f.part(
        hair,
        [
          poly([cx - 2 + k, y - 9], [cx + 1 + k + lx, y - 14 + ly], [cx + 5 + k, y - 9]),
          poly([cx + 3 + k, y - 9], [cx + 9 + k + lx, y - 12 + ly], [cx + 8, y - 6]),
        ],
        { line: false },
      );
      break;
    case 'tuft':
      f.part(
        hair,
        [
          limb([cx + k, y - 9], 2.4, [cx + 4 + k + lx, y - 15 + ly], 0.8),
          limb([cx - 1 + k, y - 9], 2, [cx - 5 + k + lx, y - 14 + ly], 0.7),
        ],
        { line: false },
      );
      break;
    case 'swept':
      f.part(
        hair,
        [poly([cx - 7, y - 8], [cx + 4 + k + lx, y - 14 + ly], [cx + 11, y - 6], [cx + 4, y - 7])],
        { line: false },
      );
      break;
    case 'braids': {
      // Tied low, they swing in front of the shoulders.
      const braids: Shape[] =
        view === 'side'
          ? [limb([cx + 4, y + 5], 2.6, [cx + 6 + lx, y + 15], 1.7)]
          : [-1, 1].map((of) =>
              limb([cx + of * 8.5, y + 4], 2.5, [cx + of * 9.5 + lx, y + 15], 1.6),
            );
      f.part(hair, braids, { light: 1, shade: 1 });
      for (const x of view === 'side' ? [cx + 6 + lx] : [cx - 10 + lx, cx + 9 + lx]) {
        for (let d = 6; d < 13; d += 3) f.dots(tone(hair, 1), [x, y + d], [x + 1, y + d + 1]);
        f.dots(c(P.vermilion[2]), [x, y + 14], [x + 1, y + 14], [x, y + 13], [x + 1, y + 13]);
      }
      break;
    }
    case 'bunches':
      // Tied high, they bounce beside the cheeks.
      f.part(
        hair,
        view === 'side'
          ? [limb([cx + 8, y - 6], 3, [cx + 13 + lx, y + 3 + ly], 1.8)]
          : [-1, 1].map((of) =>
              limb([cx + of * 11, y - 6], 3, [cx + of * 14.5 + lx, y + 3 + ly], 1.8),
            ),
        { light: 1, shade: 1 },
      );
      for (const x of view === 'side' ? [cx + 7] : [cx - 11, cx + 9])
        f.dots(c(P.gold[0]), [x, y - 7], [x + 1, y - 7], [x, y - 6], [x + 1, y - 6]);
      break;
    case 'bun':
      f.part(hair, [view === 'side' ? oval(cx + 7, y - 9, 4.2, 4) : oval(cx, y - 11.5, 4.6, 4)]);
      break;
    default:
  }
}

function face(f: Figure, look: PersonLook, b: Body, view: View, blink: boolean): void {
  if (view === 'up') return;
  const skin = ramp(look.skin);
  const { cx } = b;
  const y = Math.round(b.head);
  const eye = c(look.eyes);
  const white = c(P.white);
  const adult = look.build === 'adult';
  if (view === 'side') {
    if (blink) f.dots(INK, [cx - 7, y + 2], [cx - 6, y + 2]);
    else {
      f.dots(INK, [cx - 7, y], [cx - 7, y + 1], [cx - 6, y]).dots(
        eye,
        [cx - 6, y + 1],
        [cx - 7, y + 2],
      );
      if (!adult) f.dots(eye, [cx - 6, y + 2]);
    }
    f.dots(tone(skin, 0), [cx - 8, y + 6], [cx - 7, y + 6]);
    f.dots(tone(skin, 1), [cx - 4, y + 4], [cx - 3, y + 4]);
    return;
  }
  for (const side of [-1, 1]) {
    // Two px wide, three tall: ink on top, the eye's own colour, a spark on the left.
    const x = side < 0 ? cx - 5 : cx + 3;
    if (blink) f.dots(INK, [x, y + 2], [x + 1, y + 2]);
    else {
      f.dots(INK, [x, y], [x + 1, y])
        .dots(eye, [x + 1, y + 1], [x, y + 2], [x + 1, y + 2])
        .dots(white, [x, y + 1]);
      f.dots(INK, side < 0 ? [x - 1, y] : [x + 2, y]);
    }
    f.dots(tone(skin, 1), [x + side, y + 4], [x + side + 1, y + 4]);
  }
  f.dots(tone(skin, 0), [cx - 1, y + 6], [cx, y + 6]);
  f.dots(tone(skin, 1), [cx, y + 3]);
}

function headwear(f: Figure, look: PersonLook, b: Body, view: View): void {
  const { cx, head: y } = b;
  const side = view === 'side';
  if (hasExtra(look, 'kerchief')) {
    const cloth = ramp([P.stone[2], P.washi[2], P.washi[0], P.white]);
    const back = side ? 0 : 0;
    f.part(
      cloth,
      [
        both(oval(cx + back, y - 2, 11, 10.4), (_x, py) => py < y - 3.6),
        poly([cx - 11, y - 5], [cx + 11, y - 5], [cx + 10.4, y - 2.6], [cx - 10.4, y - 2.6]),
      ],
      { light: 2, shade: 2 },
    );
    f.dots(
      c(P.vermilion[1]),
      [cx - 6, y - 8],
      [cx, y - 10],
      [cx + 5, y - 7],
      [cx - 1, y - 5],
      [cx - 9, y - 5],
      [cx + 8, y - 4],
    );
  }
  if (hasExtra(look, 'priestHat')) {
    const hat = ramp([P.ink, P.stone[0], P.stone[1], P.stone[2]]);
    f.part(
      hat,
      [
        side
          ? poly([cx - 9, y - 6], [cx - 6, y - 17], [cx + 6, y - 18], [cx + 9.5, y - 5])
          : poly(
              [cx - 9.5, y - 5.5],
              [cx - 6.5, y - 17],
              [cx, y - 19],
              [cx + 6.5, y - 17],
              [cx + 9.5, y - 5.5],
            ),
      ],
      { light: 2, shade: 3 },
    );
    f.tint(
      c(P.gold[1]),
      poly([cx - 10, y - 7], [cx + 10, y - 7], [cx + 10, y - 5.4], [cx - 10, y - 5.4]),
    );
  }
  if (hasExtra(look, 'strawHat')) {
    const straw = ramp([P.lines.gold, P.gold[2], P.wood[3], P.gold[0]]);
    f.part(
      straw,
      [
        poly(
          [cx - 16, y - 3],
          [cx - 8, y - 9],
          [cx, y - 14],
          [cx + 8, y - 9],
          [cx + 16, y - 3],
          [cx + 8, y - 1.6],
          [cx - 8, y - 1.6],
        ),
      ],
      { light: 2, shade: 2 },
    );
    f.dots(
      c(P.gold[2]),
      [cx - 9, y - 5],
      [cx - 5, y - 8],
      [cx - 3, y - 4],
      [cx + 2, y - 10],
      [cx + 4, y - 5],
      [cx + 8, y - 6],
      [cx + 11, y - 4],
      [cx - 12, y - 4],
      [cx, y - 7],
    );
  }
  if (hasExtra(look, 'hairpin') && view !== 'up') {
    const x = side ? cx + 2 : cx + 7;
    f.dots(c(P.vermilion[1]), [x - 1, y - 6], [x + 1, y - 6], [x, y - 7], [x, y - 5]).dots(
      c(P.gold[0]),
      [x, y - 6],
    );
  }
}

function faceExtras(f: Figure, look: PersonLook, b: Body, view: View): void {
  if (view === 'up') return;
  const { cx } = b;
  const y = Math.round(b.head);
  const side = view === 'side';
  if (hasExtra(look, 'beard')) {
    const beard = ramp([P.stone[2], P.stone[3], P.hairSilver[2], P.white]);
    f.part(beard, [
      side
        ? poly(
            [cx - 9, y + 4],
            [cx + 1, y + 4],
            [cx - 1, y + 11],
            [cx - 6, y + 18],
            [cx - 8, y + 11],
          )
        : poly(
            [cx - 7.5, y + 4],
            [cx + 7.5, y + 4],
            [cx + 5.5, y + 11],
            [cx, y + 19],
            [cx - 5.5, y + 11],
          ),
    ]);
    if (!side) f.dots(tone(ramp(look.skin), 0), [cx - 1, y + 6], [cx, y + 6]);
  }
  if (hasExtra(look, 'moustache')) {
    const hair = ramp(look.hair.colors);
    if (side)
      f.dots(tone(hair, 2), [cx - 9, y + 5], [cx - 8, y + 5], [cx - 7, y + 5], [cx - 6, y + 6]);
    else
      f.dots(
        tone(hair, 2),
        [cx - 4, y + 6],
        [cx - 3, y + 5],
        [cx - 2, y + 5],
        [cx - 1, y + 5],
        [cx, y + 5],
        [cx + 1, y + 5],
        [cx + 2, y + 5],
        [cx + 3, y + 6],
      );
  }
  if (hasExtra(look, 'glasses')) {
    const rim = c(P.gold[1]);
    const ring = (x: number): readonly [number, number][] => [
      [x - 1, y - 1],
      [x, y - 1],
      [x + 1, y - 1],
      [x + 2, y - 1],
      [x - 1, y + 3],
      [x, y + 3],
      [x + 1, y + 3],
      [x + 2, y + 3],
      [x - 2, y],
      [x - 2, y + 1],
      [x - 2, y + 2],
      [x + 3, y],
      [x + 3, y + 1],
      [x + 3, y + 2],
    ];
    if (side) f.dots(rim, ...ring(cx - 7), [cx - 3, y], [cx - 2, y], [cx - 1, y]);
    else f.dots(rim, ...ring(cx - 5), ...ring(cx + 3), [cx - 1, y], [cx, y]);
  }
}

/** A cloth bundle (*furoshiki*) on the back: it peeks out over the shoulders from the front. */
function bundle(f: Figure, look: PersonLook, b: Body, view: View): void {
  if (!hasExtra(look, 'bundle')) return;
  const { cx, shoulder: s } = b;
  const cloth = ramp([P.green[0], P.green[1], P.green[2], P.meadow[3]]);
  const [x, y] = view === 'side' ? [cx + 9, s + 5] : [cx, view === 'up' ? s + 6 : s + 3];
  f.part(cloth, [view === 'side' ? oval(x, y, 6.5, 8) : oval(x, y, 11.5, 8.5)], {
    light: 1,
    shade: 3,
  });
  if (view === 'down') return;
  f.part(cloth, [
    poly([x, y - 6], [x - 5, y - 11], [x - 1, y - 8]),
    poly([x, y - 6], [x + 5, y - 11], [x + 1, y - 8]),
  ]);
  const dot = c(P.washi[0]);
  for (const [dx, dy] of [
    [-3, -2],
    [2, 1],
    [-1, 4],
  ] as const)
    f.dots(dot, [x + dx, y + dy], [x + dx + 1, y + dy]);
}

/** An ofuda tucked in the sleeve, half of it out. */
function ofuda(f: Figure, look: PersonLook, b: Body, view: View, hand: number): void {
  if (!hasExtra(look, 'ofuda')) return;
  const [x, y] =
    view === 'side' ? [b.cx - 3, b.hip - 3] : [b.cx + (view === 'up' ? -10 : 10), hand - 3];
  const [left, top] = [Math.round(x) - 2, Math.round(y) - 5];
  for (let row = 0; row < 9; row++)
    for (let at = 0; at < 5; at++) {
      const edge = row === 0 || at === 0 || at === 4;
      const mark = at === 2 && row > 1 && row !== 4;
      f.dots(c(edge ? P.ink : mark ? P.vermilion[1] : P.washi[0]), [left + at, top + row]);
    }
}

/** The ofuda that keeps someone quiet: long, on the chest, or between the shoulders. */
function boundBy(f: Figure, look: PersonLook, b: Body, view: View): void {
  if (!hasExtra(look, 'bound')) return;
  const left = Math.round(b.cx) - (view === 'side' ? 7 : 3);
  const top = Math.round(b.shoulder) + 1;
  for (let row = 0; row < 13; row++)
    for (let at = 0; at < 7; at++) {
      const seal = row > 1 && row < 4 && at > 1 && at < 5;
      const mark = at === 3 && row > 4 && row < 12 && row !== 8;
      const edge = at === 6 || row === 12;
      f.dots(c(seal ? P.vermilion[1] : mark ? P.ink : edge ? P.washi[2] : P.washi[0]), [
        left + at,
        top + row,
      ]);
    }
}

/** A Hayute's head out of the sleeve: pale, two round ears, two eyes. */
function sleeve(f: Figure, look: PersonLook, b: Body, view: View, hand: number): void {
  if (!hasExtra(look, 'sleeve') || view === 'up') return;
  const fur = ramp([P.wood[2], P.wood[3], P.washi[1], P.washi[0]]);
  const [x, y] = view === 'side' ? [b.cx - 4, b.hip - 1] : [b.cx + 12, hand];
  f.part(fur, [oval(x - 2.6, y - 3, 1.7, 1.9), oval(x + 2.6, y - 3, 1.7, 1.9)], { shade: 1 });
  f.part(fur, [oval(x, y, 4, 3.4)], { light: 1, shade: 1 });
  f.dots(c(P.lines.wood), [Math.round(x) - 2, Math.round(y)], [Math.round(x) + 1, Math.round(y)]);
}

/**
 * An arm seen from the front or the back, across from its leg: how far in it
 * comes and how high its hand is. Ahead, it comes up and in; behind, it goes
 * out, and up too when the ground behind is farther.
 */
function armAt(
  b: Body,
  arm: number,
  { swing, run }: Pose,
  view: View,
): { inward: number; hand: number } {
  const rest = b.hip + 1;
  const ahead = -arm * swing;
  // Bent, at a run: a fist comes up to the chest, hidden behind it from the back.
  if (run)
    return ahead >= 0
      ? { inward: ahead * (view === 'down' ? 5 : 1.5), hand: rest - 3 - ahead * 5 }
      : { inward: ahead * 1.5, hand: rest - 3 - ahead };
  if (ahead >= 0) return { inward: ahead * 2.4, hand: rest - ahead * 3 };
  return { inward: ahead, hand: rest + (view === 'down' ? ahead : -ahead) };
}

/** An arm from the side: its shoulder, its elbow and its wrist, then the middle of its hand. */
interface SideArm {
  readonly joints: readonly [Point, Point, Point];
  readonly hand: Point;
}

const sleeveOf = ({ joints: [top, elbow, wrist] }: SideArm, r1: number, r2: number): Shape[] =>
  elbow === wrist
    ? [limb(top, r1, wrist, r2)]
    : [limb(top, r1, elbow, r1), limb(elbow, r1, wrist, r2 - 0.4)];

/** `ahead`, from -1 to 1, is how far it swings towards where they go: the left. `cuff`: how far a straight sleeve ends over the hip. */
function sideArm(b: Body, x: number, ahead: number, run: boolean, cuff = 1): SideArm {
  const top: Point = [x + 1, b.shoulder + 3];
  const rise = Math.abs(ahead);
  if (!run) {
    // Straight: the elbow is on the way.
    const wrist: Point = [x + 1 - ahead * 5, b.hip - cuff - rise];
    return { joints: [top, wrist, wrist], hand: [x + 1 - ahead * 5.75, b.hip + 2 - rise] };
  }
  const elbow: Point = [top[0] - ahead * 4.5, top[1] + 6.5 - rise * 2];
  const wrist: Point = [elbow[0] - 4 - ahead, elbow[1] - 1 - ahead * 3];
  return { joints: [top, elbow, wrist], hand: [wrist[0] - 2.4, wrist[1] - 0.6 - ahead * 0.8] };
}

/** How far the legs of each pace go: `front` seen from the front or the back, `kick` for the foot left behind. */
const STRIDE = {
  walk: {
    robe: { reach: 4.5, lift: 1.6, front: 1.4, flare: 1.4 },
    legs: { reach: 5, lift: 2.6, front: 2.4, kick: 0 },
  },
  run: {
    robe: { reach: 7.5, lift: 3, front: 2, flare: 3 },
    legs: { reach: 8, lift: 5, front: 4, kick: 3 },
  },
} as const;

/** Someone in the pose of a row of the sheet. */
function drawBody(f: Figure, look: PersonLook, view: View, row: number): void {
  const pose = poseOf(row);
  const { swing, run } = pose;
  const { robe, legs } = STRIDE[run ? 'run' : 'walk'];
  /** How far apart the legs are, and the arms, which rise with it. */
  const parted = Math.abs(swing);
  const base = bodyOf(look);
  /** The middle of the feet, whichever way the body leans. */
  const ground = base.cx;
  const b: Body = {
    cx: base.cx + (view === 'side' ? 0 : pose.sway),
    head: base.head + pose.sink + pose.breath,
    shoulder: base.shoulder + pose.sink + pose.breath,
    hip: base.hip + pose.sink,
    foot: base.foot,
    loose: pose.loose(view),
  };
  const { cx, shoulder: s, hip: h, foot } = b;
  const { x: lx } = b.loose;
  /** From the side, a runner's shoulders are ahead of the hips, and the head farther still. */
  const lean = run && view === 'side' ? 2 : 0;
  const sx = cx - lean;
  const up: Body = { ...b, cx: cx - lean * 1.5 };
  const coat = ramp(look.coat);
  const inner = ramp(look.inner);
  const sash = ramp(look.sash);
  const trousers = ramp(look.trousers);
  const skin = ramp(look.skin);
  const shoes = ramp([P.ink, P.wood[0], P.wood[1], P.wood[2]]);
  const adult = look.build === 'adult';
  /** A robe's hem goes up with the feet. */
  const hem = pose.air;

  backHair(f, look, up, view);
  if (view !== 'up') bundle(f, look, b, view);

  if (view === 'side') {
    // The far arm, then the legs, the far one first.
    const far = sideArm(b, sx, swing, run);
    f.part(coat, sleeveOf(far, 2.8, 3), { light: 0, shade: 4 });
    f.part(skin, [oval(...far.hand, 1.9, 1.9)]);
    if (adult) {
      f.part(
        shoes,
        [-1, 1].map((leg) =>
          oval(
            cx - 2 - leg * swing * robe.reach,
            foot - 1.4 - lifted(pose, leg, robe.lift),
            3.6,
            1.9,
          ),
        ),
      );
      f.part(
        coat,
        [
          poly(
            [cx - 5.5, h - 4],
            [cx + 5.5, h - 4],
            [cx + 7.5 + parted * 1.4 + lx * 0.6, foot - 2 - hem],
            [cx - 7 - parted * robe.flare + lx * 0.3, foot - 2 - hem],
          ),
        ],
        { light: 1, shade: 3 },
      );
      f.tint(
        tone(coat, 1),
        poly([cx - 1, h + 2], [cx, h + 2], [cx + 1 + lx, foot - 3], [cx - 1 + lx, foot - 3]),
      );
    } else {
      for (const leg of [-1, 1]) {
        const x = cx - leg * swing * legs.reach;
        // At a run, the foot left behind kicks up.
        const kick = Math.max(0, -leg * swing) * legs.kick;
        const lift = lifted(pose, leg, legs.lift) + kick;
        f.part(shoes, [oval(x - 1.6, foot - 1.4 - lift, 3.6, 1.9)]);
        f.part(
          trousers,
          [
            poly(
              [cx - 4.6, h - 1],
              [cx + 4.6, h - 1],
              [x + 4.4, foot - 3 - lift],
              [x - 4.2, foot - 3 - lift],
            ),
          ],
          { light: leg < 0 ? 0 : 1, shade: 2 },
        );
      }
    }
    f.part(
      coat,
      [
        poly(
          [sx - 4.4, s],
          [sx + 4.2, s],
          [sx + 5.8, s + 4],
          [cx + 5.8 + (adult ? 0 : lx * 0.5), h + (adult ? 0 : 3)],
          [cx - 5.4 + (adult ? 0 : lx * 0.3), h + (adult ? 0 : 3)],
          [sx - 5.6, s + 5],
        ),
      ],
      { light: 1, shade: 2, line: !adult },
    );
    f.part(
      sash,
      [poly([cx - 5.8, h - 4.5], [cx + 6, h - 4.5], [cx + 6, h - 1.5], [cx - 5.8, h - 1.5])],
      { light: 0, shade: 1 },
    );
    f.part(inner, [poly([sx - 5, s - 1], [sx - 0.5, s - 1], [sx - 4, s + 4.5])], {
      light: 0,
      shade: 0,
    });
    apron(f, look, b, view);
  } else {
    const front = view === 'down';
    /** A foot on its way, or behind: farther up the screen, as the ground is seen from above. */
    const raised = (leg: number, height: number): number =>
      lifted(pose, leg, height) + Math.max(0, leg * swing * (front ? -1 : 1)) * height * 0.8;
    if (adult) {
      f.part(
        shoes,
        [-1, 1].map((leg) =>
          oval(ground + leg * 4, foot - 1.4 - raised(leg, robe.front), 3.2, 1.9),
        ),
      );
      f.part(
        coat,
        [
          poly(
            [cx - 7, h - 4],
            [cx + 7, h - 4],
            [ground + 9.5 + lx * 0.6, foot - 2 - hem],
            [ground - 9.5 + lx * 0.6, foot - 2 - hem],
          ),
        ],
        { light: 1, shade: 3 },
      );
      // Folds, and the robe's edge down the front.
      f.tint(
        tone(coat, 1),
        poly(
          [cx - 5, h + 3],
          [cx - 4, h + 3],
          [ground - 5 + lx, foot - 2],
          [ground - 6 + lx, foot - 2],
        ),
        poly(
          [cx + 3, h + 2],
          [cx + 4, h + 2],
          [ground + 6 + lx, foot - 2],
          [ground + 5 + lx, foot - 2],
        ),
      );
      if (front)
        f.tint(
          tone(inner, 2),
          poly(
            [cx - 1, h - 1],
            [cx, h - 1],
            [ground + 1 + lx * 0.6, foot - 2],
            [ground + lx * 0.6, foot - 2],
          ),
        );
    } else {
      for (const leg of [-1, 1]) {
        const lift = raised(leg, legs.front);
        const x = ground + leg * 4.2;
        f.part(shoes, [oval(x, foot - 1.4 - lift, 3.3, 1.9)]);
        f.part(
          trousers,
          [
            poly(
              [cx + (leg < 0 ? -7 : 0), h - 1],
              [cx + (leg < 0 ? 0 : 7), h - 1],
              [x + 4.2, foot - 3 - lift],
              [x - 4.2, foot - 3 - lift],
            ),
          ],
          { light: 1, shade: 2 },
        );
        f.tint(
          tone(trousers, 1),
          poly(
            [x - 0.5, h + 4],
            [x + 0.5, h + 4],
            [x + 0.5, foot - 4 - lift],
            [x - 0.5, foot - 4 - lift],
          ),
        );
      }
    }
    f.part(
      coat,
      [
        poly(
          [cx - 6, s],
          [cx + 6, s],
          [cx + 8.4, s + 3],
          [cx + 7.6 + (adult ? 0 : lx * 0.4), h + (adult ? 0 : 3)],
          [cx - 7.6 + (adult ? 0 : lx * 0.4), h + (adult ? 0 : 3)],
          [cx - 8.4, s + 3],
        ),
      ],
      { light: 1, shade: 2, line: !adult },
    );
    if (front) {
      f.part(inner, [poly([cx - 4, s - 2], [cx + 4, s - 2], [cx, s + 6.5])], {
        light: 0,
        shade: 0,
      });
      // The left side folds over the right one.
      f.tint(tone(coat, 0), limb([cx + 3.6, s], 0.6, [cx - 1.5, s + 8], 0.5));
      f.part(skin, [poly([cx - 2.4, s - 3], [cx + 2.4, s - 3], [cx, s + 2.6])], {
        light: 0,
        shade: 0,
        line: false,
      });
    }
    f.part(
      sash,
      [poly([cx - 7.8, h - 4.5], [cx + 7.8, h - 4.5], [cx + 7.8, h - 1.5], [cx - 7.8, h - 1.5])],
      { light: 0, shade: 1 },
    );
    if (!front && adult)
      f.part(sash, [poly([cx - 3.5, h - 6], [cx + 3.5, h - 6], [cx + 3.5, h], [cx - 3.5, h])], {
        shade: 1,
      });
    if (front && !adult)
      f.dots(tone(sash, 3), [cx - 1, h - 4], [cx, h - 4]).dots(
        tone(sash, 1),
        [cx - 1, h - 2],
        [cx, h - 2],
      );
    apron(f, look, b, view);
    for (const arm of [-1, 1]) {
      const wide = adult ? 1 : 0;
      const { inward, hand } = armAt(b, arm, pose, view);
      const out = cx - arm * inward;
      f.part(skin, [oval(out + arm * (10.6 + wide), hand + 1, 2, 2)]);
      f.part(
        coat,
        [
          limb(
            [cx + arm * 7.4, s + 3.2],
            2.9,
            [out + arm * (10.2 + wide), hand - 3],
            3 + wide * 0.6,
          ),
          ...(adult
            ? [
                poly(
                  [out + arm * 8, hand - 6],
                  [out + arm * 14, hand - 5],
                  [out + arm * 13.4, hand + 1.5],
                  [out + arm * 9, hand + 0.5],
                ),
              ]
            : []),
        ],
        { light: 1, shade: 2 },
      );
      f.tint(
        tone(coat, 3),
        both(
          oval(out + arm * (10.2 + wide), hand - 0.6, 3.4 + wide, 1),
          (_x, py) => py > hand - 1.2,
        ),
      );
    }
  }

  if (view === 'up') bundle(f, look, b, view);
  sleeve(f, look, b, view, armAt(b, 1, pose, view).hand);
  ofuda(f, look, b, view, armAt(b, 1, pose, view).hand);
  broom(f, look, b, view, armAt(b, 1, pose, view).hand);
  lap(f, look, b, view);
  boundBy(f, look, b, view);

  // The head.
  const { cx: hx, head: y } = up;
  if (view === 'side') {
    f.part(
      skin,
      [oval(hx, y, 9.4, 9), poly([hx - 9, y + 1], [hx - 10.6, y + 3.2], [hx - 8.6, y + 4.6])],
      { light: 0, shade: 2 },
    );
    f.part(skin, [oval(hx + 2.6, y + 2, 1.8, 2.4)], { light: 0, shade: 1 });
  } else {
    f.part(skin, [twins(hx, oval(hx - 9.6, y + 2, 1.8, 2.4))], { light: 0, shade: 1 });
    f.part(skin, [oval(hx, y, 9.4, 9)], { light: 0, shade: 2 });
  }
  face(f, look, up, view, pose.blink);
  hairCap(f, look, up, view);
  faceExtras(f, look, up, view);
  headwear(f, look, up, view);

  if (hasExtra(look, 'scarf')) {
    const cloth = ramp([P.lines.vermilion, P.vermilion[0], P.vermilion[1], P.vermilion[2]]);
    f.part(
      cloth,
      view === 'side'
        ? [
            limb([sx - 5, s + 0.5], 2.4, [sx + 5, s - 0.5], 2.4),
            limb([sx + 5, s + 1], 2, [cx + 11 + lx, s + 7 - lx + b.loose.y], 1.6),
          ]
        : [
            limb([cx - 6, s + 0.5], 2.4, [cx + 6, s + 0.5], 2.4),
            limb(
              [cx + 5, s + 1],
              1.8,
              [cx + (view === 'up' ? -1 : 6) + lx, s + 9 + b.loose.y],
              1.9,
            ),
          ],
    );
  }

  if (view === 'side') {
    // The near arm swings over the body.
    const near = sideArm(b, sx, -swing, run, 1.5);
    const fist = (): Figure => f.part(skin, [oval(...near.hand, 2, 2)]);
    if (!run) fist();
    f.part(coat, sleeveOf(near, 3, 3.2 + (adult ? 0.6 : 0)), { light: 1, shade: 2 });
    // A bent arm holds it in front of the sleeve.
    if (run) fist();
  }
  beltItems(f, look, b, view);
}

function apron(f: Figure, look: PersonLook, b: Body, view: View): void {
  if (!hasExtra(look, 'apron') || view === 'up') return;
  const cloth = ramp([P.stone[2], P.washi[2], P.washi[0], P.white]);
  const { cx, hip: h, foot } = b;
  const shape =
    view === 'side'
      ? poly([cx - 6.4, h - 3], [cx - 0.5, h - 3], [cx - 1, foot - 5], [cx - 7.4, foot - 5])
      : poly([cx - 5.5, h - 3], [cx + 5.5, h - 3], [cx + 6.5, foot - 5], [cx - 6.5, foot - 5]);
  f.part(cloth, [shape], { light: 1, shade: 2 });
}

function beltItems(f: Figure, look: PersonLook, b: Body, view: View): void {
  const { cx, hip: h, shoulder: s } = b;
  if (hasExtra(look, 'keys') && view !== 'up')
    f.dots(
      c(P.gold[1]),
      [cx + 5, h - 1],
      [cx + 4, h],
      [cx + 6, h],
      [cx + 5, h + 1],
      [cx + 5, h + 2],
      [cx + 5, h + 3],
      [cx + 6, h + 3],
    );
  if (hasExtra(look, 'brush') && view === 'down')
    f.dots(c(P.wood[3]), [cx + 4, h - 8], [cx + 4, h - 7], [cx + 4, h - 6], [cx + 4, h - 5]).dots(
      INK,
      [cx + 4, h - 10],
      [cx + 4, h - 9],
      [cx + 5, h - 9],
    );
  if (hasExtra(look, 'prayerBeads') && view !== 'side') {
    const bead = c(P.wood[0]);
    for (let i = -4; i <= 4; i++)
      f.dots(i % 2 === 0 ? bead : c(P.wood[2]), [cx - 0.5 + i * 1.4, s + 6 - Math.abs(i) * 1.2]);
  }
}

function frame(look: PersonLook, facing: number, row: number): Bitmap {
  const view: View = facing === 0 ? 'down' : facing === 1 ? 'up' : 'side';
  const f = new Figure(PERSON_FRAME, PERSON_FRAME, INK, facing === 3);
  drawBody(f, look, view, row);
  return f.outline().image;
}

/** The sheet of someone: four facings, a row by pose; the others left blank if only some `rows` are asked for. */
export function personSheet(look: PersonLook, rows?: readonly number[]): Bitmap {
  const sheet = createBitmap(4 * PERSON_FRAME, PERSON_POSES * PERSON_FRAME);
  for (let row = 0; row < PERSON_POSES; row++) {
    if (rows?.includes(row) === false) continue;
    for (let facing = 0; facing < 4; facing++) {
      blit(sheet, frame(look, facing, row), facing * PERSON_FRAME, row * PERSON_FRAME, {
        x: 0,
        y: 0,
        width: PERSON_FRAME,
        height: PERSON_FRAME,
      });
    }
  }
  return sheet;
}

/** How much larger than on the map a portrait draws someone. */
const CLOSE = 1.6;

/** The bust of someone, for the dialogues: the same shapes, closer, with a finer face. */
export function personPortrait(look: PersonLook): Bitmap {
  const b = bodyOf(look);
  const tall = hasExtra(look, 'priestHat') ? 1.5 : hasExtra(look, 'strawHat') ? 2 : 0;
  const size = PORTRAIT_PX;
  const left = b.cx - size / 2 / CLOSE;
  const top = b.head - size / 2 / CLOSE - 1 - tall;
  const f = new Figure(size, size, INK, false, { zoom: CLOSE, x: left, y: top });
  const { cx, head: y, shoulder: s } = b;
  const coat = ramp(look.coat);
  const inner = ramp(look.inner);
  const skin = ramp(look.skin);
  backHair(f, look, b, 'down');
  f.part(coat, [
    poly(
      [cx - 6, s],
      [cx + 6, s],
      [cx + 13, s + 5],
      [cx + 14, s + 20],
      [cx - 14, s + 20],
      [cx - 13, s + 5],
    ),
  ]);
  f.part(inner, [poly([cx - 5, s - 2], [cx + 5, s - 2], [cx, s + 7])], { light: 0, shade: 1 });
  f.part(skin, [poly([cx - 3, s - 3], [cx + 3, s - 3], [cx, s + 3])], {
    light: 0,
    shade: 0,
    line: false,
  });
  f.part(skin, [twins(cx, oval(cx - 9.6, y + 2, 1.8, 2.4))], { light: 0, shade: 1 });
  f.part(skin, [oval(cx, y, 9.4, 9)], { light: 1, shade: 3 });
  closeFace(f, look, Math.round((cx - left) * CLOSE), Math.round((y - top) * CLOSE));
  hairCap(f, look, b, 'down');
  closeExtras(f, look, b, Math.round((cx - left) * CLOSE), Math.round((y - top) * CLOSE));
  headwear(f, look, b, 'down');
  if (hasExtra(look, 'scarf')) {
    const cloth = ramp([P.lines.vermilion, P.vermilion[0], P.vermilion[1], P.vermilion[2]]);
    f.part(cloth, [limb([cx - 7, s + 1], 2.8, [cx + 7, s + 1], 2.8)]);
  }
  return f.outline().image;
}

/** The face of a portrait, stamped px by px round (`x`, `y`), the middle of the head. */
function closeFace(f: Figure, look: PersonLook, x: number, y: number): void {
  const skin = ramp(look.skin);
  const colors = {
    k: INK,
    e: c(look.eyes),
    w: c(P.white),
    s: tone(skin, 1),
    m: tone(skin, 0),
  };
  const adult = look.build === 'adult';
  const left = adult ? ['kkkk', 'kwek', ' wek', '  e '] : ['kkkk', 'kwek', ' wek', ' eek', '  e '];
  const right = adult ? ['kkkk', 'kwek', 'kwe ', ' e  '] : ['kkkk', 'kwek', 'kwe ', 'kee ', ' e  '];
  f.stamp(x - 8, y, left, colors).stamp(x + 4, y, right, colors);
  f.stamp(x - 1, y + 5, [' s', 'ss'], colors);
  f.stamp(x - 2, y + 9, adult ? ['mmmm'] : ['m  m', ' mm '], colors);
  if (!adult) f.stamp(x - 10, y + 6, ['ss'], colors).stamp(x + 8, y + 6, ['ss'], colors);
}

function closeExtras(f: Figure, look: PersonLook, b: Body, x: number, y: number): void {
  const { cx, head } = b;
  const hair = ramp(look.hair.colors);
  if (hasExtra(look, 'beard')) {
    const beard = ramp([P.stone[2], P.stone[3], P.hairSilver[2], P.white]);
    f.part(beard, [
      poly(
        [cx - 9, head + 2],
        [cx - 6, head + 4],
        [cx + 6, head + 4],
        [cx + 9, head + 2],
        [cx + 6, head + 11],
        [cx, head + 16],
        [cx - 6, head + 11],
      ),
    ]);
    f.stamp(x - 2, y + 9, ['mmmm'], { m: tone(ramp(look.skin), 0) });
  }
  if (hasExtra(look, 'moustache'))
    f.stamp(x - 5, y + 7, ['  hhhhhh  ', ' hhh  hhh ', 'hh      hh'], { h: tone(hair, 2) });
  if (hasExtra(look, 'glasses')) {
    const lens = [' gggggg ', 'g      g', 'g      g', 'g      g', 'g      g', ' gggggg '];
    const g = { g: c(P.gold[1]) };
    f.stamp(x - 10, y - 1, lens, g)
      .stamp(x + 2, y - 1, lens, g)
      .stamp(x - 2, y + 1, ['gggg'], g);
  }
}
