import { DEPARTURE } from '../../../data/departure';
import { ACCENTS, WASHI_COLORS } from '../../../data/ui/washi';
import { tilesApart, type TilePoint } from '../../core/movement/Walker';
import { toldNow } from '../../story/storyNow';
import { playSfx } from '../../audio/playSfx';
import { TILE } from '../screen';
import { SHEET_COLUMN } from '../sheets';
import type { Act, ActStage } from './stage';

/**
 * The harvest moon (docs/year-2.md): the creatures of the garden turn their
 * backs to it, the gate opens from the inside and they leave in file, west.
 * Sensei Hoshi stops the most. The player's own never leave.
 */
export const departure: Act = async (stage) => {
  const D = DEPARTURE;
  const camera = stage.scene.cameras.main;
  const pan = ({ x, y }: TilePoint, ms: number): void => {
    camera.pan((x + 0.5) * TILE, (y + 0.5) * TILE, ms, 'Sine.easeInOut');
  };
  camera.stopFollow();
  pan(D.looks.garden, 900);
  await stage.wait(1000);
  for (const { sprite } of stage.garden.residents()) sprite.setFrame(SHEET_COLUMN.left);
  await stage.wait(600);
  await stage.say({ id: D.says.turnBack });

  const students = stage.garden.takeStudents();
  for (const { sprite, method } of students) if (method === 'bind') dropOfuda(stage, sprite);
  await stage.wait(900);
  playSfx(stage.scene, 'door');
  stage.garden.openGates();
  await stage.say({ id: D.says.gateOpens });

  const { x, y } = D.way;
  const inside = { x, y: y + 3 };
  const file = students
    .map(({ sprite, sheet, tile }) => ({ actor: { sprite, sheet }, tile }))
    .sort((a, b) => tilesApart(a.tile, inside) - tilesApart(b.tile, inside));
  /** Out of the garden, then along the road to there. */
  const way = (from: TilePoint, to: number): TilePoint[] => [
    { x, y: from.y },
    { x, y },
    { x: to, y },
  ];
  const setOff = async (i: number): Promise<void> => stage.wait(i * D.everyMs);
  const past = file.slice(0, D.passing).map(async ({ actor, tile }, i) => {
    await setOff(i);
    await stage.walk(actor, way(tile, D.line - 1), D.speed);
    // Nobody waits for them any more.
    void stage.walk(actor, [{ x: D.out, y }], D.speed);
  });
  const held = file.slice(D.passing).map(async ({ actor, tile }, i) => {
    await setOff(D.passing + 1 + i);
    await stage.walk(actor, way(tile, D.line + 1 + (i + 1) * D.gap), D.speed);
  });
  pan(D.looks.road, 2600);
  // Mio's own, out of her sleeve or from behind her, is the last to get through.
  const mio = stage.standing('mio');
  const hers = stage.standing('mioHayute');
  if (mio !== null) {
    const from = hers?.tile ?? mio.tile;
    const actor = hers ?? stage.addActor('hayute', from);
    if (hers === null) mio.sprite.setTexture('mio', mio.sprite.frame.name);
    else dropOfuda(stage, hers.sprite);
    past.push(
      setOff(D.passing).then(async () => {
        await stage.walk(
          actor,
          [
            { x: from.x, y },
            { x: D.line - 1, y },
          ],
          D.speed,
        );
        void stage.walk(actor, [{ x: D.out, y }], D.speed);
      }),
    );
  }
  // Ren goes after them, and nobody sees him go.
  const ren = stage.standing('rival');
  await Promise.all(past);
  if (ren !== null) void stage.walk(ren, [{ x: D.out, y: y - 1 }], 4);

  const hoshi = stage.standing('sensei');
  if (hoshi !== null) {
    await stage.walk(hoshi, [{ x: D.line, y }], 5);
    hoshi.sprite.setFrame(SHEET_COLUMN.right);
    const first = file[D.passing]?.actor.sprite;
    if (first !== undefined) {
      playSfx(stage.scene, 'bound');
      await stage.castAt({ method: 'bind', landed: true, held: true }, hoshi.sprite, first);
    }
  }
  await Promise.all(held);
  await stage.say({ id: D.says.stops });
  await stage.say({ id: D.says.thanks });
  await stage.say({ id: toldNow(D.says.mio, stage.progress) });
};

/** The ofuda of a bound creature comes off by itself, and falls. */
function dropOfuda(stage: ActStage, { x, y, depth }: Phaser.GameObjects.Sprite): void {
  const paper = stage.scene.add.graphics({ x: x - 3, y: y - 10 }).setDepth(depth + 0.5);
  paper.fillStyle(WASHI_COLORS.ink, 1).fillRect(-1, -1, 8, 12);
  paper.fillStyle(WASHI_COLORS.paper, 1).fillRect(0, 0, 6, 10);
  paper.fillStyle(ACCENTS.firstYear, 1).fillRect(2, 2, 2, 5);
  stage.scene.tweens.add({ targets: paper, x: x + 5, duration: 260, yoyo: true, repeat: 1 });
  stage.scene.tweens.add({
    targets: paper,
    y: y + 10,
    duration: 900,
    ease: 'Sine.easeIn',
    onComplete: () => paper.setDepth(0.4),
  });
}
