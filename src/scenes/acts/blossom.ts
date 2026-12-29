/** The feast of the flowers (docs/year-5.md, step 4). */
import { BLOSSOM } from '../../../data/blossom';
import { ART_PALETTE } from '../../../data/palette';
import { hexNumber } from '../../core/art/pixels';
import { SHEET_COLUMN } from '../sheets';
import type { Act } from './stage';

const PETAL = hexNumber(ART_PALETTE.blossom[4]);

export const petalFalls: Act = async (stage) => {
  const { scene } = stage;
  const { beatMs, rice, toast, laughs, answers, silenceMs, says } = {
    ...BLOSSOM,
    says: { wind: BLOSSOM.wind, falls: BLOSSOM.falls, up: BLOSSOM.up },
  };
  stage.turn('up');
  for (const id of rice) await stage.say({ id });
  await stage.wait(beatMs);
  for (const id of toast) await stage.say({ id });
  const ren = stage.standing('rival');
  if (ren !== null)
    scene.tweens.add({ targets: ren.sprite, y: '-=2', duration: 110, yoyo: true, repeat: 5 });
  await stage.wait(beatMs);
  const said = await stage.say({ id: laughs });
  await stage.say({ id: answers[said ?? 0] ?? answers[0] });
  await stage.wait(beatMs);
  await stage.say({ id: says.wind });
  await stage.wait(silenceMs);
  if (ren !== null) {
    const { bowl, from, swing, fallMs, petal } = BLOSSOM;
    const to = { x: ren.sprite.x + bowl.x, y: ren.sprite.y + bowl.y };
    const one = scene.add
      .rectangle(to.x + from.x, to.y + from.y, petal.width, petal.height, PETAL)
      .setDepth(Number.MAX_SAFE_INTEGER);
    await new Promise<void>((resolve) => {
      scene.tweens.addCounter({
        from: 0,
        to: 1,
        duration: fallMs,
        onUpdate: (tween) => {
          const at = tween.getValue() ?? 1;
          const sway = Math.sin(at * Math.PI * 5) * swing * (1 - at);
          one.setPosition(
            Math.round(to.x + from.x * (1 - at) + sway),
            Math.round(to.y + from.y * (1 - at)),
          );
        },
        onComplete: () => resolve(),
      });
    });
    await stage.wait(silenceMs);
  }
  const shiki = stage.standing('renShiki');
  if (shiki !== null) {
    shiki.sprite.setFrame(SHEET_COLUMN.right);
    scene.tweens.add({
      targets: shiki.sprite,
      y: `-=${BLOSSOM.start}`,
      duration: 120,
      yoyo: true,
      ease: 'Quad.easeOut',
    });
  }
  await stage.say({ id: says.falls });
  ren?.sprite.setFrame(SHEET_COLUMN.right);
  await stage.say({ id: says.up });
};
