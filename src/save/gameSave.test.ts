import { describe, expect, it } from 'vitest';
import type { Bond } from '../core/combat/model';
import { SaveError, toFileText } from '../core/save/saveFormat';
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
    const restored = parseGameSave(v1);
    expect(restored).toMatchObject({ version: 2, house: 'sagemer', shiki: 'kawaro' });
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
