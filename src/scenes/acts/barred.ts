/** The player bars the torii to Ren (docs/year-5.md, step 9). */
import Phaser from 'phaser';
import { BARRED } from '../../../data/barred';
import { SPECIES } from '../../../data/combat/creatures';
import { TYPE_CHART } from '../../../data/combat/types';
import { DUELS, leaningOf } from '../../../data/duels';
import { HOUSE_TYPES, shikiOf } from '../../../data/houses';
import { HAND_LANTERN, LANTERN_HEIGHT } from '../../../data/story';
import { rivalHouse } from '../../core/ceremony/ceremony';
import { TILE } from '../../core/scale';
import { SHEET_COLUMN } from '../sheets';
import { drawHandLantern } from '../storyArt';
import { layPaper } from './silent';
import type { Act } from './stage';

/** Down on the ground: the feet no longer show. */
export function settle(
  sprite: Phaser.GameObjects.Sprite,
  { crop, down }: { crop: number; down: number },
) {
  sprite.setCrop(0, 0, sprite.width, sprite.height - crop).setY(sprite.y + down);
}

export const barsTheWay: Act = async (stage) => {
  const { scene, progress } = stage;
  const { duel, waitMs, from, stops, speed } = BARRED;
  const { house } = progress;
  if (house === null) return;
  const leaning = leaningOf(progress.morale.value);
  const [player] = stage.everyone();
  if (player === undefined) return;
  const x = Math.floor(player.x / TILE);
  const y = Math.floor(player.y / TILE);
  stage.turn('down', 'down');
  stage.turnShiki('down');
  const { main } = scene.cameras;
  const { watch, zoom, panMs } = BARRED;
  const wide = main.zoom;
  main.stopFollow();
  main.pan(player.x, player.y + watch * TILE, panMs, 'Sine.easeInOut');
  main.zoomTo(wide * zoom, panMs, 'Sine.easeInOut');

  const ren = stage.addActor('ren', { x, y: y + from });
  const young = stage.addActor(shikiOf(rivalHouse(house, HOUSE_TYPES, TYPE_CHART)), {
    x: x + 1,
    y: y + from,
  });
  // The only light on the way is the one he carries.
  const { radius, color, intensity } = HAND_LANTERN;
  const lantern = scene.add.graphics();
  drawHandLantern(lantern);
  const light = scene.lights.addLight(0, 0, radius, color, intensity, radius * LANTERN_HEIGHT);
  const carried = (): void => {
    const { x: atX, y: atY, depth, alpha } = ren.sprite;
    lantern
      .setPosition(atX - BARRED.hand.x, atY + BARRED.hand.y)
      .setDepth(depth + 0.1)
      .setAlpha(alpha);
    light.setPosition(lantern.x, lantern.y).setIntensity(intensity * alpha);
  };
  scene.events.on(Phaser.Scenes.Events.POST_UPDATE, carried);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
    scene.events.off(Phaser.Scenes.Events.POST_UPDATE, carried),
  );
  carried();
  await Promise.all([
    stage.walk(ren, [{ x, y: y + stops }], speed),
    stage.walk(young, [{ x: x + 1, y: y + stops }], speed),
  ]);
  ren.sprite.setFrame(SHEET_COLUMN.up);
  young.sprite.setFrame(SHEET_COLUMN.up);
  await stage.say({ id: BARRED.comes });
  // This time it is the player who proposes it.
  const { challenge, accept, declined, won, lost } = DUELS[duel];
  if ((await stage.say({ id: challenge })) !== accept) {
    await stage.say({ id: declined });
    // Back into the dark, until the player stands there again.
    main.zoomTo(wide, panMs, 'Sine.easeInOut');
    await Promise.all([stage.gone(ren.sprite), stage.gone(young.sprite)]);
    scene.events.off(Phaser.Scenes.Events.POST_UPDATE, carried);
    lantern.destroy();
    scene.lights.removeLight(light);
    stage.watchPlayer();
    stage.notYet();
    return;
  }
  const beaten = await stage.duel(duel);

  // The fifth is still there, that nobody had seen.
  const fifth = stage.addActor(SPECIES[DUELS[duel].swayed[leaning].species].sheet, {
    x: x - 1,
    y: y + stops,
  });
  fifth.sprite.setFrame(SHEET_COLUMN.up).setX(fifth.sprite.x - BARRED.beside);
  if (leaning === 'light') {
    stage.breathes(fifth.sprite, false);
    layPaper(stage, fifth.sprite).setPosition(fifth.sprite.x, fifth.sprite.y - 2);
  }
  await stage.wait(waitMs);
  await stage.say({ id: beaten ? won : lost });
  await stage.say({ id: BARRED.sees[leaning] });
  await stage.say({ id: BARRED.fifth[leaning] });
  // He does not go down. He sits, and the two young ones lie against each other.
  settle(ren.sprite, BARRED.seated);
  await stage.wait(waitMs);
  for (const id of BARRED.sits) await stage.say({ id });
  const { shiki } = stage.shikiRests();
  // Round the player, wherever it stood.
  const row = Math.max(y, Math.floor(shiki.y / TILE));
  await stage.walk(
    { sprite: shiki, sheet: progress.shiki ?? shikiOf(house) },
    [
      { x, y: row },
      { x: x + 2, y: row },
      { x: x + 2, y: y + stops },
    ],
    2,
  );
  shiki.setFrame(SHEET_COLUMN.left);
  young.sprite.setFrame(SHEET_COLUMN.right);
  settle(shiki, BARRED.lying);
  shiki.setX(shiki.x - BARRED.beside);
  settle(young.sprite, BARRED.lying);
  await stage.say({ id: BARRED.last });
  const said = await stage.say({ id: BARRED.asks });
  await stage.wait(waitMs);
  await stage.say({ id: BARRED.replies[said ?? 0] ?? BARRED.replies[0] });
  await stage.wait(waitMs);
};
