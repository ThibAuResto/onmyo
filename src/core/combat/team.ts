/**
 * The player's team (GAME_DESIGN.md §5.4): the shiki first, then the bonds in
 * capture order, up to `size` creatures. The others wait elsewhere (#24).
 */
export function teamOf<Species extends string>(
  shiki: Species,
  bonds: readonly { readonly species: Species }[],
  size: number,
): Species[] {
  if (!Number.isInteger(size) || size < 1) throw new RangeError(`No team of ${size}`);
  return [shiki, ...bonds.map((bond) => bond.species)].slice(0, size);
}
