import { describe, expect, it } from 'vitest';
import { examGaps, keepsBond, wildOfRank } from './exam';

describe('examGaps', () => {
  const required = {
    lessons: ['capture', 'potions'],
    species: ['hayute', 'iwabe'],
    climaxes: ['moonlit'],
  };
  const over = (): boolean => true;

  it('finds nothing missing once every lesson is taught and every species caught', () => {
    expect(
      examGaps(required, {
        taught: () => true,
        caught: ['iwabe', 'hayute', 'hayute'],
        ended: over,
      }),
    ).toEqual([]);
  });

  it('lists the lessons not taught, the species not caught, then the climaxes, in the data order', () => {
    const done = { taught: (l: string) => l === 'potions', caught: ['iwabe'], ended: () => false };
    expect(examGaps(required, done)).toEqual([
      { kind: 'lesson', lesson: 'capture' },
      { kind: 'species', species: 'hayute' },
      { kind: 'climax', climax: 'moonlit' },
    ]);
  });

  it('asks for nothing when the year has no lesson nor species', () => {
    const none = { lessons: [], species: [], climaxes: [] };
    expect(examGaps(none, { taught: () => false, caught: [], ended: () => false })).toEqual([]);
  });
});

describe('keepsBond', () => {
  it('keeps a wild capture, never an exam’s: the team and the morale stay as they were', () => {
    expect(keepsBond('wild')).toBe(true);
    expect(keepsBond('exam')).toBe(false);
  });
});

describe('wildOfRank', () => {
  const species = {
    aobi: { origin: { kind: 'house' } },
    hayute: { origin: { kind: 'wild', rank: 1 } },
    iwabe: { origin: { kind: 'wild', rank: 1 } },
    kuromoya: { origin: { kind: 'wild', rank: 5 } },
  } as const;

  it('keeps the wild species of that rank only, in the data order', () => {
    expect(wildOfRank(species, 1)).toEqual(['hayute', 'iwabe']);
    expect(wildOfRank(species, 5)).toEqual(['kuromoya']);
    expect(wildOfRank(species, 2)).toEqual([]);
  });
});
