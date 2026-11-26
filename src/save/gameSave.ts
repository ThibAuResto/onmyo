import { isClimaxId, type ClimaxId } from '../../data/climax';
import { MORALE_LIMIT } from '../../data/combat/capture';
import { isSpeciesId, type SpeciesId } from '../../data/combat/creatures';
import { isDuelId, type DuelId } from '../../data/duels';
import { LESSONS } from '../../data/lessons';
import { isHouseId, LEGACY_HOUSE, shikiOf, type HouseId } from '../../data/houses';
import { hasSpawn, isZoneKey, type ZoneKey } from '../../data/maps/zones';
import {
  fromFileText,
  parseSave,
  snapshot,
  type Place,
  type SaveCatalog,
  type SaveData,
} from '../core/save/saveFormat';
import type { Progress } from '../progress/installProgress';

/** The save format (core/save) bound to this game's zones, species, houses, duels and climaxes. */
export type GameSave = SaveData<ZoneKey, SpeciesId, HouseId, DuelId, ClimaxId>;
export type GamePlace = Place<ZoneKey>;

export const CATALOG: SaveCatalog<ZoneKey, SpeciesId, HouseId, DuelId, ClimaxId> = {
  moraleLimit: MORALE_LIMIT,
  isZone: isZoneKey,
  hasSpawn,
  isSpecies: isSpeciesId,
  isHouse: isHouseId,
  shikiOf,
  isDuel: isDuelId,
  isClimax: isClimaxId,
  migrations: {
    // Version 1 came before the ceremony: those games were played with Kawaro, of Sagemer.
    1: (old) => ({ ...old, version: 2, house: LEGACY_HOUSE, shiki: shikiOf(LEGACY_HOUSE) }),
    // Version 2 came before the rival's duel: none was won yet.
    2: (old) => ({ ...old, version: 3, duels: [] }),
    // Version 3 came before the first lesson: those games had both capture spells from the start.
    3: (old) => ({ ...old, version: 4, spells: [...LESSONS.captureYear1.teaches] }),
    // Version 4 came before wild creatures fled (#115): none was hurt.
    4: (old) => ({ ...old, version: 5, wilds: [] }),
    // Version 5 came before the year's exam (#118): those games were all in year 1.
    5: (old) => ({ ...old, version: 6, year: 1 }),
    // Version 6 came before the climax of year 1 (#188): none was over yet.
    6: (old) => ({ ...old, version: 7, climaxes: [] }),
    // Version 7 forgot the captures (#174): those creatures stood again, and stand once more.
    7: (old) => ({ ...old, version: 8, captured: [] }),
  },
};

export function parseGameSave(raw: unknown): GameSave {
  return parseSave(raw, CATALOG);
}

export function gameSaveFromFile(text: string): GameSave {
  return fromFileText(text, CATALOG);
}

/**
 * The game as it is now: where the player stands, the morale, every bond, the
 * house and the shiki, the duels won, the spells known, the hurt wild creatures,
 * the school year, the climaxes ended, the wild creatures captured.
 */
export function snapshotGame(progress: Progress, place: GamePlace, now: Date): GameSave {
  const { bonds, house, shiki, duels, spells, year, climaxes } = progress;
  return snapshot(
    {
      morale: progress.morale.value,
      bonds,
      house,
      shiki,
      duels,
      spells,
      wilds: progress.hurtWilds,
      year,
      climaxes,
      captured: progress.capturedWilds,
    },
    place,
    now,
  );
}
