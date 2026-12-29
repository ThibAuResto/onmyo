/** The night of the parade (docs/year-5.md, step 10). */
import { ART_PALETTE as P } from '../../../data/palette';
import { PARADE } from '../../../data/parade';
import { playSfx } from '../../audio/playSfx';
import { hash } from '../../core/art/noise';
import { hexNumber } from '../../core/art/pixels';
import { TILE } from '../../core/scale';
import type { Act, ActStage } from './stage';
import { shake } from './tremors';

/** Pairs of eyes past the gate, a few, then everywhere. */
async function eyesCome({ scene, wait }: ActStage): Promise<void> {
  const { count, area, ms } = PARADE.eyes;
  // Seen by themselves: the night does not dim them.
  const eyes = scene.add.graphics().setDepth(Number.MAX_SAFE_INTEGER);
  const { x, y, width, height } = area;
  for (let i = 0; i < count; i++) {
    const [across, down] = [hash(i, 1, 471), hash(i, 2, 471)];
    const at = {
      x: Math.round((x + across * width) * TILE),
      y: Math.round((y + down * height) * TILE),
    };
    const apart = 5 + Math.floor(hash(i, 3, 471) * 4);
    eyes.fillStyle(hexNumber(i % 4 === 0 ? P.gold[0] : P.snow[2]), 0.55 + hash(i, 4, 471) * 0.45);
    eyes.fillRect(at.x, at.y, 2, 2).fillRect(at.x + apart, at.y, 2, 2);
    // More and more of them at a time.
    if (i < 12 || i % 12 === 0) await wait(ms / 22);
  }
}

export const gateGives: Act = async (stage) => {
  const { scene, progress } = stage;
  const { waitMs, watch, mio, lanterns, eyes, echo, pushes } = PARADE;
  const [player] = stage.everyone();
  if (player === undefined) return;
  const { main } = scene.cameras;
  stage.turn('down', 'down');
  main.stopFollow();
  main.pan(player.x, player.y + watch.y * TILE, watch.ms, 'Sine.easeInOut');
  main.zoomTo(main.zoom * watch.zoom, watch.ms, 'Sine.easeInOut');
  await stage.wait(watch.ms);
  for (const id of mio) await stage.say({ id });
  for (const level of lanterns.levels) {
    stage.dimLanterns(level);
    await stage.wait(lanterns.everyMs);
  }
  await stage.say({ id: lanterns.says });
  await eyesCome(stage);
  await stage.say({ id: eyes.says });
  await stage.wait(waitMs);
  const four = progress.endingOf('year4');
  if (four !== null) {
    const { says, shake: strength, ms, sound } = echo[four];
    playSfx(scene, sound);
    if (strength > 0) shake(scene, { shake: strength, ms });
    await stage.wait(ms);
    await stage.say({ id: says });
  }
  const holder = stage.standing('mio');
  await stage.say({ id: PARADE.cries });
  if (holder !== null) {
    playSfx(scene, 'shield');
    await stage.castAt(
      { method: 'shield', landed: true, held: true },
      holder.sprite,
      holder.sprite,
    );
  }
  const gate = stage.art('barredGate');
  for (let i = 1; i <= pushes.times; i++) {
    for (const image of gate) {
      scene.tweens.add({
        targets: image,
        y: `-=${pushes.px * i}`,
        duration: 260,
        yoyo: i < pushes.times,
      });
    }
    shake(scene, pushes.shake);
    await stage.wait(pushes.everyMs);
    if (i === pushes.times - 1) await stage.say({ id: PARADE.holds });
  }
  await stage.say({ id: PARADE.gives });
};

export const paradeGoes: Act = async (stage) => {
  const ending = stage.progress.endingOf('year5');
  if (ending === null) return;
  stage.turn('down');
  await stage.wait(PARADE.goesMs);
  for (const id of PARADE.goes[ending]) {
    await stage.say({ id });
    await stage.wait(PARADE.goesMs);
  }
};
