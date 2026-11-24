import { SPECIES, type SpeciesId } from './combat/creatures';

/** A house (« confrérie », GAME_DESIGN.md §4.1): its name and the species of its guardian and shiki. */
export interface HouseDef {
  /** The same in every language (§4.1): not a text key. */
  readonly name: string;
  /** The guardian's species: the shiki the player gets is its young. */
  readonly species: SpeciesId;
}

/** The 3 houses. Their names are provisional (§4.1). */
export const HOUSES = {
  ardemont: { name: 'Ardemont', species: 'aobi' },
  sagemer: { name: 'Sagemer', species: 'kawaro' },
  sylvegarde: { name: 'Sylvegarde', species: 'takoro' },
} as const satisfies Record<string, HouseDef>;

export type HouseId = keyof typeof HOUSES;

export const HOUSE_IDS = Object.keys(HOUSES) as HouseId[];

export function isHouseId(value: string): value is HouseId {
  return Object.hasOwn(HOUSES, value);
}

/** The shiki a house's guardian hands over. */
export function shikiOf(house: HouseId): SpeciesId {
  return HOUSES[house].species;
}

/** Each house's type: its species' type. */
export const HOUSE_TYPES = Object.fromEntries(
  HOUSE_IDS.map((house) => [house, SPECIES[shikiOf(house)].type]),
) as Record<HouseId, string>;

/**
 * The house a save from before the ceremony joins (save version 1): those
 * games were played with Kawaro, Sagemer's shiki.
 */
export const LEGACY_HOUSE: HouseId = 'sagemer';
