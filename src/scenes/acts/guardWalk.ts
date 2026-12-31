/** The road back from Asanagi, under Kabai (docs/year-4.md, step 5). */
import type Phaser from 'phaser';
import { ECHO, FALLS, GUARD_WALK, guardGesture, type Fall } from '../../../data/guardWalk';
import { playSfx } from '../../audio/playSfx';
import { hash } from '../../core/art/noise';
import { TILE } from '../screen';
import { toneOf } from './mirage';
import type { Act, ActStage } from './stage';
import { tremble } from './tremors';

/** What the player missed so far on the road, kept from one zone to the next. */
const MISSES = 'guardWalk.misses';

interface Circle {
  readonly x: number;
  readonly y: number;
  readonly rx: number;
  readonly ry: number;
}

/** The circle that holds everyone, on the ground; round the player alone if the file is too long to show. */
function around(sprites: readonly Phaser.GameObjects.Sprite[]): Circle {
  const { room, least, most, height } = GUARD_WALK.circle;
  const xs = sprites.map((s) => s.x);
  const ys = sprites.map((s) => s.y);
  const [left, right] = [Math.min(...xs), Math.max(...xs)];
  const [top, bottom] = [Math.min(...ys), Math.max(...ys)];
  const [player] = sprites;
  if (player !== undefined && Math.max(right - left, bottom - top) / 2 + room > most)
    return { x: player.x, y: player.y + 8, rx: least * 2, ry: height * 1.6 };
  return {
    x: (left + right) / 2,
    y: (top + bottom) / 2 + 8,
    rx: Math.max(least, (right - left) / 2 + room),
    ry: Math.max(height, (bottom - top) / 2 + room),
  };
}

const BEAD = [
  [1, 5, 'ink'],
  [0, 3, 'tone'],
] as const;

/** Beads on the circle, `scale` times its size: inked, to show on snow as on sand. */
function beads(
  drawn: Phaser.GameObjects.Graphics,
  { x, y, rx, ry }: Circle,
  scale: number,
  tone: string,
  alpha: number,
  grown = 0,
): void {
  const { circle, ink } = GUARD_WALK;
  const count = Math.round((Math.PI * (rx + ry) * scale) / circle.gap);
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const [bx, by] = [
      Math.round(x + Math.cos(angle) * rx * scale),
      Math.round(y + Math.sin(angle) * ry * scale),
    ];
    for (const [out, size, which] of BEAD)
      drawn
        .fillStyle(toneOf(which === 'ink' ? ink : tone), alpha)
        .fillRect(bx - 1 - out - grown, by - 1 - out - grown, size + grown * 2, size + grown * 2);
  }
}

/** A stone, or a clod of snow: round, lit from above, inked if it has a third tone. */
function lump(
  drawn: Phaser.GameObjects.Graphics,
  { x, y }: { readonly x: number; readonly y: number },
  width: number,
  height: number,
  [body, light, ink]: readonly [string, string, string?],
  alpha: number,
): void {
  const [left, top] = [x - (width >> 1), y - (height >> 1)];
  /** A row's share of the width: a circle's, stretched. */
  const inset = (row: number): number => {
    const t = ((row + 0.5) / height) * 2 - 1;
    return Math.round((width / 2) * (1 - Math.sqrt(1 - t * t)));
  };
  for (let row = 0; row < height; row++) {
    const cut = inset(row);
    if (ink !== undefined)
      drawn
        .fillStyle(toneOf(ink), alpha)
        .fillRect(left + cut - 1, top + row - 1, width - cut * 2 + 2, 3);
  }
  for (let row = 0; row < height; row++) {
    const cut = inset(row);
    drawn
      .fillStyle(toneOf(row < height * 0.4 ? light : body), alpha)
      .fillRect(left + cut, top + row, width - cut * 2, 1);
  }
}

/** It all comes down: on the circle, that sends it aside, or on the road ahead of a group that steps back. */
function falls(scene: Phaser.Scene, fall: Fall, circle: Circle, held: boolean): Promise<void> {
  const { pieces, tones, ink } = GUARD_WALK;
  const drawn = scene.add.graphics().setDepth(Number.MAX_SAFE_INTEGER);
  const total = pieces.spreadMs + pieces.ms + pieces.slideMs;
  const cast = tones[fall.what];
  return new Promise((resolve) => {
    scene.tweens.addCounter({
      from: 0,
      to: total,
      duration: total,
      onUpdate: (counter) => {
        const ms = counter.getValue() ?? 0;
        drawn.clear();
        for (let i = 0; i < pieces.count; i++) {
          const since = ms - hash(i, 1, 391) * pieces.spreadMs;
          if (since < 0) continue;
          const angle = hash(i, 2, 391) * Math.PI * 2;
          const reach = Math.sqrt(hash(i, 3, 391));
          const tx = circle.x + Math.cos(angle) * circle.rx * reach;
          const ty = circle.y + Math.sin(angle) * circle.ry * reach;
          // Held, it stops on a dome over their heads, then slides down its side.
          const dome = held ? Math.sqrt(1 - reach ** 2) * 58 + 14 : 0;
          const down = Math.min(1, since / pieces.ms) ** 2;
          const slid = Math.max(0, Math.min(1, (since - pieces.ms) / pieces.slideMs));
          const out = held ? 1 + (1.08 / Math.max(0.2, reach) - 1) * slid : 1;
          const px = circle.x + (tx - circle.x) * out;
          const py = circle.y + (ty - circle.y) * out;
          const up = (1 - down) * pieces.from + dome * (1 - slid ** 2);
          const size = 5 + Math.round(hash(i, 4, 391) * (fall.what === 'snow' ? 10 : 7));
          const alpha = 1 - Math.max(0, slid - 0.6) / 0.4;
          const at = { x: Math.round(px), y: Math.round(py - up) };
          lump(drawn, at, size, Math.round(size * 0.8), [cast[i % 2] ?? ink, cast[2], ink], alpha);
        }
      },
      onComplete: () => {
        drawn.destroy();
        resolve();
      },
    });
  });
}

/** The ground gives way, and the player has one gesture to stand in front of everyone. */
async function under(stage: ActStage, fall: Fall): Promise<void> {
  const { scene } = stage;
  const { opens, now, bead, closing, waiting, held: light, back, says } = GUARD_WALK;
  const misses = Number(scene.data.get(MISSES) ?? 0);
  const everyone = stage.everyone();
  const circle = around(everyone);
  tremble(scene, fall.tremor);
  // Over everything: a house beside them would hide it (#418).
  const drawn = scene.add.graphics().setDepth(Number.MAX_SAFE_INTEGER);
  const gesture = guardGesture(fall, misses);
  const result = await stage.gesture(gesture, 'prompt.shield', (ms) => {
    const near = Math.min(1, ms / fall.closesMs);
    drawn.clear();
    const open = Math.abs(ms - gesture.targetMs) <= gesture.toleranceMs;
    if (open)
      drawn
        .fillStyle(toneOf(waiting), now.fill)
        .fillEllipse(circle.x, circle.y, circle.rx * 2, circle.ry * 2);
    beads(drawn, circle, 1, waiting, 1, open ? now.grown : 1);
    beads(drawn, circle, opens - (opens - 1) * near, closing, 1, 1);
  });
  drawn.clear();
  if (result === 'success') {
    playSfx(scene, 'shield');
    beads(drawn, circle, 1, light, 1);
    beads(drawn, circle, 1.06, bead, 1);
    await falls(scene, fall, circle, true);
    drawn.destroy();
    return;
  }
  drawn.destroy();
  scene.data.set(MISSES, misses + 1);
  // They step back in time: it lands where they were.
  await Promise.all([falls(scene, fall, circle, false), stage.fallBack(back.tiles, back.ms)]);
  await stage.say({ id: fall.back ?? says.back });
  stage.notYet();
}

export const roadFirst: Act = (stage) => under(stage, FALLS.first);
export const roadSecond: Act = (stage) => under(stage, FALLS.second);
export const roadThird: Act = (stage) => under(stage, FALLS.third);
export const sandOpens: Act = (stage) => under(stage, FALLS.seabed);
export const roofFirst: Act = (stage) => under(stage, FALLS.dormitory);
export const roofLast: Act = (stage) => under(stage, FALLS.greatHall);

/** The snow comes down across the way, and lies there. */
function slides(stage: ActStage): Promise<void> {
  const { scene } = stage;
  const { x, y, width, height, clumps, ms } = ECHO.slide;
  const { tones } = GUARD_WALK;
  const drawn = scene.add.graphics().setDepth(0.5);
  stage.light(drawn);
  return new Promise((resolve) => {
    scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: ms,
      ease: 'Quad.easeIn',
      onUpdate: (counter) => {
        const t = counter.getValue() ?? 1;
        // In the air, over everything; once down, under whoever walks on it.
        drawn.clear().setDepth(t < 1 ? Number.MAX_SAFE_INTEGER : 0.5);
        for (let i = 0; i < clumps; i++) {
          const [a, b, c] = [hash(i, 1, 392), i / clumps, hash(i, 3, 392)];
          // Heaped in the middle, ragged at the ends.
          const cx = (x + width / 2 + (a - 0.5) * width * (0.6 + c * 0.4)) * TILE;
          const cy = (y + b * height) * TILE - (1 - Math.min(1, t * (1 + c * 0.4))) * 420;
          const at = { x: Math.round(cx), y: Math.round(cy) };
          const shade = tones.snow[i % 3 === 0 ? 0 : 1];
          lump(
            drawn,
            at,
            14 + Math.round(c * 18),
            9 + Math.round(c * 8),
            [shade, tones.snow[2], ECHO.slide.edge],
            1,
          );
        }
      },
      onComplete: () => resolve(),
    });
  });
}

/** Soothed, the lost one of the first year calls out in time; sealed, nobody does, and Ren stops the file. */
export const yearOneEcho: Act = async (stage) => {
  const { scene, progress } = stage;
  const { says, tremor } = ECHO;
  const soothed = progress.endingOf('year1') === 'soothed';
  await stage.say({ id: soothed ? says.cry : says.stop });
  tremble(scene, tremor);
  await slides(stage);
  await stage.wait(900);
  await stage.say({ id: soothed ? says.warned : says.under });
};
