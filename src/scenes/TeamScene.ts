import { SPECIES, TEAM_SIZE, type SpeciesId } from '../../data/combat/creatures';
import { playSfx } from '../audio/playSfx';
import type { CaptureMethod } from '../core/combat/model';
import { progressOf } from '../progress/installProgress';
import { ListsScene, type Entry, type Side } from './ListsScene';

export const TEAM_SCENE = 'Team';

/** A creature on the panel: the shiki has no bond, it never leaves. */
interface Member {
  readonly species: SpeciesId;
  readonly bond: number | null;
  readonly method: CaptureMethod | null;
  /** Gone over to darkness. */
  readonly dark: boolean;
}

/**
 * The walled garden's screen (GAME_DESIGN.md §5.4, #219), opened by its
 * keeper: the team on the left, the garden on the right. Confirm sends the
 * creature under the cursor to the other side.
 */
export class TeamScene extends ListsScene {
  protected readonly help = 'team.help';
  protected readonly places = TEAM_SIZE;

  constructor() {
    super(TEAM_SCENE);
  }

  protected titles(): Record<'title' | Side | 'empty', string> {
    const count = this.sides().garden.length;
    return {
      title: this.texts.t('team.title'),
      team: this.texts.t('team.team'),
      garden: this.texts.t('team.garden', { count }),
      empty: this.texts.t('team.empty'),
    };
  }

  protected entries(): Record<Side, readonly Entry[]> {
    const { team, garden } = this.sides();
    const entry = ({ species, method, dark }: Member): Entry => ({
      sheet: SPECIES[species].sheet,
      name: SPECIES[species].name,
      how: this.texts.t(`team.how.${dark ? 'dark' : (method ?? 'shiki')}`),
      dark,
    });
    return { team: team.map(entry), garden: garden.map(entry) };
  }

  protected take(): void {
    this.send(this.sides()[this.cursor.side][this.cursor.row]);
  }

  /** Who is on each side, the shiki first. */
  private sides(): Record<Side, Member[]> {
    const { bonds, team, shiki } = progressOf(this.game);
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

  /** Sends a creature to the other side, or says why it stays. */
  private send(member: Member | undefined): void {
    if (member === undefined) return;
    const moved = member.bond === null ? 'shiki' : progressOf(this.game).toggleTeam(member.bond);
    this.message = moved === 'shiki' ? 'team.shikiStays' : `team.${moved}`;
    playSfx(this, 'menuMove');
    // The creature is gone from under the cursor: it stays on the list, or goes back to the team's.
    const count = this.sides()[this.cursor.side].length;
    this.cursor =
      count === 0
        ? { side: 'team', row: 0 }
        : { ...this.cursor, row: Math.min(this.cursor.row, count - 1) };
  }
}
