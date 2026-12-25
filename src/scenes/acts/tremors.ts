import type Phaser from 'phaser';
import { FIELD_SPLITS, FIRST_TREMOR, type Tremor } from '../../../data/tremors';
import { playSfx } from '../../audio/playSfx';
import { TILE } from '../screen';
import { hash } from '../../core/art/noise';
import { toneOf } from './mirage';
import type { Act } from './stage';

/** The system's own setting: less motion asked, the picture does not shake. */
const wantsStill = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The ground shakes: heard always, seen unless the player asked for less motion. */
export function tremble(scene: Phaser.Scene, { shake: strength, ms }: Tremor): void {
  playSfx(scene, 'rumble');
  shake(scene, { shake: strength, ms });
}

/** Seen alone, unless the player asked for less motion. */
export function shake(scene: Phaser.Scene, { shake: strength, ms }: Tremor): void {
  if (!wantsStill()) scene.cameras.main.shake(ms, strength);
}

interface RingLook {
  readonly tone: string;
  readonly alpha: number;
  /** Half its width when it is gone, in px; `flat` of that, its height: it lies on the ground. */
  readonly reach: number;
  readonly flat: number;
  readonly ms: number;
}

/** A ring that widens on the water, or on the snow, in whole pixels, and fades. */
export function ring(
  scene: Phaser.Scene,
  x: number,
  y: number,
  { tone, alpha, reach, flat, ms }: RingLook = FIRST_TREMOR.ring,
): Promise<void> {
  // On the water, under whoever stands on the pier.
  const drawn = scene.add.graphics().setPosition(x, y).setDepth(0.5);
  return new Promise((resolve) => {
    scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: ms,
      ease: 'Sine.easeOut',
      onUpdate: (counter) => {
        const share = counter.getValue() ?? 1;
        const half = 4 + (reach - 4) * share;
        drawn.clear().fillStyle(toneOf(tone), alpha * (1 - share));
        for (let row = -Math.floor(half * flat); row <= half * flat; row++) {
          const wide = (at: number): number =>
            Math.round(half * Math.sqrt(Math.max(0, 1 - (at / (half * flat)) ** 2)));
          // The rim alone: from this row's edge to the next one's.
          const edge = wide(row);
          const run = Math.max(1, edge - wide(Math.abs(row) + 1));
          drawn.fillRect(-edge, row, run, 1).fillRect(edge - run, row, run, 1);
        }
      },
      onComplete: () => {
        drawn.destroy();
        resolve();
      },
    });
  });
}

/** Hardly a tremor: the water of the port draws rings, with no wind (docs/year-4.md, step 1). */
export const firstTremor: Act = async (stage) => {
  const { scene } = stage;
  const {
    tremor,
    stillMs,
    rings,
    ring: { each, everyMs, nextMs },
    says,
  } = FIRST_TREMOR;
  tremble(scene, tremor);
  const spread = rings.flatMap(({ x, y }, i) =>
    Array.from({ length: each }, async (_, n) => {
      await stage.wait(i * nextMs + n * everyMs);
      await ring(scene, Math.round(x * TILE), Math.round(y * TILE));
    }),
  );
  await stage.wait(stillMs);
  await Promise.all(spread);
  await stage.say({ id: says });
};

/** The ground open from north to south, down to `share` of the way, its edges torn. */
function drawCrack(crack: Phaser.GameObjects.Graphics, share: number): void {
  const { line, half, ragged, dark, lip, earth } = FIELD_SPLITS.crack;
  const [first, last] = [line[0], line[line.length - 1]];
  if (first === undefined || last === undefined) return;
  crack.clear();
  const bottom = (first.y + (last.y - first.y) * share) * TILE;
  for (let y = first.y * TILE; y < bottom; y += 2) {
    const next = line.findIndex((point) => point.y * TILE > y);
    const [a, b] = [line[next - 1], line[next]];
    if (a === undefined || b === undefined) continue;
    const middle = (a.x + ((b.x - a.x) * (y / TILE - a.y)) / (b.y - a.y)) * TILE;
    // It opens from the north: the further south, the narrower still.
    const open = half * Math.min(1, ((bottom - y) / TILE) * 0.28);
    const torn = (side: number): number =>
      Math.round(open + (hash(y >> 3, side, 390) - 0.5) * ragged * Math.min(1, open / 6));
    const [left, right] = [Math.round(middle) - torn(1), Math.round(middle) + torn(2)];
    if (right - left < 2) continue;
    crack.fillStyle(toneOf(lip)).fillRect(left - 3, y, right - left + 6, 2);
    crack.fillStyle(toneOf(earth)).fillRect(left, y, right - left, 2);
    if (right - left > 9) crack.fillStyle(toneOf(dark)).fillRect(left + 5, y, right - left - 7, 2);
  }
}

/** The creatures run by without a look, the field opens in two, and the headmaster shuts it. */
export const fieldSplits: Act = async (stage) => {
  const { scene } = stage;
  const { runs, out, speed, tremor, crack, comes, says } = FIELD_SPLITS;
  const fleeing = [
    ...stage.takeWilds(),
    ...runs.map(({ sheet, x, y }) => stage.addActor(sheet, { x, y })),
  ];
  const gone = fleeing.map(async (actor, i) => {
    await stage.wait(runs[i - (fleeing.length - runs.length)]?.late ?? i * 120);
    await stage.walk(actor, [{ x: out, y: Math.floor(actor.sprite.y / TILE) }], speed);
    actor.sprite.setVisible(false);
  });
  await stage.wait(1500);
  await stage.say({ id: says.run });
  await Promise.all(gone);
  tremble(scene, tremor);
  const drawn = scene.add.graphics().setDepth(0.4);
  stage.light(drawn);
  await new Promise<void>((resolve) => {
    scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: crack.openMs,
      ease: 'Sine.easeIn',
      onUpdate: (counter) => drawCrack(drawn, counter.getValue() ?? 1),
      onComplete: () => resolve(),
    });
  });
  await stage.wait(700);
  await stage.say({ id: says.split });
  const director = stage.addActor('director', comes.from);
  await stage.walk(director, [comes.to], comes.speed);
  stage.turn('right');
  await stage.say({ id: says.shut });
};
