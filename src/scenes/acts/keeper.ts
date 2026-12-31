/** The last guardian comes down, then the morning after him (docs/year-6.md, step 10). */
import { FAREWELL } from '../../../data/farewell';
import { KEEPER } from '../../../data/keeper';
import { playSfx } from '../../audio/playSfx';
import { hushMusic } from '../../audio/music';
import { TILE } from '../../core/scale';
import { LAST_STAGES, stageFrame } from '../../core/world/farewell';
import { SHEET_COLUMN } from '../sheets';
import type { Act, ActStage } from './stage';
import { shake, tremble } from './tremors';

export const overTheWall: Act = async (stage) => {
  const { scene, progress } = stage;
  const { house } = progress;
  if (house === null) return;
  const { waitMs, roused, ranks, comes, says } = KEEPER;
  const { main } = scene.cameras;
  const pan = async (x: number, y: number, ms: number): Promise<void> => {
    main.pan(x * TILE, y * TILE, ms, 'Sine.easeInOut');
    await stage.wait(ms);
  };

  main.stopFollow();
  stage.turn('down', 'down');
  const crowd = [...stage.crowd()];
  for (const one of crowd) one.setY(one.y + ranks.from * TILE);
  scene.tweens.add({ targets: crowd, y: `-=${ranks.from * TILE}`, duration: ranks.ms });
  await pan(ranks.look.x, ranks.look.y, ranks.panMs);
  await stage.wait(ranks.ms - ranks.panMs);
  await stage.say({ id: says.ranks });
  await stage.say({ id: says.door });

  await pan(comes.torii.x, comes.torii.y, ranks.panMs);
  const { sheet, says: become } = roused[house];
  const his = stage.addActor(sheet, comes.from);
  his.sprite.setFrame(SHEET_COLUMN.down).setAlpha(0);
  scene.tweens.add({ targets: his.sprite, alpha: 1, duration: waitMs });
  await stage.wait(waitMs);
  await stage.say({ id: says.rises });
  // As heavy as all three: one hears each step.
  const { everyMs, ...step } = comes.step;
  const steps = scene.time.addEvent({
    delay: everyMs,
    loop: true,
    callback: () => {
      playSfx(scene, 'taut', 0.4);
      shake(scene, step);
    },
  });
  main.startFollow(his.sprite, true, 0.1, 0.1, 0, -TILE);
  await stage.walk(his, comes.down, comes.speed);
  steps.paused = true;
  await stage.say({ id: become });
  steps.paused = false;
  scene.tweens.add({ targets: crowd, y: `+=${ranks.back}`, duration: ranks.backMs });
  await stage.walk(his, comes.across, comes.speed);
  steps.remove();
  his.sprite.setFrame(SHEET_COLUMN.down);
  await stage.wait(waitMs / 2);
  await stage.say({ id: says.past });
  await stage.say({ id: says.stands });
  stage.watchPlayer();
  await stage.say({ id: says.ren });
};

/** His young goes and stands by him. */
async function goesToHim(stage: ActStage, to: { x: number; y: number }) {
  const { shiki } = stage.shikiRests();
  const at = { x: Math.floor(shiki.x / TILE), y: Math.floor(shiki.y / TILE) };
  const { progress } = stage;
  const { house, shiki: sheet } = progress;
  if (house === null || sheet === null) return shiki;
  await stage.walk({ sprite: shiki, sheet }, [{ x: to.x, y: at.y }, to], KEEPER.young.speed);
  return shiki;
}

export const lastMorning: Act = async (stage) => {
  const { scene, progress } = stage;
  const his = stage.standing('keptGuardian');
  const { house } = progress;
  if (his === null || house === null) return;
  const { waitMs, young, untied, tied } = KEEPER;
  const { main } = scene.cameras;
  const { sprite } = his;
  main.stopFollow();
  main.pan(sprite.x + TILE, sprite.y + TILE, waitMs, 'Sine.easeInOut');
  await stage.wait(waitMs);

  if (progress.endingOf('year6') === 'repelled') {
    for (const id of tied.says) await stage.say({ id });
    const shiki = await goesToHim(stage, tied.beside);
    shiki.setFrame(SHEET_COLUMN.left);
    const { px, ms, times } = tied.nudge;
    scene.tweens.add({ targets: shiki, x: `-=${px}`, duration: ms, yoyo: true, repeat: times - 1 });
    await stage.wait(2 * ms * times + waitMs);
    await stage.say({ id: tied.pushes });
    await stage.wait(waitMs);
    await stage.say({ id: tied.ranks });
    await stage.say({ id: tied.last });
    stage.watchPlayer();
    return;
  }

  const [lies, ...rest] = untied.says;
  await stage.say({ id: lies });
  const shiki = await goesToHim(stage, untied.beside);
  shiki.setTexture(young.lies[house], SHEET_COLUMN.down).setX(shiki.x - young.closer);
  await stage.wait(waitMs);
  for (const id of rest) await stage.say({ id });
  const way = FAREWELL.ways[house];
  for (let i = 1; i <= LAST_STAGES; i++) {
    sprite.setFrame(stageFrame(i));
    if (way.sound !== null) playSfx(scene, way.sound, 0.6);
    await stage.wait(way.everyMs);
  }
  hushMusic(scene, 0);
  await stage.wait(waitMs);
  await stage.say({ id: untied.went });
  await stage.wait(waitMs);
  tremble(scene, untied.crack);
  await stage.wait(untied.crack.ms);
  await stage.say({ id: untied.falls });
  await stage.say({ id: untied.last });
  stage.watchPlayer();
};
