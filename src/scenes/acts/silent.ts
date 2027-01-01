/** Behind the rope (docs/year-5.md, step 8). */
import Phaser from 'phaser';
import { CROWD_KINDS, type CrowdKind } from '../../../data/crowds';
import { ART_PALETTE as P } from '../../../data/palette';
import { SILENT } from '../../../data/silent';
import { playSfx } from '../../audio/playSfx';
import { hexNumber } from '../../core/art/pixels';
import type { Direction } from '../../core/movement/Walker';
import { TILE } from '../../core/scale';
import { crowdFrame } from '../../core/world/crowd';
import { SCENERY } from '../../story/files';
import { SHEET_COLUMN } from '../sheets';
import type { Act, ActStage } from './stage';

type Image = Phaser.GameObjects.Image;

export const free = (kind: CrowdKind, facing: 'down' | 'left', pose = 0): number =>
  crowdFrame(CROWD_KINDS.indexOf(kind), facing, pose);

/** The ofuda of one of them, off it. */
export function layPaper(stage: ActStage, one: Image): Phaser.GameObjects.Graphics {
  const paper = stage.scene.add.graphics().setDepth(one.y + 1);
  paper.fillStyle(hexNumber(P.ink)).fillRect(-4, -7, 8, 14);
  paper.fillStyle(hexNumber(P.washi[0])).fillRect(-3, -6, 6, 12);
  paper.fillStyle(hexNumber(P.vermilion[1])).fillRect(-1, -4, 2, 3).fillRect(-1, 0, 2, 5);
  stage.light(paper);
  return paper;
}

/** The ofuda comes off whoever wears it, and rocks down to the ground. */
export async function fallen(stage: ActStage, one: Image): Promise<Phaser.GameObjects.Graphics> {
  const { scene } = stage;
  const { ofuda } = SILENT;
  const paper = layPaper(stage, one);
  playSfx(scene, 'page', 0.5);
  await new Promise<void>((done) => {
    scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: ofuda.ms,
      onUpdate: (tween) => {
        const t = tween.getValue() ?? 1;
        const rock = Math.sin(t * Math.PI * 4) * (1 - t);
        paper
          .setPosition(
            Math.round(
              one.x + Phaser.Math.Linear(ofuda.from.x, ofuda.to.x, t) + rock * ofuda.swing,
            ),
            Math.round(one.y + Phaser.Math.Linear(ofuda.from.y, ofuda.to.y, t)),
          )
          .setRotation(rock * 0.6 + (t * Math.PI) / 2);
      },
      onComplete: () => done(),
    });
  });
  paper.setDepth(-0.3);
  return paper;
}

/** Unties one of them: its ofuda on the ground, or null if the player lets go. */
export async function untied(
  stage: ActStage,
  one: Image,
  kind: CrowdKind,
  startles?: () => void,
  faces: Direction = 'up',
) {
  const { knot, waitMs } = SILENT;
  stage.turn(faces);
  if (!(await stage.untie({ x: one.x, y: one.y + knot.y }, startles))) return null;
  one.setFrame(free(kind, 'down'));
  const paper = await fallen(stage, one);
  await stage.wait(waitMs);
  return paper;
}

export const smallUntied: Act = async (stage) => {
  const { area, kind, lets, says } = SILENT.small;
  const one = stage.ofTheCrowd(area);
  if (one === null) return;
  const paper = await untied(stage, one, kind);
  if (paper === null) {
    await stage.say({ id: lets });
    stage.notYet();
    return;
  }
  paper.setName(area);
  // Nothing. That is all there is.
  await stage.wait(SILENT.waitMs);
  for (const id of says) await stage.say({ id });
};

/** It blinks, shakes, and runs for the way out. */
async function wakes(stage: ActStage, one: Image): Promise<void> {
  const { scene } = stage;
  const { kind, tremble, run, wakes: says, gone } = SILENT.second;
  const { x } = one;
  for (let i = 0; i < tremble.times; i++) {
    one.setX(x + (i % 2 === 0 ? tremble.px : -tremble.px));
    await stage.wait(tremble.everyMs);
  }
  one.setX(x);
  await stage.say({ id: says });
  const to = { x: (run.to.x + 0.5) * TILE, y: (run.to.y + 0.5) * TILE };
  await new Promise<void>((done) => {
    scene.tweens.add({
      targets: one,
      ...to,
      duration: (Phaser.Math.Distance.BetweenPoints(one, to) / TILE / run.speed) * 1000,
      onUpdate: () =>
        one.setFrame(free(kind, 'down', Math.floor(scene.time.now / 90) % 4)).setDepth(one.y),
      onComplete: () => done(),
    });
  });
  one.setVisible(false);
  await stage.say({ id: gone });
}

/** Sensei Hoshi's rake, on his shoulder wherever he walks. */
export function carriesRake(stage: ActStage, sensei: Phaser.GameObjects.Sprite): void {
  const { scene } = stage;
  const at = SILENT.hoshi.rake;
  const rake = scene.add.image(0, 0, SCENERY, 'rake').setOrigin(0.5, 1);
  stage.light(rake);
  const carried = (): void => {
    rake.setPosition(sensei.x + at.x, sensei.y + at.y).setDepth(sensei.y - 0.1);
    rake.setAlpha(sensei.alpha);
  };
  const { POST_UPDATE, SHUTDOWN } = Phaser.Scenes.Events;
  const off = (): void => void scene.events.off(POST_UPDATE, carried);
  carried();
  scene.events.on(POST_UPDATE, carried);
  scene.events.once(SHUTDOWN, off);
  sensei.once(Phaser.GameObjects.Events.DESTROY, () => {
    off();
    rake.destroy();
  });
}

export const hoshiProposes: Act = async (stage) => {
  const { scene, progress } = stage;
  const { second, small, hoshi, ofuda, waitMs, remembers } = SILENT;
  const one = stage.ofTheCrowd(second.area);
  const first = stage.ofTheCrowd(small.area);
  if (one === null || first === null) return;
  if (scene.children.getByName(small.area) === null) {
    // The player left and came back meanwhile.
    layPaper(stage, first)
      .setPosition(first.x + ofuda.to.x, first.y + ofuda.to.y)
      .setRotation(Math.PI / 2)
      .setDepth(-0.3)
      .setName(small.area);
    first.setFrame(free(small.kind, 'down'));
  }
  if ((await untied(stage, one, second.kind)) === null) {
    await stage.say({ id: small.lets });
    stage.notYet();
    return;
  }
  await wakes(stage, one);
  progress.live('y5SecondUntied');
  await stage.wait(waitMs);

  // By the same way, with his rake.
  const { look } = hoshi;
  const camera = scene.cameras.main;
  camera.stopFollow();
  camera.pan(look.x * TILE, look.y * TILE, look.ms, 'Sine.easeInOut');
  stage.turn('down', 'down');
  stage.turnShiki('down');
  const [player] = stage.everyone();
  const [right, left] = hoshi.sides;
  const side = Math.floor((player?.x ?? 0) / TILE) === right ? left : right;
  const sensei = stage.addActor('sensei', { x: side, y: hoshi.from });
  carriesRake(stage, sensei.sprite);
  await stage.walk(sensei, [{ x: side, y: hoshi.to }], hoshi.speed);
  sensei.sprite.setFrame(side === right ? SHEET_COLUMN.left : SHEET_COLUMN.right);
  for (const id of hoshi.comes) await stage.say({ id });
  // The ofuda goes back where it was, very gently.
  scene.tweens.add({ targets: sensei.sprite, y: '+=3', duration: 500, yoyo: true, hold: 400 });
  await stage.wait(waitMs);
  scene.children.getByName(small.area)?.destroy();
  first.setFrame(crowdFrame(CROWD_KINDS.indexOf(small.kind), 'down', 4));
  await stage.say({ id: hoshi.back });
  await stage.wait(waitMs / 2);
  for (const id of hoshi.plan) await stage.say({ id });
  for (const { needs, without, says } of remembers) {
    if (!needs.every((beat) => progress.has(beat))) continue;
    if (without !== null && progress.has(without)) continue;
    await stage.say({ id: says });
  }
  const said = await stage.say({ id: hoshi.asks });
  await stage.wait(waitMs / 2);
  await stage.say({ id: hoshi.replies[said ?? 0] ?? hoshi.replies[0] });
  for (const id of hoshi.ren) {
    await stage.wait(waitMs / 2);
    await stage.say({ id });
  }
  await stage.wait(waitMs);
  await stage.say({ id: hoshi.last });
};
