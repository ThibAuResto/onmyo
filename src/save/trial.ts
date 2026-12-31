import { climaxesOf } from '../../data/climax';
import { YEAR_6_BEATS } from '../../data/year6';
import type { SpeciesId } from '../../data/combat/creatures';
import { CAPTURE_RULES } from '../../data/combat/capture';
import type { HouseId } from '../../data/houses';
import { BED } from '../../data/story';
import { bondOf } from '../core/combat/capture';
import { MemoryStore } from '../core/save/SaveStore';
import { Saves } from '../core/save/Saves';
import { Progress } from '../progress/installProgress';
import { parseGameSave, snapshotGame, type GameSave } from './gameSave';

/** Who the trial's player has caught: tamed, but for the last ones. */
const CAUGHT = [
  'oboroga',
  'taruhi',
  'hamatsu',
  'hayute',
  'yudaki',
  'okuro',
  'madeka',
  'obiko',
  // Of that year: the days before the first night ask for one.
  'ikunagi',
] as const satisfies readonly SpeciesId[];
const BOUND = 4;
/**
 * What can be tried apart from the player's own games: `?trial=vigil` (#495), and
 * `?trial=machiyoi`, the one who asks, as soon as the game opens (#545).
 */
const TRIAL_YEARS = { vigil: 6, machiyoi: 7 } as const;
/** Where the game keeps which one it is. */
export const TRIAL_KEY = 'trial';
export type Trial = keyof typeof TRIAL_YEARS;

export function trialIn(search: string): Trial | null {
  const asked = new URLSearchParams(search).get('trial');
  return asked === 'vigil' || asked === 'machiyoi' ? asked : null;
}

/** A game of year 6 on the day of its first vigil, all that comes before it behind; or of the last year. */
export function trialGame(house: HouseId = 'ardemont', trial: Trial = 'vigil'): Progress {
  const progress = new Progress();
  progress.join(house);
  progress.learn(['tame', 'bind', 'heal', 'reveal', 'light', 'shield', 'untie', 'slow']);
  CAUGHT.forEach((species, i) => {
    const method = i < CAUGHT.length - BOUND ? 'tame' : 'bind';
    progress.record(bondOf(species, method, CAPTURE_RULES));
  });
  while (progress.year < TRIAL_YEARS[trial]) {
    for (const climax of climaxesOf(progress.year)) progress.endClimax(climax, 'soothed');
    progress.nextYear();
  }
  if (trial !== 'vigil') return progress;
  // The days before the first night are behind.
  const lived = YEAR_6_BEATS.slice(0, YEAR_6_BEATS.indexOf('y6Posted1'));
  // One wish only: the others were not written.
  for (const beat of lived)
    if (beat !== 'y6WishTogether' && beat !== 'y6WishBlank') progress.live(beat);
  return progress;
}

/** The trial's saves, in this page's memory only: a reload starts it over. */
export async function trialSaves(trial: Trial = 'vigil'): Promise<Saves<GameSave>> {
  const store = new MemoryStore();
  const first = await Saves.open(store, parseGameSave);
  await first.write(snapshotGame(trialGame('ardemont', trial), BED, new Date()));
  return Saves.open(store, parseGameSave);
}
