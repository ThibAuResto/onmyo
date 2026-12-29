import { describe, expect, it } from 'vitest';
import generated from '../../../data/music/generated.json';
import { VALLEY } from '../../../data/valley';
import { birdsong, nextBird, valleyTrack } from './valley';

describe('the sounds of the cherry valley (#454)', () => {
  it('loses its instruments one after another towards the rope, then everything', () => {
    expect([21, 15, 10, 7, 3, 0].map(valleyTrack)).toEqual([
      'valley',
      'valley',
      'valleyThin',
      'valleyThin',
      'valleyLast',
      'valleyLast',
    ]);
    expect(valleyTrack(-1)).toBeNull();
  });

  it('has fewer and fewer birds, and none by the rope', () => {
    const songs = [20, 16, 12, 8, 6].map((away) => birdsong(away, 12));
    expect(songs).toEqual([...songs].sort((a, b) => b - a));
    expect(songs[0]).toBe(1);
    expect(birdsong(5, 12)).toBe(0);
    expect(birdsong(-4, 12)).toBe(0);
    expect(birdsong(20, 23)).toBe(0);
    expect(nextBird(0.2, () => 0.5)).toBeGreaterThan(nextBird(1, () => 0.5));
  });

  it('has three tracks that keep time together: one takes over from another mid-bar', () => {
    const [first, ...others] = VALLEY.tracks.map(({ track }) => generated.tracks[track]);
    for (const other of others) expect(other).toEqual(first);
  });
});
