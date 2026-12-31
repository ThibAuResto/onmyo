import type { SpeciesDef } from '../../src/core/combat/model';
import { SPECIES, type SpeciesId } from './creatures';

/** The colours of a creature gone over to darkness, over its own (docs/year-6.md, #57). */
export const DARK_TINT = 0x7a68ac;

/** The player's own as it fights: once it has turned, its type is not its species' any more. */
export function ownSpecies({
  species,
  dark,
}: {
  readonly species: SpeciesId;
  readonly dark?: true;
}): SpeciesDef {
  const def: SpeciesDef = SPECIES[species];
  return dark === true ? { ...def, type: 'darkness', dark } : def;
}
