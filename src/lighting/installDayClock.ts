import Phaser from 'phaser';
import { DAY_LENGTH_SECONDS, START_HOUR } from '../../data/lighting';
import { DayClock } from '../core/lighting/dayCycle';

const REGISTRY_KEY = 'dayClock';

/**
 * One clock for the whole game: time keeps flowing through zone changes and
 * dialogues. It runs on the loop's delta, so at any frame rate.
 */
export function installDayClock(game: Phaser.Game): void {
  const clock = new DayClock({ dayLengthSeconds: DAY_LENGTH_SECONDS, startHour: START_HOUR });
  game.events.on(Phaser.Core.Events.PRE_STEP, (_time: number, delta: number) => {
    clock.update(delta / 1000);
  });
  game.registry.set(REGISTRY_KEY, clock);
}

export function dayClockOf(owner: { readonly registry: Phaser.Data.DataManager }): DayClock {
  const clock: unknown = owner.registry.get(REGISTRY_KEY);
  if (!(clock instanceof DayClock)) {
    throw new Error('Day clock missing: call installDayClock(game) first');
  }
  return clock;
}
