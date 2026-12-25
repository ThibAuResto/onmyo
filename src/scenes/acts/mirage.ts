import Phaser from 'phaser';
import { isPerson } from '../../../data/characters';
import {
  BARE_HILL,
  FIRST_STONE,
  HEAVY_STEPS,
  HILL_STARTS,
  MIRAGE,
  STONE_HAULED,
} from '../../../data/mirage';
import { playSfx } from '../../audio/playSfx';
import { parseHex } from '../../core/art/pixels';
import { PERSON_CYCLES } from '../../../data/gait';
import { endingNow } from '../../story/storyNow';
import { SCENERY } from '../../story/files';
import { snapToArt } from '../screen';
import { frameAt, SHEET_COLUMN } from '../sheets';
import type { Act, ActStage } from './stage';

export const toneOf = (hex: string): number => Phaser.Display.Color.GetColor(...parseHex(hex));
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

interface HillShape {
  readonly tone: string;
  readonly height: number;
  readonly half: number;
  readonly round: number;
}

/** How high the hill rises above its foot, `x` px away from its middle. */
const riseOf = ({ height, round }: HillShape, x: number): number =>
  Math.round(height * Math.exp(-((x / round) ** 2)));

/** The hill of the academy, its foot lost in the mist, a little round too. */
function drawHill(scene: Phaser.Scene, hill: HillShape): Phaser.GameObjects.Graphics {
  const ground = scene.add.graphics().fillStyle(toneOf(hill.tone));
  for (let x = -hill.half; x < hill.half; x++) {
    const rise = riseOf(hill, x);
    const foot = Math.round(8 * (1 - (x / hill.half) ** 2));
    ground.fillRect(x, -rise, 1, rise + foot);
  }
  return ground;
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
    const ground = drawHill(scene, hill);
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

/** The great mirage (docs/year-3.md, step 7): what the first stone was for. */
export const mirageStrand: Act = (stage) =>
  mirage(stage, async (on) => {
    const { scene } = stage;
    const {
      hill,
      door,
      stone,
      pushing,
      apart,
      stepMs,
      school,
      riseMs,
      nextMs,
      under,
      looksMs,
      says,
    } = FIRST_STONE;
    const { centerX, centerY } = scene.cameras.main.worldView;
    const standing = scene.add.graphics().fillStyle(SHAPE);
    for (const { x, y, width, height } of door) standing.fillRect(x, y, width, height);
    const rock = scene.add.graphics().fillStyle(SHAPE);
    for (let row = 0; row < stone.height; row++) {
      // A shoulder on one side: a stone, not a ball.
      const wide = Math.round(stone.half * Math.sqrt(1 - (1 - (row + 1) / stone.height) ** 2.4));
      rock.fillRect(-wide, row - stone.height, wide * 2 - (row < 14 ? 6 : 0), 1);
    }
    const people = pushing.map(({ sheet, x, y }) => ({
      sheet,
      x,
      y,
      sprite: shape(scene.add.sprite(x, y, sheet, SHEET_COLUMN.left).setOrigin(0.5, 0.92)),
    }));
    const pushed = scene.add
      .container(0, 0, [rock, ...people.map(({ sprite }) => sprite)])
      .setAlpha(0);
    /** Below the top of the hill, where the slope is at `x`. */
    const slope = (x: number): number => hill.height - riseOf(hill, x);
    const { rows } = PERSON_CYCLES.walk;
    const pushTo = (at: number, step: number): void => {
      pushed.setX(at);
      rock.setY(slope(at));
      people.forEach(({ sheet, sprite, x, y }, i) => {
        const walks = isPerson(sheet);
        sprite.setY(y + slope(at + x) - (!walks && (step + i) % 4 < 2 ? 1 : 0));
        if (walks)
          sprite.setFrame(frameAt(SHEET_COLUMN.left, rows[(step + i * 3) % rows.length] ?? 0));
      });
    };
    pushTo(stone.from, 0);
    const sixth = shape(
      scene.add
        .sprite(apart.x, apart.y + slope(apart.x), apart.sheet, SHEET_COLUMN.right)
        .setOrigin(0.5, 0.92),
    ).setAlpha(0);
    const built = school.map(({ frame, x, y }) => {
      const image = shape(scene.add.image(x, y, SCENERY, frame).setOrigin(0.5, 1)).setAlpha(0);
      return { image, y };
    });
    // The hill's top is where the door stands.
    const land = drawHill(scene, hill).setY(hill.height);
    on.add([land, ...built.map(({ image }) => image), standing, pushed, sixth]);
    on.setPosition(snapToArt(centerX), snapToArt(centerY + under));
    const tween = (config: Phaser.Types.Tweens.TweenBuilderConfig): Promise<void> =>
      new Promise((resolve) => {
        scene.tweens.add({ ...config, onComplete: () => resolve() });
      });
    await stage.wait(looksMs);
    await stage.say({ id: says.door });
    await tween({ targets: [pushed, sixth], alpha: 1, duration: MIRAGE.fadeMs });
    const pushes = scene.tweens.addCounter({
      from: stone.from,
      to: 0,
      duration: (stone.from / stone.speed) * 1000,
      onUpdate: (counter) =>
        pushTo(snapToArt(counter.getValue() ?? 0), Math.floor(counter.elapsed / stepMs)),
    });
    const shut = new Promise<void>((resolve) => pushes.once('complete', () => resolve()));
    await stage.wait(3000);
    await stage.say({ id: says.six });
    await shut;
    playSfx(scene, 'stepEarth');
    await stage.wait(900);
    await tween({
      targets: [sixth, ...people.map(({ sprite }) => sprite)],
      alpha: 0,
      duration: MIRAGE.fadeMs,
    });
    // Beam by beam, from the ground up.
    await Promise.all(
      built.map(async ({ image, y }, i) => {
        await stage.wait(i * nextMs);
        await tween({
          targets: image,
          alpha: 1,
          y: { from: y + 26, to: y },
          duration: riseMs,
          ease: 'Sine.easeOut',
          onUpdate: () => image.setY(snapToArt(image.y)),
        });
      }),
    );
    await stage.say({ id: says.school });
    await stage.wait(looksMs / 2);
  });

/** Something knocks, far down: the hill starts, and what it breathes comes out. */
export const hillStarts: Act = async (stage) => {
  const { shake, ms, puff, puffMs, clearMs } = HILL_STARTS;
  await stage.wait(700);
  playSfx(stage.scene, 'stepEarth');
  stage.scene.cameras.main.shake(ms, shake);
  await stage.mist(puff, puffMs);
  await stage.mist(0, clearMs);
};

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
