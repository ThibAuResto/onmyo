import { describe, expect, it } from 'vitest';
import { SPECIES } from '../../data/combat/creatures';
import { POSTS } from '../../data/vigil';
import { YEAR_6, YEAR_6_BEATS } from '../../data/year6';
import { NO_VIGIL, placed, POST_IDS, spent } from '../core/vigil/vigil';
import { Progress } from '../progress/installProgress';
import { parseGameSave, snapshotGame } from '../save/gameSave';
import { isTrial, trialGame, trialSaves } from '../save/trial';
import { castIn, crowdIn, decorIn, heldBack, sceneAsked, sceneIn, stepOf } from './storyNow';
import { watchAt, watchIn } from './vigilNow';

const reload = (progress: Progress): Progress =>
  Progress.restore(
    parseGameSave(
      JSON.parse(
        JSON.stringify(snapshotGame(progress, { zone: 'port', spawn: 'quay' }, new Date(0))),
      ) as unknown,
    ),
  );

const PLACES = new Map(
  POST_IDS.map((id) => [POSTS[id].point, { x: 1, y: 2, width: 1, height: 1 }]),
);

describe('a night of vigil (#495)', () => {
  it('is prepared by day with Tomo, then goes from post to post', () => {
    const progress = trialGame();
    expect(progress.year).toBe(6);
    expect(stepOf(progress)).toBe('y6Posts');
    expect(sceneAsked('outdoor', 'keeper', progress)?.act).toBe('choosePosts');
    expect(watchIn('outdoor', PLACES, progress)).toEqual([]);
    for (const [step, beat, zone, npc, act] of [
      ['y6Gate', 'y6Posted1', 'outdoor', 'watchGate', 'gateHeld'],
      ['y6Wall', 'y6GateOver1', 'outdoor', 'watchWall', 'wallHeld'],
      ['y6Strand', 'y6WallOver1', 'port', 'watchStrand', 'strandHeld'],
    ] as const) {
      progress.live(beat);
      const back = reload(progress);
      expect(stepOf(back)).toBe(step);
      expect(sceneAsked(zone, npc, back)?.act).toBe(act);
      expect(watchIn(zone, PLACES, back).map(({ name }) => name)).toContain(npc);
      expect(crowdIn(zone, back)?.apart).toHaveLength(1);
      // Nothing plays by itself: the player walks to the post.
      expect(sceneIn(zone, back, 'enter')).toBeNull();
      expect(heldBack('outdoor', 'shrine', back)).toBe('y6NobodyOut');
      expect(decorIn('outdoor', back).map(([prop]) => prop)).toContain('barredGate');
    }
    progress.live('y6StrandOver1');
    expect(stepOf(progress)).toBe('y6Soon');
    expect(watchIn('port', PLACES, progress)).toEqual([]);
    expect(decorIn('outdoor', progress).map(([prop]) => prop)).not.toContain('barredGate');
    expect(YEAR_6_BEATS.every((beat) => progress.has(beat))).toBe(true);
  });

  it('has nobody twice: who may hold a post has left their usual place', () => {
    const progress = trialGame();
    progress.live('y6Posted1');
    const npc = (name: string) =>
      ({ name, tile: { x: 0, y: 0 }, facing: 'down', sheet: 'kiku', dialogue: 'kiku' }) as const;
    const places = new Map([...PLACES, ['burrow-lost', { x: 3, y: 3, width: 1, height: 1 }]]);
    const names = [
      ...castIn('outdoor', [npc('keeper')], places, progress),
      ...castIn('classroom', [npc('kiku')], places, progress),
    ].map(({ name }) => name);
    expect(names).toEqual(['lostOne']);
  });

  it('has the school at a post nobody of the player holds, or once theirs has done its part', () => {
    const progress = trialGame();
    expect(watchAt('gate', progress)).toMatchObject({ bond: null, sheet: 'mio', method: 'tame' });
    progress.live('y2MioBind');
    expect(watchAt('gate', progress).method).toBe('bind');
    progress.vigil = placed(NO_VIGIL, 'gate', 1);
    const [, second] = progress.bonds;
    expect(watchAt('gate', progress)).toEqual({
      bond: 1,
      species: second?.species,
      sheet: SPECIES[second?.species ?? 'hayute'].sheet,
      method: second?.method,
    });
    progress.vigil = spent(progress.vigil, 1);
    expect(watchAt('gate', progress).bond).toBeNull();
  });

  it('can be tried apart from the games of the player (?trial=vigil)', async () => {
    expect(isTrial('?trial=vigil')).toBe(true);
    expect(isTrial('?debug')).toBe(false);
    const saves = await trialSaves();
    expect(saves.locked).toBeNull();
    const { loaded } = saves;
    if (loaded === null) throw new Error('No trial');
    const progress = Progress.restore(loaded);
    expect(stepOf(progress)).toBe(YEAR_6[0].id);
    expect(progress.bonds.map(({ method }) => method)).toEqual(
      expect.arrayContaining(['tame', 'bind']),
    );
  });
});
