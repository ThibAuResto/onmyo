import { MORALE_LIMIT } from '../../data/combat/capture';
import { isSpeciesId, type SpeciesId } from '../../data/combat/creatures';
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

/** The save format (core/save) bound to this game's zones and species. */
export type GameSave = SaveData<ZoneKey, SpeciesId>;
export type GamePlace = Place<ZoneKey>;

export const CATALOG: SaveCatalog<ZoneKey, SpeciesId> = {
  moraleLimit: MORALE_LIMIT,
  isZone: isZoneKey,
  hasSpawn,
  isSpecies: isSpeciesId,
};

export function parseGameSave(raw: unknown): GameSave {
  return parseSave(raw, CATALOG);
}

export function gameSaveFromFile(text: string): GameSave {
  return fromFileText(text, CATALOG);
}

/** The game as it is now: where the player stands, the morale and every bond. */
export function snapshotGame(progress: Progress, place: GamePlace, now: Date): GameSave {
  return snapshot({ morale: progress.morale.value, bonds: progress.bonds }, place, now);
}
