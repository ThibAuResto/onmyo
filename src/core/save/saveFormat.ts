import { POST_IDS, type PostId, type Vigil } from '../vigil/vigil';
import type { Bond, CaptureMethod, SpellId, StoryEnding } from '../combat/model';

/**
 * Bump it when the format changes, and give the catalog the step from the old
 * one. Version 2 adds the house and the shiki (#110), version 3 the duels won (#117),
 * version 4 the capture spells known (#60), version 5 the hurt wild creatures (#115),
 * version 6 the school year (#118), version 7 the story encounters ended (#188),
 * version 8 the captured wild creatures (#174), version 9 the beats of the story (#220),
 * version 10 the team picked among the bonds (#219), version 11 the player's name and look (#220), version 12 drops the room year 2
 * waited in (#291), version 13 adds who watches over which post in year 6 (#495).
 */
export const SAVE_VERSION = 13;

/** The school years: 1 to 7 (GAME_DESIGN.md §3.1). */
export const LAST_YEAR = 7;

/** What the format checks a save against: the game's own data, passed in. */
export interface SaveCatalog<
  Zone extends string,
  Species extends string,
  House extends string = string,
  Duel extends string = string,
  Climax extends string = string,
  Beat extends string = string,
> {
  /** The morale gauge runs from -moraleLimit to +moraleLimit. */
  readonly moraleLimit: number;
  isZone(value: string): value is Zone;
  /** True if the zone's map has a spawn point by that name. */
  hasSpawn(zone: Zone, spawn: string): boolean;
  isSpecies(value: string): value is Species;
  isHouse(value: string): value is House;
  /** The shiki a house's guardian hands over: a save's shiki must match its house. */
  shikiOf(house: House): Species;
  isDuel(value: string): value is Duel;
  isClimax(value: string): value is Climax;
  isBeat(value: string): value is Beat;
  /** The first school year a game may stand in that zone, hold that creature, have lived that beat. */
  zoneSince(zone: Zone): number;
  speciesSince(species: Species): number;
  beatSince(beat: Beat): number;
  /** A name and a look the game can show. */
  isAvatar(value: SavedAvatar): boolean;
  /** How many bonds a team holds, beside the shiki. */
  readonly teamBonds: number;
  /** How each older version comes up to this one: the game knows what an old save lacks. */
  readonly migrations: Migrations;
}

/** The player's own character: its name, its silhouette, its outfit. */
interface SavedAvatar {
  readonly name: string;
  readonly look: string;
  readonly outfit: string;
}

/** Where the player comes back: a zone and the spawn point they entered it by. */
export interface Place<Zone extends string = string> {
  readonly zone: Zone;
  readonly spawn: string;
}

/** A captured creature, its species known to the game. */
export type SavedBond<Species extends string = string> = Omit<Bond, 'species'> & {
  readonly species: Species;
};

/**
 * A wild creature still hurt from a fight (#115): its zone, its name in the
 * map, its species (its full HP), its HP now and its hideout, or null at its
 * usual place. HP may have fractions: it heals a little every frame.
 */
export interface SavedWild<Zone extends string = string, Species extends string = string> {
  readonly zone: Zone;
  readonly name: string;
  readonly species: Species;
  readonly hp: number;
  readonly hideout: string | null;
}

/** A captured wild creature (#174): its zone and its name in the map. It never stands there again. */
export interface SavedCapture<Zone extends string = string> {
  readonly zone: Zone;
  readonly name: string;
}

/** A story encounter ended (#188): which one, and how, soothed or repelled. */
export interface SavedClimax<Climax extends string = string> {
  readonly id: Climax;
  readonly ending: StoryEnding;
}

/** One saved game, as stored in a slot or in an exported file (GAME_DESIGN.md §10.5). */
export interface SaveData<
  Zone extends string = string,
  Species extends string = string,
  House extends string = string,
  Duel extends string = string,
  Climax extends string = string,
  Beat extends string = string,
> {
  readonly version: typeof SAVE_VERSION;
  /** ISO date of the save. */
  readonly savedAt: string;
  readonly place: Place<Zone>;
  readonly morale: number;
  readonly bonds: readonly SavedBond<Species>[];
  /** The house the player joined at the ceremony, or null before it. */
  readonly house: House | null;
  /** The shiki its guardian handed over; null exactly when the house is. */
  readonly shiki: Species | null;
  /** The duels won, each once, in the order they were won. */
  readonly duels: readonly Duel[];
  /** The spells learned in class, each once, in the order they were learned. */
  readonly spells: readonly SpellId[];
  /** The wild creatures still hurt, in no particular order. */
  readonly wilds: readonly SavedWild<Zone, Species>[];
  /** The school year, 1 to 7: it moves on after each year's exam (docs/story.md). */
  readonly year: number;
  /** The story encounters ended, each once, in the order they were ended. */
  readonly climaxes: readonly SavedClimax<Climax>[];
  /** The wild creatures captured, each once, in the order they were captured. */
  readonly captured: readonly SavedCapture<Zone>[];
  /** The moments of the story lived that nothing else tells, each once, in order (#220). */
  readonly beats: readonly Beat[];
  /** The bonds in the team, by their place in `bonds`; the shiki is always there, and not listed. */
  readonly team: readonly number[];
  readonly avatar: SavedAvatar;
  /** Who watches where, by their place in `bonds`: nobody before year 6. */
  readonly vigil: Vigil;
}

/** What the player has done, as a save keeps it (the place apart). */
export interface SavedState<
  Species extends string,
  House extends string,
  Duel extends string,
  Zone extends string = string,
  Climax extends string = string,
  Beat extends string = string,
> {
  readonly morale: number;
  readonly bonds: readonly SavedBond<Species>[];
  readonly house: House | null;
  readonly shiki: Species | null;
  readonly duels: readonly Duel[];
  readonly spells: readonly SpellId[];
  readonly wilds: readonly SavedWild<Zone, Species>[];
  readonly year: number;
  readonly climaxes: readonly SavedClimax<Climax>[];
  readonly captured: readonly SavedCapture<Zone>[];
  /** The moments of the story lived that nothing else tells, each once, in order (#220). */
  readonly beats: readonly Beat[];
  readonly team: readonly number[];
  readonly avatar: SavedAvatar;
  readonly vigil: Vigil;
}

/** Why a save cannot be read: corrupt or tampered with, or from a newer game. */
export type SaveFault = 'damaged' | 'newer';

/** A save that cannot be read: corrupt, tampered with, or from a newer game. */
export class SaveError extends Error {
  override readonly name = 'SaveError';

  constructor(
    message: string,
    readonly fault: SaveFault = 'damaged',
  ) {
    super(message);
  }
}

type Raw = Record<string, unknown>;

/** Turns a save of version n into version n + 1, by n. */
export type Migrations = Readonly<Record<number, (old: Raw) => Raw>>;

const METHODS: readonly CaptureMethod[] = ['tame', 'bind'];
const SPELL_IDS: readonly SpellId[] = [
  ...METHODS,
  'heal',
  'reveal',
  'light',
  'shield',
  'untie',
  'slow',
];
const ENDINGS: readonly StoryEnding[] = ['soothed', 'repelled'];

/** What to save right now: a copy, so later play does not change it. */
export function snapshot<
  Zone extends string,
  Species extends string,
  House extends string,
  Duel extends string,
  Climax extends string,
  Beat extends string,
>(
  state: SavedState<Species, House, Duel, Zone, Climax, Beat>,
  place: Place<Zone>,
  now: Date,
): SaveData<Zone, Species, House, Duel, Climax, Beat> {
  return {
    version: SAVE_VERSION,
    savedAt: now.toISOString(),
    place: { zone: place.zone, spawn: place.spawn },
    morale: state.morale,
    bonds: state.bonds.map((bond) => ({ ...bond })),
    house: state.house,
    shiki: state.shiki,
    duels: [...state.duels],
    spells: [...state.spells],
    wilds: state.wilds.map((wild) => ({ ...wild })),
    year: state.year,
    climaxes: state.climaxes.map((climax) => ({ ...climax })),
    captured: state.captured.map((wild) => ({ ...wild })),
    beats: [...state.beats],
    team: [...state.team],
    avatar: { ...state.avatar },
    vigil: state.vigil,
  };
}

/** Brings an old save up to `version`, one step at a time. */
export function migrate(raw: Raw, version: number, steps: Migrations): Raw {
  let current = raw;
  while (current['version'] !== version) {
    const from = current['version'];
    const step = typeof from === 'number' ? steps[from] : undefined;
    if (typeof from !== 'number' || step === undefined) {
      throw new SaveError(`No migration from save version ${String(from)}`);
    }
    current = step(current);
    // Each step moves exactly one version up: a step that forgets would loop forever.
    if (current['version'] !== from + 1) {
      throw new Error(`Migration from version ${from} must give version ${from + 1}`);
    }
  }
  return current;
}

/**
 * Reads a save from anywhere (the database, an imported file): migrates it,
 * then checks every field against the catalog. Throws SaveError rather than
 * letting bad data in.
 */
export function parseSave<
  Zone extends string,
  Species extends string,
  House extends string,
  Duel extends string,
  Climax extends string,
  Beat extends string,
>(
  raw: unknown,
  catalog: SaveCatalog<Zone, Species, House, Duel, Climax, Beat>,
): SaveData<Zone, Species, House, Duel, Climax, Beat> {
  if (!isRecord(raw)) throw new SaveError('A save is an object');
  const version = raw['version'];
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) {
    throw new SaveError('A save has a version');
  }
  if (version > SAVE_VERSION) {
    throw new SaveError(`Save version ${version} is from a newer game`, 'newer');
  }
  const save = migrate(raw, SAVE_VERSION, catalog.migrations);

  const {
    savedAt,
    place,
    morale,
    bonds,
    house,
    shiki,
    duels,
    spells,
    wilds,
    year,
    climaxes,
    captured,
    beats,
    team,
    avatar,
    vigil,
  } = save;
  if (typeof year !== 'number' || !Number.isInteger(year) || year < 1 || year > LAST_YEAR) {
    throw new SaveError(`A save has a school year, 1 to ${LAST_YEAR}`);
  }
  if (typeof savedAt !== 'string' || Number.isNaN(Date.parse(savedAt))) {
    throw new SaveError('A save has a date');
  }
  if (
    typeof morale !== 'number' ||
    !Number.isFinite(morale) ||
    Math.abs(morale) > catalog.moraleLimit
  ) {
    throw new SaveError('A save has a morale within the gauge');
  }
  if (!Array.isArray(bonds)) throw new SaveError('A save has a list of bonds');
  const read: SaveData<Zone, Species, House, Duel, Climax, Beat> = {
    version: SAVE_VERSION,
    savedAt,
    place: parsePlace(place, catalog),
    morale,
    bonds: bonds.map((bond) => parseBond(bond, catalog)),
    ...parseHouse(house, shiki, catalog),
    duels: parseDuels(duels, catalog),
    spells: parseSpells(spells),
    wilds: parseWilds(wilds, catalog),
    year,
    climaxes: parseClimaxes(climaxes, catalog),
    captured: parseCaptured(captured, catalog),
    beats: parseBeats(beats, catalog),
    team: parseTeam(team, bonds.length, catalog.teamBonds),
    avatar: parseAvatar(avatar, catalog),
    vigil: parseVigil(vigil, bonds.length),
  };
  checkYear(read, catalog);
  return read;
}

/**
 * Each field may be fine and the whole impossible (#590): a game only loads the
 * drawings of its school year, so what comes later would stop it dead.
 */
function checkYear<Zone extends string, Species extends string, Beat extends string>(
  {
    year,
    house,
    place,
    bonds,
    beats,
  }: Pick<
    SaveData<Zone, Species, string, string, string, Beat>,
    'year' | 'house' | 'place' | 'bonds' | 'beats'
  >,
  catalog: Pick<
    SaveCatalog<Zone, Species, string, string, string, Beat>,
    'zoneSince' | 'speciesSince' | 'beatSince'
  >,
): void {
  if (year > 1 && house === null) throw new SaveError('A save past year 1 has a house');
  if (catalog.zoneSince(place.zone) > year) {
    throw new SaveError(`Nobody is in zone "${place.zone}" in year ${year}`);
  }
  const bond = bonds.find(({ species }) => catalog.speciesSince(species) > year);
  if (bond !== undefined) throw new SaveError(`Nobody has met "${bond.species}" in year ${year}`);
  const beat = beats.find((lived) => catalog.beatSince(lived) > year);
  if (beat !== undefined) throw new SaveError(`Nobody has lived "${beat}" in year ${year}`);
}

/** The player's character: a name and a look the game knows. */
function parseAvatar(
  raw: unknown,
  catalog: Pick<SaveCatalog<string, string>, 'isAvatar'>,
): SavedAvatar {
  if (!isRecord(raw)) throw new SaveError('A save has a player');
  const { name, look, outfit } = raw;
  if (typeof name !== 'string' || typeof look !== 'string' || typeof outfit !== 'string') {
    throw new SaveError('A player has a name, a look and an outfit');
  }
  const avatar = { name, look, outfit };
  if (!catalog.isAvatar(avatar)) throw new SaveError('A player has a known name and look');
  return avatar;
}

/**
 * The captured wild creatures: each once. One of a zone the game no longer
 * has is dropped, not the whole save: there is nowhere for it to stand anyway.
 */
function parseCaptured<Zone extends string>(
  raw: unknown,
  catalog: SaveCatalog<Zone, string>,
): SavedCapture<Zone>[] {
  if (!Array.isArray(raw)) throw new SaveError('A save has a list of captured wild creatures');
  const seen = new Set<string>();
  return raw.flatMap((item: unknown): SavedCapture<Zone>[] => {
    if (!isRecord(item)) throw new SaveError('A captured wild creature is an object');
    const { zone, name } = item;
    if (typeof name !== 'string' || name === '') throw new SaveError('A wild creature has a name');
    if (typeof zone !== 'string') throw new SaveError('A wild creature has a zone');
    const key = JSON.stringify([zone, name]);
    if (seen.has(key)) throw new SaveError(`Wild creature "${name}" is captured twice`);
    seen.add(key);
    return catalog.isZone(zone) ? [{ zone, name }] : [];
  });
}

/**
 * The hurt wild creatures: each once. One of a zone the game no longer has is
 * dropped, not the whole save: it would only be back at full HP.
 */
function parseWilds<Zone extends string, Species extends string>(
  raw: unknown,
  catalog: SaveCatalog<Zone, Species>,
): SavedWild<Zone, Species>[] {
  if (!Array.isArray(raw)) throw new SaveError('A save has a list of hurt wild creatures');
  const seen = new Set<string>();
  return raw.flatMap((item: unknown): SavedWild<Zone, Species>[] => {
    if (!isRecord(item)) throw new SaveError('A hurt wild creature is an object');
    const { zone, name, species, hp, hideout } = item;
    if (typeof name !== 'string' || name === '') throw new SaveError('A wild creature has a name');
    if (typeof species !== 'string' || !catalog.isSpecies(species)) {
      throw new SaveError('A wild creature has a known species');
    }
    if (typeof hp !== 'number' || !Number.isFinite(hp) || hp <= 0) {
      throw new SaveError('A hurt wild creature has HP above 0');
    }
    if (hideout !== null && typeof hideout !== 'string') {
      throw new SaveError('A wild creature hides somewhere, or at its usual place');
    }
    if (typeof zone !== 'string') throw new SaveError('A wild creature has a zone');
    const key = JSON.stringify([zone, name]);
    if (seen.has(key)) throw new SaveError(`Wild creature "${name}" is saved twice`);
    seen.add(key);
    if (!catalog.isZone(zone)) return [];
    return [{ zone, name, species, hp, hideout }];
  });
}

/** The spells known: known ones, each once. */
function parseSpells(raw: unknown): SpellId[] {
  if (!Array.isArray(raw)) throw new SaveError('A save has a list of spells known');
  const spells = raw.map((spell: unknown) => {
    const known = SPELL_IDS.find((m) => m === spell);
    if (known === undefined) throw new SaveError('A save names known spells');
    return known;
  });
  if (new Set(spells).size !== spells.length) throw new SaveError('A spell is learned only once');
  return spells;
}

/** The duels won: known ones, each once. */
function parseDuels<Duel extends string>(
  raw: unknown,
  catalog: SaveCatalog<string, string, string, Duel>,
): Duel[] {
  if (!Array.isArray(raw)) throw new SaveError('A save has a list of duels won');
  const duels = raw.map((duel: unknown) => {
    if (typeof duel !== 'string' || !catalog.isDuel(duel)) {
      throw new SaveError('A save names known duels');
    }
    return duel;
  });
  if (new Set(duels).size !== duels.length) throw new SaveError('A duel is won only once');
  return duels;
}

/** The bonds in the team: each once, among those the save holds, no more than fit. */
function parseTeam(raw: unknown, bonds: number, most: number): number[] {
  if (!Array.isArray(raw) || raw.length > most) throw new SaveError('A save has a team that fits');
  const team = raw.map((bond: unknown) => {
    if (typeof bond !== 'number' || !Number.isInteger(bond) || bond < 0 || bond >= bonds) {
      throw new SaveError('A team is made of the bonds of the save');
    }
    return bond;
  });
  if (new Set(team).size !== team.length) throw new SaveError('A bond is in the team once');
  return team;
}

/** The posts of year 6: bonds of the save, each at one of them at most. */
function parseVigil(raw: unknown, bonds: number): Vigil {
  if (!isRecord(raw) || !isRecord(raw['posts'])) throw new SaveError('A save has its posts');
  const { posts, tired, lost } = raw;
  const at = (id: PostId): number | null => {
    const bond = (posts as Raw)[id];
    if (bond === null) return null;
    return parseTeam([bond], bonds, 1)[0] ?? null;
  };
  const read = { gate: at('gate'), wall: at('wall'), strand: at('strand') };
  const watching = POST_IDS.flatMap((id) => read[id] ?? []);
  if (new Set(watching).size !== watching.length) throw new SaveError('A bond is at one post');
  if (typeof lost !== 'number' || !Number.isInteger(lost) || lost < 0) {
    throw new SaveError('A save counts the posts that gave');
  }
  return { posts: read, tired: parseTeam(tired, bonds, bonds), lost };
}

/** The beats of the story lived: known ones, each once. An unknown one refuses the save, as for the duels. */
function parseBeats<Beat extends string>(
  raw: unknown,
  catalog: Pick<SaveCatalog<string, string, string, string, string, Beat>, 'isBeat'>,
): Beat[] {
  if (!Array.isArray(raw)) throw new SaveError('A save has a list of story beats');
  const beats = raw.map((beat: unknown) => {
    if (typeof beat !== 'string' || !catalog.isBeat(beat)) {
      throw new SaveError('A save names known story beats');
    }
    return beat;
  });
  if (new Set(beats).size !== beats.length) throw new SaveError('A story beat is lived only once');
  return beats;
}

/** The story encounters ended: known ones, each once, soothed or repelled.
 * An unknown id refuses the save, as for the duels: dropping it would bring
 * the climax back. Renaming one needs a migration.
 */
function parseClimaxes<Climax extends string>(
  raw: unknown,
  catalog: SaveCatalog<string, string, string, string, Climax>,
): SavedClimax<Climax>[] {
  if (!Array.isArray(raw)) throw new SaveError('A save has a list of story encounters ended');
  const climaxes = raw.map((item: unknown): SavedClimax<Climax> => {
    if (!isRecord(item)) throw new SaveError('A story encounter ended is an object');
    const { id, ending } = item;
    if (typeof id !== 'string' || !catalog.isClimax(id)) {
      throw new SaveError('A save names known story encounters');
    }
    const known = ENDINGS.find((e) => e === ending);
    if (known === undefined) throw new SaveError('A story encounter ended soothed or repelled');
    return { id, ending: known };
  });
  if (new Set(climaxes.map((c) => c.id)).size !== climaxes.length) {
    throw new SaveError('A story encounter ends only once');
  }
  return climaxes;
}

export function toFileText(save: SaveData): string {
  return JSON.stringify(save, null, 2);
}

export function fromFileText<
  Zone extends string,
  Species extends string,
  House extends string,
  Duel extends string,
  Climax extends string,
  Beat extends string,
>(
  text: string,
  catalog: SaveCatalog<Zone, Species, House, Duel, Climax, Beat>,
): SaveData<Zone, Species, House, Duel, Climax, Beat> {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new SaveError('A save file is JSON');
  }
  return parseSave(raw, catalog);
}

/** The house and its shiki: both null before the ceremony, else the house's own shiki. */
function parseHouse<Species extends string, House extends string>(
  house: unknown,
  shiki: unknown,
  catalog: SaveCatalog<string, Species, House>,
): { house: House | null; shiki: Species | null } {
  if (house === null && shiki === null) return { house: null, shiki: null };
  if (typeof house !== 'string' || !catalog.isHouse(house)) {
    throw new SaveError('A save has a known house, or none with no shiki');
  }
  if (typeof shiki !== 'string' || shiki !== catalog.shikiOf(house)) {
    throw new SaveError(`A save of house "${house}" has its shiki`);
  }
  return { house, shiki: catalog.shikiOf(house) };
}

function parsePlace<Zone extends string>(
  raw: unknown,
  catalog: SaveCatalog<Zone, string>,
): Place<Zone> {
  if (!isRecord(raw)) throw new SaveError('A save has a place');
  const { zone, spawn } = raw;
  if (typeof zone !== 'string' || !catalog.isZone(zone)) throw new SaveError('Unknown zone');
  if (typeof spawn !== 'string' || !catalog.hasSpawn(zone, spawn)) {
    throw new SaveError(`Zone "${zone}" has no spawn "${String(spawn)}"`);
  }
  return { zone, spawn };
}

function parseBond<Species extends string>(
  raw: unknown,
  catalog: SaveCatalog<string, Species>,
): SavedBond<Species> {
  if (!isRecord(raw)) throw new SaveError('A bond is an object');
  const { species, method, morale, loyalty, mayTurnDark, dark } = raw;
  if (typeof species !== 'string' || !catalog.isSpecies(species)) {
    throw new SaveError('A bond has a known species');
  }
  const known = METHODS.find((m) => m === method);
  if (known === undefined) throw new SaveError('A bond has a known method');
  if (typeof morale !== 'number' || !Number.isFinite(morale)) throw new SaveError('Bond morale');
  if (typeof loyalty !== 'number' || !Number.isFinite(loyalty)) throw new SaveError('Bond loyalty');
  if (typeof mayTurnDark !== 'boolean') throw new SaveError('Bond mayTurnDark');
  // Absent from any bond that did not change, and from the saves before year 6.
  if (dark !== undefined && dark !== true) throw new SaveError('Bond dark');
  return {
    species,
    method: known,
    morale,
    loyalty,
    mayTurnDark,
    ...(dark === true ? { dark } : {}),
  };
}

function isRecord(value: unknown): value is Raw {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
