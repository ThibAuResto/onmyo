/** Sensei Hoshi, in the great hall (docs/year-7.md, step 9). */
import type Phaser from 'phaser';
import type { DialogueId } from '../../../data/dialogues';
import { DUELS } from '../../../data/duels';
import { HOSHI } from '../../../data/hoshi';
import { hushMusic } from '../../audio/music';
import { playSfx } from '../../audio/playSfx';
import { TILE } from '../../core/scale';
import { SHEET_COLUMN } from '../sheets';
import { fallen, free } from './silent';
import type { Act, ActStage } from './stage';

async function tell(stage: ActStage, lines: readonly DialogueId[]): Promise<void> {
  for (const id of lines) {
    await stage.say({ id });
    await stage.wait(HOSHI.waitMs / 2);
  }
}

export const hoshiShowsDoor: Act = async (stage) => {
  const { scene } = stage;
  const sensei = stage.standing(HOSHI.npc);
  if (sensei === null) return;
  const { up, panMs } = HOSHI.door;
  const { main } = scene.cameras;
  sensei.sprite.setFrame(SHEET_COLUMN.up);
  stage.turn('up', 'up');
  main.stopFollow();
  main.pan(sensei.sprite.x, sensei.sprite.y - up * TILE, panMs, 'Sine.easeInOut');
  await stage.wait(panMs + HOSHI.waitMs);
  sensei.sprite.setFrame(SHEET_COLUMN.down);
  await tell(stage, HOSHI.doorSays);
  stage.watchPlayer();
};

export const hoshiCallsFifth: Act = async (stage) => {
  const { scene } = stage;
  const { waitMs, silenceMs, speed, beside } = HOSHI;
  const sensei = stage.standing(HOSHI.npc);
  const [oldest] = stage.art(HOSHI.oldest);
  const nearest = stage.ofTheCrowd(HOSHI.nearest);
  if (sensei === null || oldest === undefined) return;
  const { challenge, accept, declined, won, lost } = DUELS[HOSHI.duel];
  if ((await stage.say({ id: challenge })) !== accept) {
    await stage.say({ id: declined });
    stage.notYet();
    return;
  }
  if (!(await stage.duel(HOSHI.duel))) {
    // He could go on. He waits.
    await stage.say({ id: lost });
    stage.notYet();
    return;
  }
  const { main } = scene.cameras;
  main.stopFollow();
  main.pan(oldest.x, oldest.y + HOSHI.watch * TILE, waitMs, 'Sine.easeInOut');
  await stage.say({ id: won });
  sensei.sprite.setFrame(SHEET_COLUMN.right);
  await tell(stage, HOSHI.calls);
  await stage.wait(waitMs);
  await stage.say({ id: HOSHI.again });
  // The lullaby stops there.
  hushMusic(scene, 0);
  await stage.walk(sensei, [beside], speed);
  sensei.sprite.setFrame(SHEET_COLUMN.right);
  await stage.wait(waitMs);
  await tell(stage, HOSHI.cold);
  await stage.say({ id: HOSHI.brushed });
  await stage.wait(silenceMs);
  sensei.sprite.setFrame(SHEET_COLUMN.down);
  await tell(stage, HOSHI.sleeve);
  await fallen(stage, sensei.sprite);
  await stage.wait(waitMs);
  sit(sensei.sprite);
  playSfx(scene, 'page', 0.4);
  await stage.wait(silenceMs);
  await stage.say({ id: HOSHI.sits });
  await stage.wait(silenceMs);
  if (nearest !== null) {
    nearest.setFrame(free('hayute', 'down'));
    await fallen(stage, nearest);
    await stage.wait(waitMs);
  }
  await stage.say({ id: HOSHI.unties });
  await stage.wait(waitMs);
  stage.watchPlayer();
};

function sit(sprite: Phaser.GameObjects.Sprite): void {
  sprite.setTexture(HOSHI.seated, SHEET_COLUMN.down);
}
