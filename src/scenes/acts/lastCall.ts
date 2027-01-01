/** Machiyoi, behind the door (docs/year-7.md, step 11). */
import { LAST_CALL } from '../../../data/lastCall';
import { hushMusic } from '../../audio/music';
import { playSfx } from '../../audio/playSfx';
import { SHEET_COLUMN } from '../sheets';
import { TILE } from '../screen';
import { over } from './dreams';
import { tremble } from './tremors';
import type { Act } from './stage';

export const machiyoiPlays: Act = async (stage) => {
  const { scene, progress } = stage;
  const { npc, look, waitMs, silenceMs, leap, after, between } = LAST_CALL;
  const her = stage.standing(npc);
  const { house } = progress;
  if (her === null || house === null) return;
  const { sprite } = her;
  const { main } = scene.cameras;
  main.stopFollow();
  main.pan(sprite.x, sprite.y - look.up * TILE, look.ms, 'Sine.easeInOut');
  await stage.wait(look.ms);
  const { y } = sprite;
  await over(scene, {
    targets: sprite,
    y: y - leap.px,
    duration: leap.ms,
    yoyo: true,
    ease: 'Sine.easeOut',
    onUpdate: () => sprite.setY(Math.round(sprite.y)),
  });
  tremble(scene, leap.ground);
  await stage.wait(leap.ground.ms);
  await stage.say({ id: LAST_CALL.plays });
  if (!(await stage.asked())) {
    await stage.say({ id: LAST_CALL.again });
    stage.watchPlayer();
    stage.notYet();
    return;
  }
  hushMusic(scene, 0);
  sprite.setFrame(SHEET_COLUMN.left);
  main.centerOn(sprite.x, sprite.y + LAST_CALL.down * TILE);
  await stage.wait(silenceMs);
  for (const id of after) {
    await stage.say({ id });
    await stage.wait(waitMs);
  }
  // Round the player, then between the two.
  const { shiki, player } = stage.shikiRests();
  const sheet = progress.shiki;
  const at = { x: Math.floor(player.x / TILE), y: between.y };
  if (sheet !== null) {
    const beside = at.x + 1;
    await stage.walk(
      { sprite: shiki, sheet },
      [{ x: beside, y: Math.floor(shiki.y / TILE) }, { x: beside, y: at.y }, at],
      between.speed,
    );
  }
  stage.breathes(shiki, false);
  shiki.setVisible(false);
  const laid = stage.addActor(LAST_CALL.lies[house], at);
  laid.sprite.setFrame(SHEET_COLUMN.left);
  stage.breathes(laid.sprite, true);
  await stage.say({ id: LAST_CALL.opens });
  playSfx(scene, 'page');
  await stage.wait(waitMs);
  await stage.say({ id: LAST_CALL.name });
  await stage.wait(silenceMs);
  await stage.say({ id: LAST_CALL.here });
  await stage.wait(waitMs);
  hushMusic(scene, 1);
  stage.watchPlayer();
};
