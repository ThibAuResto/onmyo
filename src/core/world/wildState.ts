import type { StoryEnding } from '../combat/model';
import type { TilePoint } from '../movement/Walker';
import type { Hideout } from './zone';

/**
 * How a wild creature fares once it has fled (GAME_DESIGN.md §6, #115). The
 * values live in data/combat/wild.ts.
 */
export interface WildRules {
  /** The share of its HP a creature keeps when it flees at 0 HP, rounded up, at least 1. */
  readonly fledHpShare: number;
  /** How fast a hurt creature heals, in HP per minute of play. */
  readonly recoverHpPerMinute: number;
}

/** A hurt wild creature: its species, its HP and where it hides, or null at its usual place. */
export interface WildState {
  species: string;
  hp: number;
  hideout: string | null;
}

/** A wild creature of the map: its zone and its name there. */
export interface WildKey {
  readonly zone: string;
  readonly name: string;
}

/** A hurt wild creature as a save keeps it: its zone and its name in the map, with its state. */
export interface WildEntry extends WildState, WildKey {}

/** The HP a creature flees with: low, never 0, so the next fight can start. */
export function fledHp(maxHp: number, rules: WildRules): number {
  return Math.min(maxHp, Math.max(1, Math.ceil(maxHp * rules.fledHpShare)));
}

/** The HP of a hurt creature `seconds` later: it heals slowly, up to full. */
export function recovered(hp: number, maxHp: number, seconds: number, rules: WildRules): number {
  return Math.min(maxHp, hp + (rules.recoverHpPerMinute * seconds) / 60);
}

/** A wild creature at a fight's end: where it was, where it would flee, its HP left. */
export interface FoughtWild extends WildKey {
  readonly species: string;
  readonly maxHp: number;
  readonly hp: number;
  readonly hideout: string | null;
  readonly fleeTo: string | null;
}

/**
 * What a wild creature keeps of a fight (#115, #174): captured, it leaves the
 * map for good; fled, it hides at `fleeTo`, low on HP; otherwise it keeps its HP.
 */
export function keepAfterFight(
  roster: WildRoster,
  outcome: 'won' | 'lost' | 'fled' | 'captured' | StoryEnding,
  wild: FoughtWild,
  rules: WildRules,
): void {
  const { zone, name, species, maxHp, hp, hideout, fleeTo } = wild;
  if (outcome === 'captured') roster.capture(zone, name);
  else if (outcome === 'fled') {
    roster.set(zone, name, { species, hp: fledHp(maxHp, rules), hideout: fleeTo });
  } else roster.set(zone, name, { species, hp, hideout });
}

/** Where a fled creature goes: a hideout's name, or null for its usual place. */
export interface HidingPlace {
  readonly hideout: string | null;
  readonly tile: TilePoint;
}

/**
 * Somewhere else in the zone for a creature that fled from `from`: one of its
 * hideouts or its usual place, never where it stands nor where someone does.
 * Null when there is nowhere else to go.
 */
export function pickHideout(
  home: TilePoint,
  hideouts: readonly Hideout[],
  from: TilePoint,
  isFree: (tile: TilePoint) => boolean,
  random: () => number,
): HidingPlace | null {
  const places: HidingPlace[] = [
    { hideout: null, tile: home },
    ...hideouts.map((h) => ({ hideout: h.name, tile: h.tile })),
  ].filter(({ tile }) => !(tile.x === from.x && tile.y === from.y) && isFree(tile));
  return places[Math.floor(random() * places.length)] ?? null;
}

/**
 * Every hurt or captured wild creature of the game, by zone and name: a
 * creature back to full HP is forgotten, and stands again where the map has
 * it; a captured one leaves the map for good (GAME_DESIGN.md §6, #174).
 */
export class WildRoster {
  private readonly hurt = new Map<string, WildEntry>();
  private readonly caught = new Map<string, WildKey>();

  constructor(
    private readonly rules: WildRules,
    /** Full HP of a species: the roster heals up to it. */
    private readonly maxHpOf: (species: string) => number,
    entries: readonly WildEntry[] = [],
    captured: readonly WildKey[] = [],
  ) {
    for (const { zone, name, ...state } of entries) this.set(zone, name, state);
    for (const { zone, name } of captured) this.capture(zone, name);
  }

  /** The creature is captured: it never stands on the map again. */
  capture(zone: string, name: string): void {
    const key = keyOf(zone, name);
    this.hurt.delete(key);
    this.caught.set(key, { zone, name });
  }

  isCaptured(zone: string, name: string): boolean {
    return this.caught.has(keyOf(zone, name));
  }

  /** The captured creatures a save keeps: copies, in the order they were captured. */
  get captured(): WildKey[] {
    return [...this.caught.values()].map((key) => ({ ...key }));
  }

  /** The creature's state, or null if it is unhurt. A copy. */
  of(zone: string, name: string): WildState | null {
    const entry = this.hurt.get(keyOf(zone, name));
    return entry === undefined
      ? null
      : { species: entry.species, hp: entry.hp, hideout: entry.hideout };
  }

  /** After a fight: what the creature kept. Full HP forgets it; a captured one is never hurt again. */
  set(zone: string, name: string, state: WildState): void {
    const key = keyOf(zone, name);
    if (this.caught.has(key)) return;
    if (state.hp >= this.maxHpOf(state.species)) this.hurt.delete(key);
    else this.hurt.set(key, { zone, name, ...state });
  }

  /** Time passes for every hurt creature, in every zone. */
  update(seconds: number): void {
    for (const entry of [...this.hurt.values()]) {
      const hp = recovered(entry.hp, this.maxHpOf(entry.species), seconds, this.rules);
      this.set(entry.zone, entry.name, { ...entry, hp });
    }
  }

  /** What a save keeps: copies, in no particular order. */
  get entries(): WildEntry[] {
    return [...this.hurt.values()].map((entry) => ({ ...entry }));
  }
}

function keyOf(zone: string, name: string): string {
  return `${zone}/${name}`;
}
