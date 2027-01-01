import { FIRST_COURSE } from '../../../data/firstCourse';
import { TILE } from '../screen';
import { ringGesture } from './rings';
import type { Act } from './stage';

/** Nagomi and Fuin, shown to the little ones, then what they ask, always the same. */
export const firstCourse: Act = async (stage) => {
  const { scene, progress } = stage;
  const { begins, at, walkMs, shows, asks, passed } = FIRST_COURSE;
  await stage.say({ id: begins });
  const { shiki, player } = stage.shikiRests();
  await new Promise<void>((resolve) => {
    scene.tweens.add({
      targets: shiki,
      x: (at.x + 0.5) * TILE,
      y: (at.y + 0.5) * TILE,
      duration: walkMs,
      onComplete: () => resolve(),
    });
  });
  stage.turnShiki('down');
  stage.breathes(shiki, true);
  await stage.say({ id: FIRST_COURSE.shiki });
  for (const { method, gesture, prompt, missed, shown } of shows) {
    if ((await ringGesture(stage, gesture, prompt, shiki)) === 'miss') {
      await stage.castAt({ method, landed: false, held: false }, player, shiki);
      await stage.say({ id: missed });
    }
    await stage.castAt({ method, landed: true, held: true }, player, shiki);
    await stage.say({ id: shown });
  }
  for (const { ask, answers } of asks) {
    const answer = answers[(await stage.say({ id: ask })) ?? 0];
    if (answer === undefined) continue;
    progress.live(answer.beat);
    await stage.say({ id: answer.say });
  }
  await stage.say({ id: passed });
};
