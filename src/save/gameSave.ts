import { sheetSince } from '../../data/characters';
import { isClimaxId, type ClimaxId } from '../../data/climax';
import { MORALE_LIMIT } from '../../data/combat/capture';
import { isSpeciesId, SPECIES, TEAM_SIZE, type SpeciesId } from '../../data/combat/creatures';
import { isDuelId, type DuelId } from '../../data/duels';
import { EXAMS } from '../../data/exams';
import { LESSONS } from '../../data/lessons';
import { isHouseId, LEGACY_HOUSE, shikiOf, type HouseId } from '../../data/houses';
import { hasSpawn, isZoneKey, zoneSince, type ZoneKey } from '../../data/maps/zones';
import {
  fromFileText,
  parseSave,
  snapshot,
  type Place,
  type SaveCatalog,
  type SaveData,
} from '../core/save/saveFormat';
import { beatSince, isBeatId, type BeatId } from '../../data/story';
import { DEFAULT_AVATAR } from '../../data/player';
import { avatarOf } from '../core/ui/avatar';
import { firstOf } from '../core/combat/team';
import { NO_VIGIL } from '../core/vigil/vigil';
import type { Progress } from '../progress/installProgress';

/** The save format (core/save) bound to this game's zones, species, houses, duels and climaxes. */
export type GameSave = SaveData<ZoneKey, SpeciesId, HouseId, DuelId, ClimaxId, BeatId>;
export type GamePlace = Place<ZoneKey>;

const CATALOG: SaveCatalog<ZoneKey, SpeciesId, HouseId, DuelId, ClimaxId, BeatId> = {
  moraleLimit: MORALE_LIMIT,
  isZone: isZoneKey,
  hasSpawn,
  isSpecies: isSpeciesId,
  isHouse: isHouseId,
  shikiOf,
  isDuel: isDuelId,
  isClimax: isClimaxId,
  isBeat: isBeatId,
  zoneSince,
  speciesSince: (species) => sheetSince(SPECIES[species].sheet),
  beatSince,
  isAvatar: (value) => avatarOf(value) !== null,
  teamBonds: TEAM_SIZE - 1,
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
    // Version 7 forgot the captures (#174). Its only wild creatures stood
    // outdoors, one per species, named after it: a bond of that species marks it captured.
    7: (old) => ({ ...old, version: 8, captured: capturedBefore174(old['bonds']) }),
    // Version 8 came before the nights of year 1 (#220): the steps skip them once the climax is over.
    // One still at the ceremony has come up from the port already.
    8: (old) => ({
      ...old,
      version: 9,
      beats: old['house'] === null ? ['landed', 'metRen'] : [],
    }),
    // Version 9 came before the walled garden (#219): the shiki and the first bonds fought.
    9: (old) => ({
      ...old,
      version: 10,
      team: firstOf(Array.isArray(old['bonds']) ? old['bonds'].length : 0, TEAM_SIZE),
    }),
    // Version 10 came before the player's character (#220): everyone looked the same.
    10: (old) => ({ ...old, version: 11, avatar: DEFAULT_AVATAR }),
    // Up to version 11, year 1 ended in a closed room (#118): year 2 begins off the boat (#291).
    11: (old) => ({ ...old, version: 12, place: placeAfterYear1(old['place']) }),
    // Version 12 came before the nights of year 6 (#495): nobody was at a post.
    12: (old) => ({ ...old, version: 13, vigil: NO_VIGIL }),
  },
};

/** Where a game stands since year 2 exists: whoever waited in the summer room lands at the port. */
function placeAfterYear1(place: unknown): unknown {
  const waited =
    typeof place === 'object' &&
    place !== null &&
    (place as Record<string, unknown>)['zone'] === 'summer';
  return waited ? { ...EXAMS.year1.arrival } : place;
}

/** The wild creatures of the maps up to save version 7: zone outdoor, named after their species. */
const WILDS_BEFORE_174: readonly string[] = ['hayute', 'iwabe'];

/** The captures a version 7 save implies: each wild species it holds a bond of, once. */
function capturedBefore174(bonds: unknown): { zone: 'outdoor'; name: string }[] {
  if (!Array.isArray(bonds)) return [];
  const species = new Set(
    bonds.map((bond: unknown) =>
      typeof bond === 'object' && bond !== null
        ? (bond as Record<string, unknown>)['species']
        : null,
    ),
  );
  return WILDS_BEFORE_174.filter((name) => species.has(name)).map((name) => ({
    zone: 'outdoor',
    name,
  }));
}

export function parseGameSave(raw: unknown): GameSave {
  return parseSave(raw, CATALOG);
}

export function gameSaveFromFile(text: string): GameSave {
  return fromFileText(text, CATALOG);
}

/**
 * The game as it is now: where the player stands, the morale, every bond, the
 * house and the shiki, the duels won, the spells known, the hurt wild creatures,
 * the school year, the climaxes ended, the wild creatures captured, the beats of the story, the team, the player's character, who watches over the posts.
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
      beats: progress.beats,
      team: progress.team,
      avatar: progress.avatar,
      vigil: progress.vigil,
    },
    place,
    now,
  );
}
