/** The third night, at the open gate (docs/year-6.md, step 8). */
import { OFFER } from '../../../data/offer';
import { playSfx } from '../../audio/playSfx';
import { TILE } from '../../core/scale';
import { dawn } from '../../core/vigil/vigil';
import { SHEET_COLUMN } from '../sheets';
import { carriesRake } from './silent';
import type { Act } from './stage';

export const hoshiOffers: Act = async (stage) => {
  const { scene, progress } = stage;
  const { waitMs, look, sora: S, hoshi: H, back } = OFFER;
  const { main } = scene.cameras;
  stage.turn('down');
  main.stopFollow();
  main.pan(look.x * TILE, look.y * TILE, look.ms, 'Sine.easeInOut');
  await stage.wait(look.ms);
  const sora = stage.addActor('soraOfuda', S.from);
  await stage.walk(sora, S.way, S.speed);
  sora.sprite.setFrame(SHEET_COLUMN.up);
  await stage.say({ id: S.comes });
  await stage.wait(waitMs / 2);
  for (const id of S.says) await stage.say({ id });
  const called = await stage.say({ id: S.calls });
  await stage.wait(waitMs / 2);
  await stage.say({ id: S.answers[called ?? 0] ?? S.answers[0] });
  // Opened or let go, it is the same: it was tied by the one who wears it.
  await stage.untie({ x: sora.sprite.x + S.knot.x, y: sora.sprite.y + S.knot.y });
  playSfx(scene, 'taut');
  await stage.wait(waitMs / 2);
  await stage.say({ id: S.holds });

  const sensei = stage.addActor('sensei', H.from);
  carriesRake(stage, sensei.sprite);
  await stage.walk(sensei, H.way, H.speed);
  sensei.sprite.setFrame(SHEET_COLUMN.up);
  for (const id of H.comes) await stage.say({ id });
  await stage.wait(waitMs / 2);
  await stage.say({ id: H.sits });
  const said = await stage.say({ id: H.offers });
  await stage.wait(waitMs);
  await stage.say({ id: H.replies[said ?? 0] ?? H.replies[0] });
  await stage.say({ id: H.last });
  playSfx(scene, 'heads');
  scene.tweens.add({ targets: [...stage.crowd()], y: `+=${back.px}`, duration: back.ms });
  await Promise.all([
    stage.walk(sensei, [...H.way].reverse(), H.speed),
    stage.walk(sora, [...S.way].reverse(), H.speed),
  ]);
  await Promise.all([stage.gone(sensei.sprite), stage.gone(sora.sprite)]);
  await stage.say({ id: back.says });
  progress.vigil = dawn(progress.vigil);
  stage.watchPlayer();
};
