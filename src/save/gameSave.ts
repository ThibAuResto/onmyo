import { MORALE_LIMIT } from '../../data/combat/capture';
import { isSpeciesId, type SpeciesId } from '../../data/combat/creatures';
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

/** The save format (core/save) bound to this game's zones, species and houses. */
export type GameSave = SaveData<ZoneKey, SpeciesId, HouseId>;
export type GamePlace = Place<ZoneKey>;

export const CATALOG: SaveCatalog<ZoneKey, SpeciesId, HouseId> = {
  moraleLimit: MORALE_LIMIT,
  isZone: isZoneKey,
  hasSpawn,
  isSpecies: isSpeciesId,
  isHouse: isHouseId,
  shikiOf,
  migrations: {
    // Version 1 came before the ceremony: those games were played with Kawaro, of Sagemer.
    1: (old) => ({ ...old, version: 2, house: LEGACY_HOUSE, shiki: shikiOf(LEGACY_HOUSE) }),
  },
};

export function parseGameSave(raw: unknown): GameSave {
  return parseSave(raw, CATALOG);
}

export function gameSaveFromFile(text: string): GameSave {
  return fromFileText(text, CATALOG);
}

/** The game as it is now: where the player stands, the morale, every bond, the house and the shiki. */
export function snapshotGame(progress: Progress, place: GamePlace, now: Date): GameSave {
  const { bonds, house, shiki } = progress;
  return snapshot({ morale: progress.morale.value, bonds, house, shiki }, place, now);
}
