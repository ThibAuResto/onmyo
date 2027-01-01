import { TWO_KNOTS } from '../../../data/twoKnots';
import { TILE } from '../screen';
import { toneOf } from './mirage';
import { tieRope } from './rings';
import type { Act, ActStage } from './stage';

/** The circle, drawn in the sand all the way round: the tide will have it. */
function drawCircle({ scene }: ActStage): Promise<void> {
  const { x, y, rx, ry, ms, dashes, tones } = TWO_KNOTS.circle;
  const drawn = scene.add.graphics().setDepth(1);
  return new Promise((resolve) => {
    scene.tweens.addCounter({
      from: 0,
      to: dashes,
      duration: ms,
      onUpdate: (counter) => {
        const upTo = counter.getValue() ?? dashes;
        drawn.clear();
        // A furrow, and the sand it threw up beside it.
        tones.forEach((tone, i) => {
          drawn.fillStyle(toneOf(tone), i === 0 ? 0.55 : 0.5);
          for (let n = 0; n < upTo; n++) {
            const angle = (n / dashes) * Math.PI * 2 - Math.PI / 2;
            const [dx, dy] = [Math.cos(angle) * rx, Math.sin(angle) * ry];
            drawn.fillRect(Math.round(x * TILE + dx) - 3, Math.round(y * TILE + dy) + i * 3, 6, 3);
          }
        });
      },
      onComplete: () => resolve(),
    });
  });
}

/** Musubi: to untie, then to tie, and what each sees the other do best. */
export const twoKnots: Act = async (stage) => {
  const { progress } = stage;
  const { says, knot, best } = TWO_KNOTS;
  const at = { x: knot.x * TILE, y: knot.y * TILE };
  await drawCircle(stage);
  await stage.say({ id: says.draws });
  await stage.say({ id: says.word });
  await stage.say({ id: says.rice });
  await stage.say({ id: says.laugh });
  await stage.say({ id: says.unties });
  while (!(await stage.untie(at))) await stage.say({ id: says.again });
  await stage.say({ id: says.untied });
  await stage.say({ id: says.ties });
  await tieRope(stage, at);
  await stage.say({ id: says.tied });
  const { player, ren, method } = best[progress.morale.side];
  await stage.say({ id: player });
  const rival = stage.standing('rival')?.sprite;
  if (rival !== undefined) await stage.castAt({ method, landed: true, held: true }, rival, rival);
  await stage.say({ id: ren });
  await stage.say({ id: says.ends });
};
