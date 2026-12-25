import Phaser from 'phaser';
import { isPerson } from '../../../data/characters';
import { BARE_HILL, HEAVY_STEPS, MIRAGE, STONE_HAULED } from '../../../data/mirage';
import { playSfx } from '../../audio/playSfx';
import { parseHex } from '../../core/art/pixels';
import { PERSON_CYCLES } from '../../../data/gait';
import { endingNow } from '../../story/storyNow';
import { SCENERY } from '../../story/files';
import { snapToArt } from '../screen';
import { frameAt, SHEET_COLUMN } from '../sheets';
import type { Act, ActStage } from './stage';

const toneOf = (hex: string): number => Phaser.Display.Color.GetColor(...parseHex(hex));
const SHAPE = toneOf(MIRAGE.shape);

type Shape = Phaser.GameObjects.Image | Phaser.GameObjects.Sprite;

/** One tone, whatever it is a drawing of. */
function shape<T extends Shape>(object: T): T {
  object.setTint(SHAPE).setTintMode(Phaser.TintModes.FILL);
  return object;
}

/** The mist closes, a mirage shows on it, and both go once it is over. */
async function mirage(
  stage: ActStage,
  shows: (on: Phaser.GameObjects.Container) => Promise<void>,
): Promise<void> {
  const { scene } = stage;
  await stage.mist(MIRAGE.whole, MIRAGE.closeMs);
  const on = scene.add.container(0, 0).setDepth(Number.MAX_SAFE_INTEGER).setAlpha(0);
  scene.tweens.add({ targets: on, alpha: MIRAGE.alpha, duration: MIRAGE.fadeMs });
  await shows(on);
  scene.tweens.add({ targets: on, alpha: 0, duration: MIRAGE.fadeMs });
  await stage.wait(MIRAGE.fadeMs);
  on.destroy();
  await stage.mist(0, MIRAGE.closeMs);
}

export const mirageWoods: Act = (stage) =>
  mirage(stage, async (on) => {
    const { scene } = stage;
    const { haulers, stone, rope, above, from, to, speed, stepMs, says } = STONE_HAULED;
    const { centerX, centerY } = scene.cameras.main.worldView;
    const ropes = scene.add.graphics().lineStyle(1, SHAPE);
    const pulling = haulers.map(({ sheet, x, y }) => {
      ropes.lineBetween(rope.from, rope.y, x + 6, y);
      return { sheet, y, sprite: shape(scene.add.sprite(x, y, sheet, SHEET_COLUMN.left)) };
    });
    on.add([
      shape(scene.add.image(stone.x, stone.y, SCENERY, stone.frame).setOrigin(0.5, 1)),
      ropes,
      ...pulling.map(({ sprite }) => sprite),
    ]);
    on.setPosition(snapToArt(centerX + from), snapToArt(centerY - above));
    const { rows } = PERSON_CYCLES.walk;
    const walk = scene.tweens.addCounter({
      from,
      to,
      duration: ((from - to) / speed) * 1000,
      onUpdate: (counter) => {
        on.setX(snapToArt(centerX + (counter.getValue() ?? to)));
        const step = Math.floor(counter.elapsed / stepMs);
        pulling.forEach(({ sheet, sprite, y }, i) => {
          // The guardians have no walk of their own: they heave.
          if (isPerson(sheet))
            sprite.setFrame(frameAt(SHEET_COLUMN.left, rows[(step + i * 3) % rows.length] ?? 0));
          else sprite.setY(y - ((step + i) % 4 < 2 ? 1 : 0));
        });
      },
    });
    const over = new Promise<void>((resolve) => walk.once('complete', () => resolve()));
    await stage.wait(3800);
    await stage.say({ id: says });
    await over;
  });

/** The hill with no school on it: they look at it, then turn their backs, one after the other. */
export const mirageCoast: Act = (stage) =>
  mirage(stage, async (on) => {
    const { scene } = stage;
    const { hill, watchers, above, looksMs, nextMs, speed, walksPx, stepMs, says } = BARE_HILL;
    const { centerX, centerY } = scene.cameras.main.worldView;
    const ground = scene.add.graphics().fillStyle(toneOf(hill.tone));
    for (let x = -hill.half; x < hill.half; x++) {
      const rise = Math.round(hill.height * Math.exp(-((x / hill.round) ** 2)));
      // Its foot is lost in the mist, a little round too.
      const foot = Math.round(8 * (1 - (x / hill.half) ** 2));
      ground.fillRect(x, -rise, 1, rise + foot);
    }
    const people = watchers.map(({ sheet, x, y }) =>
      shape(scene.add.sprite(x, y, sheet, SHEET_COLUMN.up)),
    );
    on.add([ground, ...people]);
    on.setPosition(snapToArt(centerX), snapToArt(centerY - above));
    await stage.wait(looksMs);
    await stage.say({ id: says });
    const { rows } = PERSON_CYCLES.walk;
    await Promise.all(
      people.map(async (sprite, i) => {
        await stage.wait(i * nextMs);
        const from = sprite.y;
        await new Promise<void>((resolve) => {
          scene.tweens.add({
            targets: sprite,
            y: from + walksPx,
            alpha: 0,
            duration: (walksPx / speed) * 1000,
            ease: 'Linear',
            onUpdate: (tween) => {
              const step = Math.floor(tween.elapsed / stepMs);
              sprite.setFrame(frameAt(SHEET_COLUMN.down, rows[step % rows.length] ?? 0));
            },
            onComplete: () => resolve(),
          });
        });
      }),
    );
  });

/** Trusted, the wolf sees them home; pushed back, there is only silence. */
export const heavySteps: Act = async (stage) => {
  if (endingNow(stage.progress) !== 'soothed') {
    await stage.wait(1200);
    return;
  }
  for (let i = 0; i < HEAVY_STEPS.count; i++) {
    playSfx(stage.scene, 'stepEarth');
    await stage.wait(HEAVY_STEPS.everyMs);
  }
  await stage.say({ id: 'y3EchoSoothed' });
};
