import { MORALE_LIMIT } from '../../data/combat/capture';
import { isSpeciesId } from '../../data/combat/creatures';
import { hasSpawn, isZoneKey, type ZoneKey } from '../../data/maps/zones';
import type { CaptureMethod } from '../core/combat/model';
import type { Progress, SpeciesBond } from '../progress/installProgress';

/** Bump it when the format changes, and add the step from the old one to MIGRATIONS. */
export const SAVE_VERSION = 1;

/** Where the player comes back: a zone and the spawn point they entered it by. */
export interface Place {
  readonly zone: ZoneKey;
  readonly spawn: string;
}

/** One saved game, as stored in a slot or in an exported file (GAME_DESIGN.md §10.5). */
export interface SaveData {
  readonly version: typeof SAVE_VERSION;
  /** ISO date of the save. */
  readonly savedAt: string;
  readonly place: Place;
  readonly morale: number;
  readonly bonds: readonly SpeciesBond[];
}

/** A save that cannot be read: corrupt, tampered with, or from a newer game. */
export class SaveError extends Error {
  override readonly name = 'SaveError';
}

type Raw = Record<string, unknown>;

/** Turns a save of version n into version n + 1, by n. */
export type Migrations = Readonly<Record<number, (old: Raw) => Raw>>;

/** No older format yet. Version 2 will add `1: (old) => ({ ...old, version: 2, … })`. */
const MIGRATIONS: Migrations = {};

const METHODS: readonly CaptureMethod[] = ['tame', 'bind'];

/** What to save right now: a copy, so later play does not change it. */
export function snapshot(progress: Progress, place: Place, now: Date): SaveData {
  return {
    version: SAVE_VERSION,
    savedAt: now.toISOString(),
    place: { zone: place.zone, spawn: place.spawn },
    morale: progress.morale.value,
    bonds: progress.bonds.map((bond) => ({ ...bond })),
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
 * then checks every field. Throws SaveError rather than letting bad data in.
 */
export function parseSave(raw: unknown): SaveData {
  if (!isRecord(raw)) throw new SaveError('A save is an object');
  const version = raw['version'];
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) {
    throw new SaveError('A save has a version');
  }
  if (version > SAVE_VERSION) throw new SaveError(`Save version ${version} is from a newer game`);
  const save = migrate(raw, SAVE_VERSION, MIGRATIONS);

  const { savedAt, place, morale, bonds } = save;
  if (typeof savedAt !== 'string' || Number.isNaN(Date.parse(savedAt))) {
    throw new SaveError('A save has a date');
  }
  if (typeof morale !== 'number' || !Number.isFinite(morale) || Math.abs(morale) > MORALE_LIMIT) {
    throw new SaveError('A save has a morale within the gauge');
  }
  if (!Array.isArray(bonds)) throw new SaveError('A save has a list of bonds');
  return {
    version: SAVE_VERSION,
    savedAt,
    place: parsePlace(place),
    morale,
    bonds: bonds.map(parseBond),
  };
}

export function toFileText(save: SaveData): string {
  return JSON.stringify(save, null, 2);
}

export function fromFileText(text: string): SaveData {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new SaveError('A save file is JSON');
  }
  return parseSave(raw);
}

function parsePlace(raw: unknown): Place {
  if (!isRecord(raw)) throw new SaveError('A save has a place');
  const { zone, spawn } = raw;
  if (typeof zone !== 'string' || !isZoneKey(zone)) throw new SaveError('Unknown zone');
  if (typeof spawn !== 'string' || !hasSpawn(zone, spawn)) {
    throw new SaveError(`Zone "${zone}" has no spawn "${String(spawn)}"`);
  }
  return { zone, spawn };
}

function parseBond(raw: unknown): SpeciesBond {
  if (!isRecord(raw)) throw new SaveError('A bond is an object');
  const { species, method, morale, loyalty, mayTurnDark } = raw;
  if (typeof species !== 'string' || !isSpeciesId(species)) {
    throw new SaveError('A bond has a known species');
  }
  const known = METHODS.find((m) => m === method);
  if (known === undefined) throw new SaveError('A bond has a known method');
  if (typeof morale !== 'number' || !Number.isFinite(morale)) throw new SaveError('Bond morale');
  if (typeof loyalty !== 'number' || !Number.isFinite(loyalty)) throw new SaveError('Bond loyalty');
  if (typeof mayTurnDark !== 'boolean') throw new SaveError('Bond mayTurnDark');
  return { species, method: known, morale, loyalty, mayTurnDark };
}

function isRecord(value: unknown): value is Raw {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
