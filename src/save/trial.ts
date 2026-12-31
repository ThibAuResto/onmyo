import { CLIMAX_IDS } from '../../data/climax';
import type { SpeciesId } from '../../data/combat/creatures';
import { CAPTURE_RULES } from '../../data/combat/capture';
import { BED } from '../../data/story';
import { bondOf } from '../core/combat/capture';
import { MemoryStore } from '../core/save/SaveStore';
import { Saves } from '../core/save/Saves';
import { Progress } from '../progress/installProgress';
import { parseGameSave, snapshotGame, type GameSave } from './gameSave';

/** Who the trial's player has caught: tamed, but for the last three. */
const CAUGHT = [
  'oboroga',
  'taruhi',
  'hamatsu',
  'hayute',
  'yudaki',
  'okuro',
  'madeka',
  'obiko',
] as const satisfies readonly SpeciesId[];
const BOUND = 3;

/** `?trial=vigil`: a game to try the vigil with, apart from the player's own (#495). */
export function isTrial(search: string): boolean {
  return new URLSearchParams(search).get('trial') === 'vigil';
}

/** A game at the start of year 6, five years behind it. */
export function trialGame(): Progress {
  const progress = new Progress();
  progress.join('ardemont');
  progress.learn(['tame', 'bind', 'heal', 'reveal', 'light', 'shield', 'untie']);
  CAUGHT.forEach((species, i) => {
    const method = i < CAUGHT.length - BOUND ? 'tame' : 'bind';
    progress.record(bondOf(species, method, CAPTURE_RULES));
  });
  for (const climax of CLIMAX_IDS) {
    progress.endClimax(climax, 'soothed');
    progress.nextYear();
  }
  return progress;
}

/** The trial's saves, in this page's memory only: a reload starts it over. */
export async function trialSaves(): Promise<Saves<GameSave>> {
  const store = new MemoryStore();
  const first = await Saves.open(store, parseGameSave);
  await first.write(snapshotGame(trialGame(), BED, new Date()));
  return Saves.open(store, parseGameSave);
}
