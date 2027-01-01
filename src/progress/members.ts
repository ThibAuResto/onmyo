import type { SpeciesId } from '../../data/combat/creatures';
import type { CaptureMethod } from '../core/combat/model';
import type { Progress } from './installProgress';

/** A creature beside the player, or in the walled garden: the shiki has no bond, it never leaves. */
export interface Member {
  readonly species: SpeciesId;
  /** Its place in the bonds. */
  readonly bond: number | null;
  readonly method: CaptureMethod | null;
  /** Gone over to darkness: drawn darker. */
  readonly dark: boolean;
}

/** Who is in the team, the shiki first, and who stays in the garden. */
export function membersOf({ bonds, team, shiki }: Progress): {
  readonly team: readonly Member[];
  readonly garden: readonly Member[];
} {
  const member = (bond: number): Member[] => {
    const found = bonds[bond];
    if (found === undefined) return [];
    const { species, method, dark } = found;
    return [{ species, bond, method, dark: dark === true }];
  };
  return {
    team: [
      ...(shiki === null ? [] : [{ species: shiki, bond: null, method: null, dark: false }]),
      ...team.flatMap(member),
    ],
    garden: bonds.flatMap((_, i) => (team.includes(i) ? [] : member(i))),
  };
}

/** How a member came, as a text key. */
export const howOf = ({ dark, method }: Member): string =>
  `team.how.${dark ? 'dark' : (method ?? 'shiki')}`;
