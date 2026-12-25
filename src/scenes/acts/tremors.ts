import type Phaser from 'phaser';
import { FIRST_TREMOR, type Tremor } from '../../../data/tremors';
import { playSfx } from '../../audio/playSfx';
import { TILE } from '../screen';
import { toneOf } from './mirage';
import type { Act } from './stage';

/** The system's own setting: less motion asked, the picture does not shake. */
const wantsStill = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The ground shakes: heard always, seen unless the player asked for less motion. */
export function tremble(scene: Phaser.Scene, { shake, ms }: Tremor): void {
  playSfx(scene, 'rumble');
  if (!wantsStill()) scene.cameras.main.shake(ms, shake);
}

/** A ring that widens on the water, in whole pixels, and fades. */
function ring(scene: Phaser.Scene, x: number, y: number): Promise<void> {
  const { tone, alpha, reach, flat, ms } = FIRST_TREMOR.ring;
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
