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

/** The first bonds of `count`, as many as a team of `size` holds beside the shiki. */
export function firstOf(count: number, size: number): number[] {
  return Array.from({ length: Math.min(count, size - 1) }, (_, i) => i);
}

/** The team once `bond` left it or joined it at the end; null if it is full. */
export function toggled(team: readonly number[], bond: number, size: number): number[] | null {
  if (team.includes(bond)) return team.filter((other) => other !== bond);
  return team.length >= size - 1 ? null : [...team, bond];
}
