import Phaser from 'phaser';
import { FRAGMENTS } from '../../../data/fragments';
import { FRAGMENTS_SCENE, type FragmentsScene } from '../FragmentsScene';
import type { Act } from './stage';

/** Kiku's key, then the council's book, open. */
export const bookGiven: Act = async (stage) => {
  for (const id of FRAGMENTS.book) await stage.say({ id });
};

/** The five fragments, one after the other, until the sentence rings true (data/fragments.ts). */
export const truthAssembled: Act = async (stage) => {
  const { scene } = stage;
  if (FRAGMENTS.found.some((beat) => !stage.progress.has(beat)))
    await stage.say({ id: FRAGMENTS.copied });
  const table = scene.scene.get(FRAGMENTS_SCENE) as FragmentsScene;
  await new Promise<void>((ready) => {
    table.events.once(Phaser.Scenes.Events.CREATE, () => ready());
    scene.scene.launch(FRAGMENTS_SCENE);
  });
  for (;;) {
    const { line } = table;
    if (line === null) break;
    const laid = await table.lay();
    if (laid === 'later') {
      scene.scene.stop(FRAGMENTS_SCENE);
      stage.notYet();
      return;
    }
    if (laid === 'false') {
      await stage.say({ id: line.off });
      continue;
    }
    while ((await stage.say({ id: line.proves })) !== line.answer)
      await stage.say({ id: line.provesOff });
    table.write(line.fragment);
    await stage.say({ id: line.proved });
    await stage.wait(FRAGMENTS.lineMs);
  }
  await table.read();
  scene.scene.stop(FRAGMENTS_SCENE);
  for (const id of FRAGMENTS.says) await stage.say({ id });
};
