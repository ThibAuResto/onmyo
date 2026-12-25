import { describe, expect, it } from 'vitest';
import { SPEED } from '../../../data/gait';
import { LEAD } from '../../../data/lead';
import { LIGHT } from '../../../data/light';
import { Follower } from '../movement/Follower';
import { GridMover } from '../movement/GridMover';
import { frameTiles } from '../movement/Walker';
import { ledBy, type Led } from './lead';

const FRAME_MS = 1000 / 60;

/** Walks down for `tiles`, at that speed, waiting whenever she frets if `waits`: the worst that came of it. */
function lead(speed: number, tiles: number, waits: boolean): Led {
  let worst: Led = 'near';
  const mio = new Follower({ tileX: 0, tileY: -2 });
  const shiki = new Follower({ tileX: 0, tileY: -1, onStepStart: (from) => mio.follow(from) });
  const player = new GridMover({
    tileX: 0,
    tileY: 0,
    isBlocked: () => false,
    onStepStart: (from) => shiki.follow(from),
  });
  let resting = false;
  for (let frame = 0; frame < 60 * 120 && player.tile.y < tiles; frame++) {
    const now = ledBy(player.position, mio.position, LEAD);
    if (now === 'lost') return 'lost';
    if (now === 'frets') worst = 'frets';
    // Off again once she is right behind.
    resting = waits && (now === 'frets' || (resting && mio.moving));
    const step = frameTiles(FRAME_MS, speed);
    player.update(step, resting ? null : 'down');
    shiki.update(step);
    mio.update(frameTiles(FRAME_MS, LEAD.pace));
  }
  expect(player.tile.y).toBe(tiles);
  return worst;
}

describe('Mio, led through the mist', () => {
  it('is near, then frets, then is lost, as the player goes away', () => {
    const at = (y: number): Led => ledBy({ x: 0, y }, { x: 0, y: 0 }, LEAD);
    expect(at(2)).toBe('near');
    expect(at(LEAD.frets)).toBe('near');
    expect(at(LEAD.frets + 0.1)).toBe('frets');
    expect(at(LEAD.lost)).toBe('frets');
    expect(at(LEAD.lost + 0.1)).toBe('lost');
  });

  it('frets at the edge of the light', () => {
    expect(Math.abs(LEAD.frets - LIGHT.clears)).toBeLessThan(0.5);
  });

  it('gets there with one who waits for her', () => {
    expect(lead(SPEED.walk, 37, true)).toBe('frets');
  });

  it('is lost by one who runs, or walks on without a look back', () => {
    expect(lead(SPEED.run, 37, false)).toBe('lost');
    expect(lead(SPEED.walk, 37, false)).toBe('lost');
  });

  it('leaves time to stop once she frets, even at a run', () => {
    const seconds = (LEAD.lost - LEAD.frets) / (SPEED.run - LEAD.pace);
    expect(seconds).toBeGreaterThanOrEqual(0.5);
  });
});
