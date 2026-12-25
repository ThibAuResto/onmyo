/** A hundred and eight strokes, and one more (docs/year-4.md, step 12). */
import type Phaser from 'phaser';
import type { SheetKey } from '../../../data/characters';
import { BELLS } from '../../../data/bells';
import { hushMusic } from '../../audio/music';
import { playSfx } from '../../audio/playSfx';
import type { TilePoint } from '../../core/movement/Walker';
import { TILE } from '../screen';
import type { Act, ActStage } from './stage';
import { ring, shake } from './tremors';

const over = (scene: Phaser.Scene, tween: Phaser.Types.Tweens.TweenBuilderConfig): Promise<void> =>
  new Promise((resolve) => {
    scene.tweens.add({ ...tween, onComplete: () => resolve() });
  });

/** What is heard, seen on the snow. */
function spread(stage: ActStage, look: { tone: string; reach: number; ms: number }): void {
  const { x, y, each, everyMs, flat } = BELLS.waves;
  for (let i = 0; i < each; i++)
    void stage
      .wait(i * everyMs)
      .then(() => ring(stage.scene, x * TILE, y * TILE, { ...look, alpha: 0.75, flat }));
}

/** The log is drawn back, let go, and the bell answers. */
async function strike(stage: ActStage, log: readonly Phaser.GameObjects.Image[]): Promise<void> {
  const { scene } = stage;
  const { back, backMs, hit, hitMs, restMs } = BELLS.log;
  const [first] = log;
  const x = first?.x ?? 0;
  await over(scene, { targets: log, x: x + back, duration: backMs, ease: 'Sine.easeOut' });
  await over(scene, { targets: log, x: x - hit, duration: hitMs, ease: 'Quad.easeIn' });
  playSfx(scene, 'bell');
  spread(stage, BELLS.waves);
  void over(scene, { targets: log, x, duration: restMs, ease: 'Sine.easeOut' });
}

export const hundredEight: Act = async (stage) => {
  const { scene } = stage;
  const { striker, speed, turns, ringMs, lastMs, press, hushMs, silenceMs, says } = BELLS;
  const log = stage.art('bellLog');
  await stage.say({ id: says.ready });
  for (const { npc, says: words } of turns) {
    const who = stage.standing(npc);
    if (who === null) continue;
    const home: TilePoint = { ...who.tile };
    // Along the row they stand on, then up to the log, and back the same way.
    const corner = { x: striker.x, y: home.y };
    await stage.walk(who, [corner, striker], speed);
    await stage.say({ id: words });
    await strike(stage, log);
    await stage.wait(ringMs);
    void stage.walk(who, [corner, home], speed);
  }
  // The last one is the player's.
  await stage.gesture(press, 'prompt.ring', () => {});
  await strike(stage, log);
  await stage.wait(lastMs);
  await stage.say({ id: says.last });
  for (const id of says.wishes) await stage.say({ id });

  // Then nothing, not even the music.
  scene.tweens.addCounter({
    from: 1,
    to: 0,
    duration: hushMs,
    onUpdate: (counter) => hushMusic(scene, counter.getValue() ?? 0),
  });
  await stage.wait(hushMs + silenceMs);
  const { shake: strength, ms, tone, reach, waveMs, waitMs } = BELLS.below;
  playSfx(scene, 'bellBelow');
  shake(scene, { shake: strength, ms });
  spread(stage, { tone, reach, ms: waveMs });
  await stage.wait(waitMs);
  await stage.say({ id: says.counted });
  await stage.say({ id: says.below });

  const { shiki } = stage.shikiRests();
  const at = { x: Math.floor(shiki.x / TILE), y: Math.floor(shiki.y / TILE) };
  const { steps, speed: slowly } = BELLS.shiki;
  // A step towards the great hall, no more.
  await stage.walk(
    { sprite: shiki, sheet: shiki.texture.key as SheetKey },
    [{ x: at.x - steps, y: at.y }],
    slowly,
  );
  await stage.say({ id: says.awake });
  const camera = scene.cameras.main;
  camera.stopFollow();
  camera.pan(BELLS.door.x * TILE, BELLS.door.y * TILE, BELLS.door.ms, 'Sine.easeInOut');
  await stage.wait(BELLS.door.ms);
  await stage.say({ id: says.looks });
};
