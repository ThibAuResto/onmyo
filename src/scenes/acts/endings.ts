/** The rope in the player's hands (docs/year-7.md, step 12). */
import { FREED, STAYED } from '../../../data/endings';
import { MACHIYOI_POSES } from '../../core/art/machiyoi';
import { hushMusic } from '../../audio/music';
import { playSfx } from '../../audio/playSfx';
import { SHEET_COLUMN } from '../sheets';
import { TILE } from '../screen';
import { over } from './dreams';
import { tieRope } from './rings';
import { tremble } from './tremors';
import type { Act } from './stage';

/** Her sheet once the rope is off: the row under. */
const OFF = MACHIYOI_POSES.length;

/** To light: six loops, one question, and the only answer there is. */
export const machiyoiFreed: Act = async (stage) => {
  const { scene, progress } = stage;
  const { npc, waitMs, silenceMs, knot, voices, bow, leap } = FREED;
  const her = stage.standing(npc);
  const { house } = progress;
  if (her === null || house === null) return;
  const { sprite } = her;
  const { main } = scene.cameras;
  main.stopFollow();
  main.pan(sprite.x, sprite.y + FREED.down * TILE, waitMs, 'Sine.easeInOut');
  await stage.wait(waitMs);
  hushMusic(scene, 0.35);
  await stage.letGo({ x: sprite.x + knot.x, y: sprite.y + knot.y }, voices.length, async (loop) => {
    const voice = voices[loop];
    if (voice !== undefined) await stage.say({ id: voice });
  });
  hushMusic(scene, 0);
  playSfx(scene, 'light');
  sprite.setFrame(OFF + SHEET_COLUMN.left);
  await stage.wait(waitMs);
  sprite.setFrame(OFF + SHEET_COLUMN.up);
  main.pan(sprite.x, sprite.y + FREED.stands.down * TILE, FREED.stands.ms, 'Sine.easeInOut');
  await stage.wait(FREED.stands.ms);
  await stage.say({ id: FREED.falls });
  const how = progress.endingOf('year6');
  if (how === 'soothed') await stage.say({ id: FREED.where });
  if (how !== null) await stage.say({ id: FREED.him[how][house] });
  await stage.wait(waitMs);
  await stage.say({ id: FREED.asks });
  await stage.wait(silenceMs);
  // She does not forgive, and nobody asks her to.
  sprite.setFrame(OFF + SHEET_COLUMN.down);
  const whole = { onUpdate: () => sprite.setY(Math.round(sprite.y)) };
  await over(scene, {
    targets: sprite,
    y: sprite.y + bow.px,
    duration: bow.ms,
    hold: waitMs,
    yoyo: true,
    ease: 'Sine.easeInOut',
    ...whole,
  });
  await stage.say({ id: FREED.bows });
  stage.plays(FREED.plays);
  hushMusic(scene, 1);
  sprite.setFrame(OFF + SHEET_COLUMN.up);
  tremble(scene, leap.ground);
  main.pan(sprite.x, sprite.y - FREED.sky.up * TILE, FREED.sky.ms, 'Sine.easeInOut');
  const moon = stage.art('hillMoon');
  const rises = over(scene, {
    targets: moon,
    y: `-=${leap.px}`,
    duration: leap.moonMs,
    ease: 'Sine.easeIn',
    onUpdate: () => {
      for (const image of moon) image.setY(Math.round(image.y));
    },
  });
  await over(scene, {
    targets: sprite,
    y: sprite.y - leap.px,
    duration: leap.ms,
    ease: 'Sine.easeInOut',
    ...whole,
  });
  sprite.setVisible(false);
  await rises;
  await stage.say({ id: FREED.goes });
  const { shiki } = stage.shikiRests();
  main.pan(shiki.x, shiki.y + TILE, FREED.stands.ms, 'Sine.easeInOut');
  await stage.wait(FREED.stands.ms);
  shiki.setTexture(FREED.lies[house], SHEET_COLUMN.down);
  stage.breathes(shiki, true);
  await stage.wait(waitMs);
  await stage.say({ id: FREED.sleeps });
  await stage.wait(waitMs);
};

/** To dark: the player ties themselves to her, and she is the first to sleep. */
export const machiyoiStayed: Act = async (stage) => {
  const { scene, progress } = stage;
  const { npc, waitMs, silenceMs, wrist } = STAYED;
  const her = stage.standing(npc);
  const { house, shiki: sheet } = progress;
  if (her === null || house === null || sheet === null) return;
  const { sprite } = her;
  const { shiki, player } = stage.shikiRests();
  const { main } = scene.cameras;
  const between = { x: (sprite.x + player.x) / 2, y: sprite.y + STAYED.down * TILE };
  main.stopFollow();
  main.pan(between.x, between.y, waitMs, 'Sine.easeInOut');
  await stage.wait(waitMs);
  hushMusic(scene, 0.35);
  await tieRope(stage, { x: player.x + wrist.x, y: player.y + wrist.y });
  hushMusic(scene, 0);
  for (const id of STAYED.says) {
    await stage.say({ id });
    await stage.wait(waitMs);
  }
  sprite.setFrame(SHEET_COLUMN.right);
  stage.plays(STAYED.plays);
  hushMusic(scene, 1);
  await stage.wait(silenceMs);
  await stage.say({ id: STAYED.sleeps });
  const how = progress.endingOf('year6');
  if (how !== null) await stage.say({ id: STAYED.him[how][house] });
  const { steps, speed, free, back } = STAYED.shiki;
  await stage.say({ id: free });
  const at = { x: Math.floor(shiki.x / TILE), y: Math.floor(shiki.y / TILE) };
  const away = Array.from({ length: steps }, (_, i) => ({ x: at.x, y: at.y + i + 1 }));
  await stage.walk({ sprite: shiki, sheet }, away, speed);
  await stage.wait(waitMs);
  shiki.setFrame(SHEET_COLUMN.up);
  await stage.wait(silenceMs);
  await stage.walk({ sprite: shiki, sheet }, [at], speed);
  shiki.setTexture(STAYED.lies[house], SHEET_COLUMN.down);
  stage.breathes(shiki, true);
  await stage.say({ id: back });
  await stage.wait(waitMs);
};
