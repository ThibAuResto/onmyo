import { describe, expect, it } from 'vitest';
import { Progress } from '../progress/installProgress';
import { homeName, homeOf } from './whereabouts';

describe('where a creature lives (#599)', () => {
  it('is where most of them are', () => {
    expect(homeOf('hayute', new Progress())).toBe('woods');
    expect(homeName('hanobu', new Progress())).toBe('story.place.valley');
  });

  it('is where one is left, once the others are captured', () => {
    const progress = new Progress();
    for (const name of ['hayute-grove', 'hayute-meadow', 'hayute-clearing'])
      progress.wilds.capture('woods', name);
    expect(homeOf('hayute', progress)).toBe('outdoor');
    progress.wilds.capture('outdoor', 'hayute');
    expect(homeOf('hayute', progress)).not.toBeNull();
  });

  it('is nowhere before the story brings it', () => {
    const progress = new Progress();
    expect(homeOf('usukemu', progress)).toBeNull();
  });
});
