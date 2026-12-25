import { MARCH } from '../../../data/march';
import { playSfx } from '../../audio/playSfx';
import { endingNow } from '../../story/storyNow';
import { snapToArt, TILE } from '../screen';
import { frameAt, SHEET_COLUMN } from '../sheets';
import type { Act, ActStage } from './stage';

/** The last of the file leave the garden again, one behind the other, and nobody stops them; or come `back`. */
async function file(stage: ActStage, back: boolean): Promise<void> {
  const { sheets, speed, everyMs } = MARCH.file;
  const [from, ...path] = back ? MARCH.file.back : MARCH.file.way;
  await Promise.all(
    sheets.map(async (sheet, i) => {
      await stage.wait(i * everyMs);
      const actor = stage.addActor(sheet, from);
      await stage.walk(actor, path, speed);
      actor.sprite.destroy();
    }),
  );
}

export const filePasses: Act = (stage) => file(stage, false);

/** Home again by themselves: nobody leads those who were soothed. */
export const fileReturns: Act = async (stage) => {
  if (endingNow(stage.progress) !== 'soothed') return;
  await file(stage, true);
  stage.garden.fill();
};

/** Him, between coming up and doing as he is told. */
const WOLF = 'wolf';

/** The wolf comes up behind the player, on the old path, and stops when they do. */
export const wolfComes: Act = async (stage) => {
  const { from, stops, speed, stepMs } = MARCH.wolf;
  const wolf = stage.addActor('okuro', from);
  stage.actors.set(WOLF, wolf);
  stage.turn('left', 'left');
  const steps = stage.scene.time.addEvent({
    delay: stepMs,
    loop: true,
    startAt: stepMs,
    callback: () => playSfx(stage.scene, 'stepEarth'),
  });
  await stage.walk(wolf, [stops], speed);
  steps.remove();
};

/** As in the tale: whoever sits down has him sit; whoever runs is outrun, and waited for. */
async function wolfDoes(stage: ActStage, what: 'sits' | 'leaps'): Promise<void> {
  const wolf = stage.actors.get(WOLF);
  if (wolf === undefined) return;
  stage.actors.delete(WOLF);
  const { sprite } = wolf;
  if (what === 'sits') {
    await stage.wait(500);
    sprite.setTexture('okuroSit', SHEET_COLUMN.right);
    await stage.wait(1400);
    await stage.say({ id: MARCH.wolf.says.sits });
    sprite.setTexture('okuro', SHEET_COLUMN.right);
    // One looks away, and he is no longer there.
    await stage.gone(sprite);
    return;
  }
  const { to, height, ms } = MARCH.wolf.leap;
  const [x0, y0] = [sprite.x, sprite.y];
  const [x1, y1] = [to.x * TILE + TILE / 2, to.y * TILE + TILE / 2];
  playSfx(stage.scene, 'stepEarth');
  // In the air he holds his stride, and his breath.
  stage.breathes(sprite, false);
  sprite.setFrame(frameAt(SHEET_COLUMN.right, 1));
  await new Promise<void>((resolve) => {
    stage.scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: ms,
      onUpdate: (counter) => {
        const t = counter.getValue() ?? 0;
        const ground = y0 + (y1 - y0) * t;
        const up = Math.sin(Math.PI * t) * height;
        sprite.setPosition(snapToArt(x0 + (x1 - x0) * t), snapToArt(ground - up)).setDepth(y0);
      },
      onComplete: () => resolve(),
    });
  });
  playSfx(stage.scene, 'stepEarth');
  sprite.setDepth(sprite.y).setFrame(SHEET_COLUMN.down);
  stage.breathes(sprite, true);
  stage.turn('up', 'right');
  await stage.wait(700);
  await stage.say({ id: MARCH.wolf.says.leaps });
  await stage.walk(wolf, MARCH.wolf.off, MARCH.wolf.offSpeed);
  await stage.gone(sprite);
}

export const wolfSits: Act = (stage) => wolfDoes(stage, 'sits');
export const wolfLeaps: Act = (stage) => wolfDoes(stage, 'leaps');

/** He is back, let go or freed by the ground that shook: he waits for the player, or he bristles. */
export const wolfAgain: Act = async (stage) => {
  const { den, ms, says } = MARCH.again;
  const camera = stage.scene.cameras.main;
  stage.turn('right');
  camera.stopFollow();
  camera.pan((den.x + 0.5) * TILE, (den.y + 0.5) * TILE, ms, 'Sine.easeInOut');
  await stage.wait(ms + 300);
  await stage.say({ id: says[stage.progress.endingOf('year2') ?? 'soothed'] });
  stage.watchPlayer();
};
