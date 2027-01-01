import { describe, expect, it } from 'vitest';
import { DIALOGUES } from '../../data/dialogues';
import fr from '../../data/i18n/fr.json';
import { CAST, SCENES, type SceneDef, type Told } from '../../data/story';
import { YEAR_4_BEATS } from '../../data/year4';
import { YEAR_5_BEATS } from '../../data/year5';
import { Progress } from '../progress/installProgress';
import { sceneMet, stepOf } from './storyNow';

/** The French name of whoever says it. */
function nameOf(told: Told): string {
  const id = typeof told === 'string' ? told : 'beat' in told ? told.yes : told.soothed;
  const at = DIALOGUES[id].speaker.split('.');
  return String(at.reduce<unknown>((part, key) => (part as Record<string, unknown>)[key], fr));
}

/** Someone the objective says to join, and the scene of that step that waits on an area near them. */
const MEETINGS = (SCENES as readonly SceneDef[])
  .filter(({ area, steps }) => area !== undefined && steps.length === 1)
  .flatMap((scene) =>
    scene.steps.flatMap((step) => {
      const objective: unknown = (fr.objective as Record<string, unknown>)[step];
      if (typeof objective !== 'string' || !/^(Rejoins|Retrouve) /.test(objective)) return [];
      return CAST.filter(
        (c) =>
          c.zone === scene.zone &&
          c.steps.includes(step) &&
          new RegExp(`\\b${nameOf(c.dialogue)}\\b`).test(objective),
      ).map(({ npc }) => [scene.beat, npc, scene] as const);
    }),
  );

describe('whoever the objective says to join (#591)', () => {
  it('finds them in the story', () => {
    expect(MEETINGS.map(([beat, npc]) => `${beat} ${npc}`)).toEqual(
      expect.arrayContaining([
        'y3RenStays rival',
        'y4SetOff mio',
        'y5GateGives mio',
        'y6RenDuelled duelRen',
      ]),
    );
  });

  it.each(MEETINGS)('%s starts by talking to %s too, not only near them', (_, npc, scene) => {
    expect(scene.met).toContain(npc);
  });

  it('sets the night of the parade off at the gate, once', () => {
    const progress = new Progress();
    progress.join('sagemer');
    while (progress.year < 5) progress.nextYear();
    for (const beat of YEAR_4_BEATS) progress.live(beat);
    progress.learn(['tame', 'bind', 'heal', 'reveal', 'light', 'shield', 'untie']);
    progress.record({
      species: 'madeka',
      method: 'tame',
      morale: 1,
      loyalty: 1,
      mayTurnDark: false,
    });
    for (const beat of YEAR_5_BEATS.slice(0, YEAR_5_BEATS.indexOf('y5GateGives')))
      progress.live(beat);
    expect(stepOf(progress)).toBe('y5Barricade');
    expect(sceneMet('outdoor', 'mio', progress)?.beat).toBe('y5GateGives');
    expect(sceneMet('outdoor', 'kiku', progress)).toBeNull();
    progress.live('y5GateGives');
    expect(sceneMet('outdoor', 'mio', progress)).toBeNull();
  });
});
