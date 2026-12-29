/** Ren's guardian goes out (docs/year-5.md, step 5): each house's in its own way. */
import type Phaser from 'phaser';
import { CEREMONY } from '../../../data/ceremony';
import { TYPE_CHART } from '../../../data/combat/types';
import { FAREWELL } from '../../../data/farewell';
import { HOUSE_TYPES } from '../../../data/houses';
import { ART_PALETTE as P } from '../../../data/palette';
import { hushMusic } from '../../audio/music';
import { playSfx } from '../../audio/playSfx';
import { hash } from '../../core/art/noise';
import { hexNumber } from '../../core/art/pixels';
import { rivalHouse } from '../../core/ceremony/ceremony';
import { LAST_STAGES, stageFrame } from '../../core/world/farewell';
import { SCENERY } from '../../story/files';
import { SHEET_COLUMN } from '../sheets';
import type { Act, ActStage, Standing } from './stage';
import { shake } from './tremors';

const BLOSSOM = [P.blossom[1], P.blossom[2], P.blossom[3], P.blossom[4]].map(hexNumber);
const EARTH = hexNumber(P.earth[0]);
const WATER = hexNumber(P.water[2]);

/** Petals on the ground before him, thick enough to draw in. */
function layPetals(stage: ActStage, x: number, y: number): void {
  const { count, rx, ry } = FAREWELL.petals;
  const petals = stage.scene.add.graphics().setDepth(-0.4);
  for (let i = 0; i < count; i++) {
    const turn = hash(i, 1, 455) * 2 * Math.PI;
    const far = Math.sqrt(hash(i, 2, 455));
    petals
      .fillStyle(BLOSSOM[i % BLOSSOM.length] ?? 0)
      .fillRect(
        Math.round(x + Math.cos(turn) * far * rx),
        Math.round(y + Math.sin(turn) * far * ry),
        4,
        2,
      );
  }
  stage.light(petals);
}

/** He lowers his head, and lifts it again. */
const dip = (scene: Phaser.Scene, who: Standing, px: number, ms: number, hold = 0): void => {
  scene.tweens.add({ targets: who.sprite, y: `+=${px}`, duration: ms, yoyo: true, hold });
};

/** The six points, in a ring; the one he stays on is pressed deeper. */
async function drawSix(stage: ActStage, his: Standing, x: number, y: number): Promise<void> {
  const { rx, ry, dot, everyMs, dip: px, dipMs } = FAREWELL.ring;
  const points = stage.scene.add.graphics().setDepth(-0.3).fillStyle(EARTH);
  stage.light(points);
  const at = (i: number): { x: number; y: number } => {
    const turn = (i / 6) * 2 * Math.PI - Math.PI / 2;
    return { x: Math.round(x + Math.cos(turn) * rx), y: Math.round(y + Math.sin(turn) * ry) };
  };
  for (let i = 0; i < 6; i++) {
    const point = at(i);
    dip(stage.scene, his, px, dipMs);
    playSfx(stage.scene, 'page', 0.5);
    points.fillRect(point.x - 2, point.y - 1, dot.width, dot.height);
    await stage.wait(everyMs);
  }
  const { says, held } = FAREWELL;
  await stage.say({ id: says.draws });
  await stage.say({ id: says.six });
  dip(stage.scene, his, held.dip, dipMs, held.ms);
  const point = at(held.index);
  points.fillRect(point.x - 3, point.y - 2, dot.width + 2, dot.height + 2);
  await stage.wait(held.ms);
  await stage.say({ id: says.held });
}

/** The water of his bowl goes to his young's. */
function pour(stage: ActStage, his: Standing, young: Standing): void {
  const { drops, everyMs, ms, from, to, arc } = FAREWELL.pour;
  for (let i = 0; i < drops; i++) {
    const drop = stage.scene.add
      .rectangle(his.sprite.x + from.x, his.sprite.y + from.y, 3, 3, WATER)
      .setDepth(Number.MAX_SAFE_INTEGER)
      .setVisible(false);
    stage.scene.tweens.addCounter({
      from: 0,
      to: 1,
      delay: i * everyMs,
      duration: ms,
      onStart: () => drop.setVisible(true),
      onUpdate: (tween) => {
        const t = tween.getValue() ?? 1;
        const [x0, y0] = [his.sprite.x + from.x, his.sprite.y + from.y];
        const [x1, y1] = [young.sprite.x + to.x, young.sprite.y + to.y];
        drop.setPosition(
          Math.round(x0 + (x1 - x0) * t),
          Math.round(y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * arc),
        );
      },
      onComplete: () => drop.destroy(),
    });
  }
}

export const guardianGoes: Act = async (stage) => {
  const { scene, progress } = stage;
  if (progress.house === null) return;
  const house = rivalHouse(progress.house, HOUSE_TYPES, TYPE_CHART);
  const { npc, sheet: awake } = CEREMONY.guardians[house];
  const his = stage.standing(npc);
  const ren = stage.standing('rival');
  const young = stage.standing('renShiki');
  if (his === null || ren === null || young === null) return;
  const { camera: seen, silenceMs, says, ways, lanterns, crack, coat } = FAREWELL;
  const { x, y } = his.sprite;

  stage.turn('up');
  const ground = y + FAREWELL.petals.y;
  layPetals(stage, x, ground);
  const camera = scene.cameras.main;
  camera.stopFollow();
  camera.pan(x, y + seen.y, seen.ms, 'Sine.easeInOut');
  camera.zoomTo(camera.zoom * seen.zoom, seen.ms, 'Sine.easeInOut');
  await stage.wait(seen.ms + silenceMs);
  his.sprite.setTexture(awake, SHEET_COLUMN.down);
  await stage.wait(silenceMs);
  await stage.say({ id: says.opens });
  await stage.say({ id: says.asks });
  await stage.wait(silenceMs);
  await drawSix(stage, his, x, ground);

  // Under the petals, to Ren's feet.
  const under = ren.tile.y + 1;
  const round = [
    { x: young.tile.x, y: under },
    { x: ren.tile.x, y: under },
  ];
  await stage.walk(young, round, FAREWELL.young.speed);
  young.sprite.setFrame(SHEET_COLUMN.up);
  await stage.say({ id: says.young });
  await stage.wait(silenceMs);

  const way = ways[house];
  if (house === 'sagemer') pour(stage, his, young);
  for (let i = 1; i <= LAST_STAGES; i++) {
    his.sprite.setTexture(way.sheet, stageFrame(i));
    if (way.sound !== null) playSfx(scene, way.sound, 0.6);
    await stage.wait(way.everyMs);
  }
  // In the middle of a phrase.
  hushMusic(scene, 0);
  await stage.wait(silenceMs);
  await stage.say({ id: way.says });

  scene.tweens.chain({
    tweens: [lanterns.low, lanterns.back].map((level, i) => ({
      targets: { level: i === 0 ? 1 : lanterns.low },
      level,
      duration: lanterns.ms,
      onUpdate: (_tween: unknown, target: { level: number }) => stage.dimLanterns(target.level),
    })),
  });
  await stage.wait(lanterns.ms * 2);
  await stage.say({ id: says.dark });
  playSfx(scene, 'rumble');
  shake(scene, crack);
  await stage.wait(crack.waitMs);
  await stage.say({ id: says.cracks });
  await stage.say({ id: says.heard });

  const beside = his.tile.x + Math.sign(ren.tile.x - his.tile.x);
  await stage.walk(ren, [{ x: beside, y: ren.tile.y }], coat.speed);
  ren.sprite.setFrame(SHEET_COLUMN.up);
  await stage.wait(silenceMs / 2);
  const over = scene.add
    .image(x, y + coat.y, SCENERY, 'renCoat')
    .setOrigin(0.5, 1)
    .setDepth(his.sprite.depth + 0.1);
  stage.light(over);
  await stage.wait(silenceMs);
  await stage.say({ id: says.coat });
  await stage.wait(silenceMs);
};
