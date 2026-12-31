/**
 * A capture spell's effect (#182), one frame at a time: plain rectangles on
 * whole world pixels, so it is drawn like the rest. Pure: the scene paints them.
 */
import { SPELL_EFFECT as E } from '../../../data/combat/spellEffects';
import { hash } from '../art/noise';
import type { BattleSpell } from './model';

export interface SpellLook {
  readonly method: BattleSpell;
  /** The gesture landed: a stronger effect. */
  readonly landed: boolean;
  /** The spell reached the creature: a binding that does not hold tears. */
  readonly held: boolean;
}

interface Dab {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly color: number;
  readonly alpha: number;
}

interface Spot {
  readonly x: number;
  readonly y: number;
}

/** What to paint: behind the creature, and in front of it. */
export interface SpellFrame {
  readonly behind: readonly Dab[];
  readonly front: readonly Dab[];
}

const TAU = 2 * Math.PI;
const clamp = (t: number): number => Math.max(0, Math.min(1, t));

/**
 * The effect `ms` after the cast, or null once it is over. `caster` and
 * `target` are the middles of the two creatures.
 */
export function spellFrame(
  look: SpellLook,
  ms: number,
  caster: Spot,
  target: Spot,
): SpellFrame | null {
  if (ms >= E.durationMs) return null;
  const fade = clamp((E.durationMs - ms) / E.fadeMs);
  const behind: Dab[] = [];
  const front: Dab[] = [];
  if (look.method === 'tame') tame(behind, front, look.landed, ms, target, fade);
  else if (look.method === 'heal') heal(behind, front, look.landed, ms, caster, fade);
  else if (look.method === 'shield') shield(behind, front, look.landed, ms, caster, fade);
  else if (look.method === 'slow') slow(behind, look.landed, ms, target, fade);
  else bind(behind, front, look, ms, caster, target, fade);
  return { behind, front };
}

/** The star traced in ink and light; landed, a ring closes round it and light rises. */
function tame(
  behind: Dab[],
  front: Dab[],
  landed: boolean,
  ms: number,
  at: Spot,
  fade: number,
): void {
  const { traceMs, motes, moteRise } = E.tame;
  const traced = clamp(ms / traceMs);
  star(behind, at, 1, traced, landed ? E.colors.light : E.colors.gold, fade * (landed ? 1 : 0.6));
  if (!landed) return;
  ring(behind, at, 1.12, traced, E.colors.light, fade * 0.8);
  for (let i = 0; i < motes; i++) {
    const born = traceMs * 0.4 + hash(i, 1, 201) * 420;
    const life = clamp((ms - born) / 620);
    if (ms < born || life >= 1) continue;
    const angle = hash(i, 2, 201) * TAU;
    const size = hash(i, 3, 201) > 0.5 ? 3 : 2;
    front.push({
      x: Math.round(at.x + Math.cos(angle) * E.star.reach + Math.sin(life * 5 + i) * 3),
      y: Math.round(at.y + Math.sin(angle) * E.star.reach - life * moteRise),
      w: size,
      h: size,
      color: i % 3 === 0 ? E.colors.paper : E.colors.light,
      alpha: (1 - life) * fade,
    });
  }
}

/** Care goes to the caster's own side: a ring drawn slowly round the creature, and leaves of light that settle on it. */
function heal(
  behind: Dab[],
  front: Dab[],
  landed: boolean,
  ms: number,
  at: Spot,
  fade: number,
): void {
  const { traceMs, leaves, fall } = E.heal;
  const { leaf, light, paper: white } = E.colors;
  ring(behind, at, 0.86, clamp(ms / traceMs), landed ? leaf : light, fade * 0.9);
  if (landed) ring(behind, at, 1.02, clamp((ms - 160) / traceMs), light, fade * 0.7);
  for (let i = 0; i < (landed ? leaves : leaves / 2); i++) {
    const born = hash(i, 1, 205) * 520;
    const life = clamp((ms - born) / 700);
    if (ms < born || life >= 1) continue;
    const side = (hash(i, 2, 205) - 0.5) * 2;
    front.push({
      x: Math.round(at.x + side * E.star.reach * 0.75 + Math.sin(life * 7 + i) * 5),
      y: Math.round(at.y - fall + hash(i, 3, 205) * 30 + life * fall),
      w: i % 2 === 0 ? 4 : 2,
      h: 2,
      color: i % 3 === 0 ? white : i % 3 === 1 ? light : leaf,
      alpha: Math.sin(life * Math.PI) * fade,
    });
  }
}

/** The guard: papers stand up one by one in an arc before the creature, on the foe's side. */
function shield(
  behind: Dab[],
  front: Dab[],
  landed: boolean,
  ms: number,
  at: Spot,
  fade: number,
): void {
  const { papers, everyMs, riseMs, rise, reach, spread } = E.shield;
  const count = landed ? papers.landed : papers.missed;
  ring(behind, at, 1, clamp(ms / 420), landed ? E.colors.gold : E.colors.light, fade * 0.9);
  if (landed) ring(behind, at, 1.12, clamp((ms - 200) / 420), E.colors.light, fade * 0.7);
  for (let i = 0; i < count; i++) {
    const up = clamp((ms - i * everyMs) / riseMs);
    if (up === 0) continue;
    const angle = (i / (count - 1) - 0.5) * spread - Math.PI / 5;
    paper(
      front,
      at.x + Math.cos(angle) * reach,
      at.y + Math.sin(angle) * reach + (1 - up) * rise,
      // Each turns to show its face as it comes up.
      Math.min(1, 0.2 + up),
      0,
      fade * up,
    );
  }
}

/** Rings on the ground, as on water that hardly moves. */
function slow(behind: Dab[], landed: boolean, ms: number, at: Spot, fade: number): void {
  const { rings, everyMs, openMs } = E.slow;
  for (const [i, reach] of rings.slice(0, landed ? 3 : 2).entries()) {
    const t = clamp((ms - i * everyMs) / openMs);
    if (t > 0) pool(behind, at, reach * (1 - (1 - t) ** 3), fade * (1 - i * 0.2));
  }
}

/** One of them, lit on its near side. */
function pool(out: Dab[], at: Spot, scale: number, alpha: number): void {
  const { flat, foot } = E.slow;
  const { water, light } = E.colors;
  const reach = E.star.reach * scale;
  const steps = Math.max(8, Math.round((TAU * reach) / 5));
  for (let i = 0; i < steps; i++) {
    const angle = (i / steps) * TAU;
    out.push({
      x: Math.round(at.x + Math.cos(angle) * reach) - 2,
      y: Math.round(at.y + foot + Math.sin(angle) * reach * flat),
      w: 4,
      h: 2,
      color: Math.sin(angle) > 0.4 ? light : water,
      alpha,
    });
  }
}

/** What stays of the still water while gestures are slow: one ring that hardly breathes. */
export function stillDabs(ms: number, at: Spot): readonly Dab[] {
  const out: Dab[] = [];
  pool(out, at, 1 + 0.04 * Math.sin(ms / 900), 0.75);
  return out;
}

/** What stays of the guard while it stands: an arc of beads that breathes, inked to show on snow. */
export function guardDabs(ms: number, at: Spot): readonly Dab[] {
  const { reach, spread, beads } = E.shield;
  const alpha = 0.8 + 0.2 * Math.sin(ms / 420);
  return Array.from({ length: beads }, (_, i) => {
    const angle = (i / (beads - 1) - 0.5) * spread * 1.2 - Math.PI / 5;
    const x = Math.round(at.x + Math.cos(angle) * reach);
    const y = Math.round(at.y + Math.sin(angle) * reach);
    const color = i % 4 === 0 ? E.colors.seal : E.colors.gold;
    return [
      { x: x - 1, y: y - 1, w: 5, h: 5, color: E.colors.ink, alpha },
      { x, y, w: 3, h: 3, color, alpha },
    ];
  }).flat();
}

/** Papers fly to the creature. Held, they stick and the star closes on it; else they tear and fall. */
function bind(
  behind: Dab[],
  front: Dab[],
  { landed, held }: SpellLook,
  ms: number,
  caster: Spot,
  target: Spot,
  fade: number,
): void {
  const { flyMs, papers, spots, scraps } = E.bind;
  const count = landed ? papers.landed : papers.missed;
  const since = ms - flyMs;
  for (const [i, [dx, dy]] of spots.slice(0, count).entries()) {
    const to = { x: target.x + dx, y: target.y + dy };
    if (since < 0) {
      const t = clamp(ms / flyMs) ** 0.8;
      const arc = Math.sin(t * Math.PI) * (26 + i * 12);
      paper(
        front,
        caster.x + (to.x - caster.x) * t,
        caster.y + (to.y - caster.y) * t - arc,
        Math.cos(t * 9 + i * 2),
        (1 - t) * 0.6,
        1,
      );
    } else if (held) {
      // It hits, and settles a pixel further.
      paper(front, to.x, to.y + (since < 60 ? -2 : 0), 1, (i - 1) * 0.16 * Math.min(1, i), fade);
    } else {
      for (let n = 0; n < scraps; n++) {
        const [a, b] = [hash(n, i, 202), hash(n, i, 203)];
        const fall = since / 1000;
        front.push({
          x: Math.round(
            to.x + (a - 0.5) * 12 + (a - 0.5) * 90 * fall + Math.sin(since / 90 + n) * 3,
          ),
          y: Math.round(to.y + (b - 0.5) * 22 - 34 * fall + 95 * fall ** 2),
          w: 2 + Math.round(a * 3),
          h: 2 + Math.round(b * 2),
          color: n % 4 === 0 ? E.colors.seal : n % 3 === 0 ? E.colors.shade : E.colors.paper,
          alpha: fade,
        });
      }
    }
  }
  if (!held || since < 0) return;
  // The seal: the star, whole at once, closes from wide to tight, in vermilion.
  const close = 1.45 - 0.55 * clamp(since / 260) ** 0.5;
  star(behind, target, close, 1, E.colors.seal, fade);
  ring(behind, target, close * 1.12, 1, E.colors.seal, fade);
}

/** Seimei's star, one stroke over its five branches; `traced` of it, 0 to 1. */
function star(out: Dab[], at: Spot, scale: number, traced: number, color: number, alpha: number) {
  const point = (i: number): Spot => {
    const angle = -Math.PI / 2 + ((i * 2) % 5) * (TAU / 5);
    return {
      x: at.x + Math.cos(angle) * E.star.reach * scale,
      y: at.y + Math.sin(angle) * E.star.reach * scale,
    };
  };
  for (let side = 0; side < 5; side++) {
    const part = clamp(traced * 5 - side);
    if (part > 0) stroke(out, point(side), point(side + 1), part, color, alpha, side);
  }
}

function ring(out: Dab[], at: Spot, scale: number, traced: number, color: number, alpha: number) {
  const steps = Math.round(TAU * E.star.reach * scale * 0.8);
  for (let i = 0; i < steps * traced; i++) {
    const angle = -Math.PI / 2 + (i / steps) * TAU;
    out.push({
      x: Math.round(at.x + Math.cos(angle) * E.star.reach * scale),
      y: Math.round(at.y + Math.sin(angle) * E.star.reach * scale),
      w: 2,
      h: 2,
      color,
      alpha,
    });
  }
}

/** A brush's stroke: thick where it presses, dry in places near its end, ink under the colour. */
function stroke(
  out: Dab[],
  from: Spot,
  to: Spot,
  part: number,
  color: number,
  alpha: number,
  seed: number,
): void {
  const length = Math.ceil(Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y)));
  const tops: Dab[] = [];
  for (let i = 0; i <= length * part; i++) {
    const t = i / length;
    if (t > 0.7 && hash(i >> 1, seed, 204) > 0.8) continue;
    const x = Math.round(from.x + (to.x - from.x) * t);
    const y = Math.round(from.y + (to.y - from.y) * t);
    const h = t < 0.12 || t > 0.9 ? 1 : 2;
    out.push({ x: x - 1, y: y - 1, w: h + 2, h: h + 2, color: E.colors.ink, alpha: alpha * 0.7 });
    tops.push({ x, y, w: h, h, color, alpha });
  }
  out.push(...tops);
}

/** An ofuda round (`x`, `y`): `turn` from -1 to 1 is how much of its face shows, `lean` tilts it. */
function paper(out: Dab[], x: number, y: number, turn: number, lean: number, alpha: number): void {
  const { height } = E.paper;
  const width = Math.max(3, Math.round(E.paper.width * Math.abs(turn)));
  const inner = width - 2;
  for (let row = 0; row < height; row++) {
    const left = Math.round(x - width / 2 + (row - height / 2) * -lean);
    const top = Math.round(y - height / 2) + row;
    const dab = (dx: number, w: number, color: number): void => {
      if (w > 0) out.push({ x: left + dx, y: top, w, h: 1, color, alpha });
    };
    dab(0, width, E.colors.ink);
    if (row === 0 || row === height - 1) continue;
    dab(1, inner, turn < 0 ? E.colors.shade : E.colors.paper);
    // The back is blank. On the face: a seal at the top, a line of ink running down.
    if (turn < 0) continue;
    const middle = Math.floor(width / 2);
    if (row >= 3 && row <= 6)
      dab(middle - Math.floor(inner / 4), Math.ceil(inner / 2), E.colors.seal);
    if (row >= 9 && row <= 21 && row % 5 !== 3)
      dab(middle - (row % 5 < 2 ? 1 : 0), 1, E.colors.ink);
    if (row === 11 || row === 16)
      dab(middle - Math.floor(inner / 3), Math.ceil((inner * 2) / 3), E.colors.ink);
  }
}
