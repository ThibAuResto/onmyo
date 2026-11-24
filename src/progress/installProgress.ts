import type Phaser from 'phaser';
import { MORALE_LIMIT } from '../../data/combat/capture';
import { isSpeciesId, type SpeciesId } from '../../data/combat/creatures';
import { shikiOf, type HouseId } from '../../data/houses';
import type { Bond } from '../core/combat/model';
import { Morale } from '../core/morale/Morale';
import type { GameSave } from '../save/gameSave';

const REGISTRY_KEY = 'progress';

/** A bond whose species is known to the game's data. */
export type SpeciesBond = Bond & { readonly species: SpeciesId };

/** What the player has done so far: what the save keeps, with the place. */
export class Progress {
  readonly morale: Morale;
  /**
   * The school year (1 to 7), which sets the interface's accent. Always 1 for
   * now: the save keeps it once the story moves on to year 2.
   */
  readonly year = 1;
  /** Every captured creature, oldest first. */
  readonly bonds: SpeciesBond[];
  private joined: HouseId | null;

  constructor(morale = 0, bonds: readonly SpeciesBond[] = [], house: HouseId | null = null) {
    this.morale = new Morale(MORALE_LIMIT, morale);
    this.bonds = bonds.map((bond) => ({ ...bond }));
    this.joined = house;
  }

  /** The progress a save holds: its morale, its bonds and its house. */
  static restore(save: Pick<GameSave, 'morale' | 'bonds' | 'house'>): Progress {
    return new Progress(save.morale, save.bonds, save.house);
  }

  /** The house joined at the ceremony, or null before it. */
  get house(): HouseId | null {
    return this.joined;
  }

  /** The shiki its guardian handed over, or null before the ceremony. */
  get shiki(): SpeciesId | null {
    return this.joined === null ? null : shikiOf(this.joined);
  }

  /** The player walked to a guardian: once, at the ceremony. */
  join(house: HouseId): void {
    if (this.joined !== null) throw new Error(`Already of house "${this.joined}"`);
    this.joined = house;
  }

  /** Keeps a captured creature and moves the morale its way. */
  record(bond: Bond): void {
    const { species } = bond;
    if (!isSpeciesId(species)) throw new Error(`Bond with unknown species "${species}"`);
    this.bonds.push({ ...bond, species });
    this.morale.shift(bond.morale);
  }
}

/**
 * One progress for the whole game, shared by the world, the fight, the save
 * and the debug overlay: the loaded one, or a new game.
 */
export function installProgress(game: Phaser.Game, progress = new Progress()): void {
  game.registry.set(REGISTRY_KEY, progress);
}

export function progressOf(owner: { readonly registry: Phaser.Data.DataManager }): Progress {
  const progress: unknown = owner.registry.get(REGISTRY_KEY);
  if (!(progress instanceof Progress)) {
    throw new Error('Progress missing: call installProgress(game) first');
  }
  return progress;
}
