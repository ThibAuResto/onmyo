/** The guardian who did not wake up, and why the player's shiki lay down before the door (docs/year-6.md, step 6). */
import { TYPE_CHART } from '../../../data/combat/types';
import { HOUSE_TYPES } from '../../../data/houses';
import { UNSEEN } from '../../../data/morning';
import { rivalHouse, thirdHouse } from '../../core/ceremony/ceremony';
import { TILE } from '../../core/scale';
import { SHEET_COLUMN } from '../sheets';
import type { Act } from './stage';

export const takesTheirPart: Act = async (stage) => {
  const { scene, progress } = stage;
  const { house } = progress;
  const ren = stage.standing('rival');
  const young = stage.standing('renShiki');
  if (house === null || ren === null || young === null) return;
  const { left, panMs, under, zoom, silenceMs, closer, lies, speed } = UNSEEN;
  const { still, found } = left[thirdHouse(house, HOUSE_TYPES, TYPE_CHART)];
  const { main } = scene.cameras;
  const [his] = stage.art(still);

  stage.turn('up');
  main.stopFollow();
  if (his !== undefined)
    main.pan(his.x, his.getBottomCenter().y + (under - 1) * TILE, panMs, 'Sine.easeInOut');
  main.zoomTo(main.zoom * zoom, panMs, 'Sine.easeInOut');
  await stage.wait(panMs + silenceMs);
  await stage.say({ id: found });
  await stage.say({ id: UNSEEN.nameless });

  // Nobody calls it: it goes by itself, round the player.
  const { shiki } = stage.shikiRests();
  const beside = young.tile.x + (young.tile.x > ren.tile.x ? 1 : -1);
  main.pan(young.sprite.x, young.sprite.y + under * TILE, panMs, 'Sine.easeInOut');
  const row = Math.max(young.tile.y + 1, Math.floor(shiki.y / TILE));
  await stage.walk(
    { sprite: shiki, sheet: lies[house] },
    [
      { x: Math.floor(shiki.x / TILE), y: row },
      { x: beside, y: row },
      { x: beside, y: young.tile.y },
    ],
    speed,
  );
  for (const [sprite, sheet] of [
    [shiki, lies[house]],
    [young.sprite, lies[rivalHouse(house, HOUSE_TYPES, TYPE_CHART)]],
  ] as const)
    sprite.setTexture(sheet, SHEET_COLUMN.down);
  shiki.setX(shiki.x + (beside > young.tile.x ? -closer : closer));
  await stage.wait(silenceMs);
  await stage.say({ id: UNSEEN.tells });
  ren.sprite.setFrame(young.tile.x > ren.tile.x ? SHEET_COLUMN.right : SHEET_COLUMN.left);
  await stage.wait(silenceMs);
  const said = await stage.say({ id: UNSEEN.ren });
  await stage.wait(silenceMs);
  await stage.say({ id: UNSEEN.replies[said ?? 0] ?? UNSEEN.replies[0] });
  // What is said last is the scene's (data/year6.ts).
  await stage.wait(silenceMs);
};
