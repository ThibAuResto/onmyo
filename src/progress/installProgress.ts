import type Phaser from 'phaser';
import { MORALE_LIMIT } from '../../data/combat/capture';
import { isSpeciesId, type SpeciesId } from '../../data/combat/creatures';
import type { Bond } from '../core/combat/model';
import { Morale } from '../core/morale/Morale';

const REGISTRY_KEY = 'progress';

/** A bond whose species is known to the game's data. */
export type SpeciesBond = Bond & { readonly species: SpeciesId };

/** What the player has done so far: the save (#11) will keep it. */
export class Progress {
  readonly morale = new Morale(MORALE_LIMIT);
  /** Every captured creature, oldest first. */
  readonly bonds: SpeciesBond[] = [];

  /** Keeps a captured creature and moves the morale its way. */
  record(bond: Bond): void {
    const { species } = bond;
    if (!isSpeciesId(species)) throw new Error(`Bond with unknown species "${species}"`);
    this.bonds.push({ ...bond, species });
    this.morale.shift(bond.morale);
  }
}

/** One progress for the whole game, shared by the world, the fight and the debug overlay. */
export function installProgress(game: Phaser.Game): void {
  game.registry.set(REGISTRY_KEY, new Progress());
}

export function progressOf(owner: { readonly registry: Phaser.Data.DataManager }): Progress {
  const progress: unknown = owner.registry.get(REGISTRY_KEY);
  if (!(progress instanceof Progress)) {
    throw new Error('Progress missing: call installProgress(game) first');
  }
  return progress;
}
