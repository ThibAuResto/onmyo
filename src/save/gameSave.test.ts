import { describe, expect, it } from 'vitest';
import type { Bond } from '../core/combat/model';
import { SAVE_VERSION, SaveError, toFileText } from '../core/save/saveFormat';
import { NO_VIGIL, placed, spent } from '../core/vigil/vigil';
import { Progress } from '../progress/installProgress';
import { gameSaveFromFile, parseGameSave, snapshotGame } from './gameSave';

const TAMED: Bond = {
  species: 'takoro',
  method: 'tame',
  morale: 10,
  loyalty: 1,
  mayTurnDark: false,
};
const BOUND: Bond = {
  species: 'kawaro',
  method: 'bind',
  morale: -10,
  loyalty: 0.5,
  mayTurnDark: true,
};
const NOW = new Date('2026-11-17T10:00:00.000Z');

function played(): Progress {
  const progress = new Progress();
  progress.record(TAMED);
  progress.record(BOUND);
  progress.record(TAMED);
  return progress;
}

describe('game save', () => {
  it('gives back, through a file, the progress that was saved', () => {
    const save = snapshotGame(played(), { zone: 'house', spawn: 'entrance' }, NOW);
    const restored = Progress.restore(gameSaveFromFile(toFileText(save)));
    expect(restored.morale.value).toBe(10);
    expect(restored.bonds).toEqual(played().bonds);
  });

  it('keeps the house joined at the ceremony, and its shiki', () => {
    const progress = played();
    progress.join('sylvegarde');
    const save = snapshotGame(progress, { zone: 'house', spawn: 'entrance' }, NOW);
    expect(save).toMatchObject({ house: 'sylvegarde', shiki: 'takoro' });
    const restored = Progress.restore(gameSaveFromFile(toFileText(save)));
    expect(restored.house).toBe('sylvegarde');
    expect(restored.shiki).toBe('takoro');
  });

  it('gives a save from before the ceremony (version 1) the house it was played with', () => {
    const save = snapshotGame(played(), { zone: 'house', spawn: 'entrance' }, NOW);
    const v1: Record<string, unknown> = { ...save, version: 1 };
    delete v1['house'];
    delete v1['shiki'];
    delete v1['duels'];
    delete v1['spells'];
    delete v1['wilds'];
    const restored = parseGameSave(v1);
    expect(restored).toMatchObject({
      version: SAVE_VERSION,
      house: 'sagemer',
      shiki: 'kawaro',
      duels: [],
      wilds: [],
    });
    expect(restored.spells).toEqual(['tame', 'bind']);
  });

  it('keeps the duels won across a reload, and a save from before them (version 2) has none', () => {
    const progress = played();
    progress.join('sagemer');
    progress.winDuel('rivalYear1');
    const save = snapshotGame(progress, { zone: 'outdoor', spawn: 'player' }, NOW);
    expect(save.duels).toEqual(['rivalYear1']);
    expect(Progress.restore(gameSaveFromFile(toFileText(save))).hasWon('rivalYear1')).toBe(true);

    const v2: Record<string, unknown> = { ...save, version: 2 };
    delete v2['duels'];
    delete v2['spells'];
    expect(Progress.restore(parseGameSave(v2)).hasWon('rivalYear1')).toBe(false);
  });

  it('keeps the spells learned across a reload, and a save from before lessons (version 3) knows both', () => {
    const progress = played();
    progress.learn(['tame', 'bind']);
    const save = snapshotGame(progress, { zone: 'outdoor', spawn: 'player' }, NOW);
    expect(Progress.restore(gameSaveFromFile(toFileText(save))).spells).toEqual(['tame', 'bind']);
    expect(snapshotGame(played(), { zone: 'outdoor', spawn: 'player' }, NOW).spells).toEqual([]);

    const v3: Record<string, unknown> = {
      ...snapshotGame(played(), { zone: 'outdoor', spawn: 'player' }, NOW),
      version: 3,
    };
    delete v3['spells'];
    expect(Progress.restore(parseGameSave(v3)).spells).toEqual(['tame', 'bind']);
  });

  it('keeps a hurt wild creature across a reload: its HP and its hideout (#115)', () => {
    const progress = played();
    progress.wilds.set('outdoor', 'hayute', {
      species: 'hayute',
      hp: 2.5,
      hideout: 'hayute-reeds',
    });
    const save = snapshotGame(progress, { zone: 'outdoor', spawn: 'player' }, NOW);
    expect(save.wilds).toEqual([
      { zone: 'outdoor', name: 'hayute', species: 'hayute', hp: 2.5, hideout: 'hayute-reeds' },
    ]);
    const restored = Progress.restore(gameSaveFromFile(toFileText(save)));
    expect(restored.wilds.of('outdoor', 'hayute')).toEqual({
      species: 'hayute',
      hp: 2.5,
      hideout: 'hayute-reeds',
    });

    const v4: Record<string, unknown> = { ...save, version: 4 };
    delete v4['wilds'];
    expect(Progress.restore(parseGameSave(v4)).wilds.entries).toEqual([]);
  });

  it('keeps a captured wild creature gone across a reload, and a save from before (version 7) has none (#174)', () => {
    const progress = played();
    progress.wilds.capture('outdoor', 'hayute');
    const save = snapshotGame(progress, { zone: 'outdoor', spawn: 'player' }, NOW);
    expect(save.captured).toEqual([{ zone: 'outdoor', name: 'hayute' }]);
    const restored = Progress.restore(gameSaveFromFile(toFileText(save)));
    expect(restored.wilds.isCaptured('outdoor', 'hayute')).toBe(true);

    const v7: Record<string, unknown> = { ...save, version: 7 };
    delete v7['captured'];
    expect(Progress.restore(parseGameSave(v7)).wilds.captured).toEqual([]);
  });

  it('marks captured the wild creatures a version 7 save holds a bond of (#174)', () => {
    const progress = played();
    progress.record({ ...TAMED, species: 'iwabe' });
    const v7: Record<string, unknown> = {
      ...snapshotGame(progress, { zone: 'outdoor', spawn: 'player' }, NOW),
      version: 7,
    };
    delete v7['captured'];
    const restored = Progress.restore(parseGameSave(v7));
    expect(restored.wilds.isCaptured('outdoor', 'iwabe')).toBe(true);
    expect(restored.wilds.isCaptured('outdoor', 'hayute')).toBe(false);
  });

  it('keeps the school year across a reload, and a save from before the exam (version 5) is in year 1', () => {
    const progress = played();
    progress.join('sylvegarde');
    progress.nextYear();
    const save = snapshotGame(progress, { zone: 'outdoor', spawn: 'player' }, NOW);
    expect(save.year).toBe(2);
    expect(Progress.restore(gameSaveFromFile(toFileText(save))).year).toBe(2);

    const v5: Record<string, unknown> = { ...save, version: 5 };
    delete v5['year'];
    expect(Progress.restore(parseGameSave(v5)).year).toBe(1);
  });

  it('lands off the boat whoever waited for year 2 in the summer room (version 11, #291)', () => {
    const progress = played();
    progress.join('sylvegarde');
    progress.nextYear();
    const save = snapshotGame(progress, { zone: 'outdoor', spawn: 'player' }, NOW);
    const waiting = { ...save, version: 11, place: { zone: 'summer', spawn: 'arrival' } };
    expect(parseGameSave(waiting).place).toEqual({ zone: 'port', spawn: 'pier' });
    expect(parseGameSave(waiting).year).toBe(2);
    expect(parseGameSave({ ...save, version: 11 }).place).toEqual(save.place);
  });

  it('refuses a game its year cannot draw (#590)', () => {
    const progress = played();
    progress.join('sylvegarde');
    const save = snapshotGame(progress, { zone: 'outdoor', spawn: 'player' }, NOW);
    expect(parseGameSave(save).year).toBe(1);
    const coast = { zone: 'coast', spawn: 'woods' };
    expect(() => parseGameSave({ ...save, place: coast })).toThrow(SaveError);
    expect(parseGameSave({ ...save, year: 3, place: coast }).place).toEqual(coast);
    const bonds = [{ ...TAMED, species: 'isabi' }, TAMED, TAMED];
    expect(() => parseGameSave({ ...save, year: 2, bonds })).toThrow(SaveError);
    expect(parseGameSave({ ...save, year: 3, bonds }).bonds).toEqual(bonds);
    expect(() => parseGameSave({ ...save, beats: ['y7SchoolIn'] })).toThrow(SaveError);
    expect(parseGameSave({ ...save, beats: ['scrollTold'] }).beats).toEqual(['scrollTold']);
  });

  it('keeps who watches where, and a save from before the posts (version 12) has nobody there (#495)', () => {
    const progress = played();
    progress.vigil = { ...spent(placed(NO_VIGIL, 'wall', 1), 1), lost: 2 };
    const save = snapshotGame(progress, { zone: 'outdoor', spawn: 'player' }, NOW);
    const back = Progress.restore(gameSaveFromFile(toFileText(save)));
    expect(back.vigil).toEqual(progress.vigil);
    // At a post, it does not fight with the team.
    expect(back.teamBonds).toHaveLength(played().teamBonds.length - 1);

    const v12: Record<string, unknown> = { ...save, version: 12 };
    delete v12['vigil'];
    expect(Progress.restore(parseGameSave(v12)).vigil).toEqual(NO_VIGIL);

    const posts = { gate: 0, wall: 0, strand: null };
    for (const bad of [
      { ...save.vigil, posts },
      { ...save.vigil, posts: { ...posts, wall: 99 } },
      { ...save.vigil, tired: [1, 1] },
      { ...save.vigil, lost: -1 },
      null,
    ])
      expect(() => parseGameSave({ ...save, vigil: bad })).toThrow(SaveError);
  });

  it('wins a duel only once', () => {
    const progress = played();
    progress.winDuel('rivalYear1');
    expect(() => progress.winDuel('rivalYear1')).toThrow(/already/);
  });

  it('copies the bonds: a later capture does not change a taken snapshot', () => {
    const progress = played();
    const save = snapshotGame(progress, { zone: 'outdoor', spawn: 'player' }, NOW);
    progress.record(BOUND);
    expect(save.bonds).toHaveLength(3);
  });

  it('checks the place and species against the real maps and bestiary', () => {
    const save = snapshotGame(played(), { zone: 'house', spawn: 'entrance' }, NOW);
    const raw = JSON.parse(toFileText(save)) as Record<string, unknown>;
    expect(() => parseGameSave({ ...raw, place: { zone: 'house', spawn: 'player' } })).toThrow(
      SaveError,
    );
    expect(() => parseGameSave({ ...raw, bonds: [{ ...TAMED, species: 'nobody' }] })).toThrow(
      SaveError,
    );
  });
});
