import { TEAM_SIZE } from '../../../data/combat/creatures';
import { teamPageStyle } from '../../../data/ui/washi';
import type { Size } from '../scale';
import { bookLayout } from './book';
import type { UiRect } from './dialogueBand';

interface MemberRow {
  readonly rect: UiRect;
  readonly icon: { readonly x: number; readonly y: number; readonly size: number };
  readonly name: UiRect;
  /** The type's badge on the left, how they came after it. */
  readonly under: UiRect;
}

export interface TeamPageLayout {
  /** The left page: null, compact. */
  readonly left: {
    readonly picture: UiRect;
    readonly name: UiRect;
    readonly how: UiRect;
    readonly can: UiRect;
  } | null;
  readonly attacks: readonly UiRect[];
  readonly rows: readonly MemberRow[];
}

/** The most attacks a creature has. */
export const MOST_ATTACKS = 2;

/** The team's page of the notebook (#584), on an interface `ui` wide and high. */
export function teamPageLayout(ui: Size): TeamPageLayout {
  const { picture, name, how, can, attack, row } = teamPageStyle(ui);
  const { left: page, right } = bookLayout(ui);
  const listed = ({ x, y: top, width }: UiRect): MemberRow[] =>
    Array.from({ length: TEAM_SIZE }, (_, i) => {
      const rect = { x, y: top + i * (row.height + row.gap), width, height: row.height };
      const texts = row.name.height + row.how.height;
      const y = rect.y + Math.round((row.height - texts) / 2);
      const text = { x: x + row.textX, width: width - row.textX - row.padX };
      return {
        rect,
        icon: {
          x: x + row.padX,
          y: rect.y + Math.round((row.height - row.icon) / 2),
          size: row.icon,
        },
        name: { ...text, y, height: row.name.height },
        under: { ...text, y: y + row.name.height, height: row.how.height },
      };
    });
  const rows = listed(right.body);

  if (page === null) {
    const { x, y, width, height } = right.body;
    const each = (width - (MOST_ATTACKS - 1) * attack.gap) / MOST_ATTACKS;
    const attacks = Array.from({ length: MOST_ATTACKS }, (_, i) => ({
      x: Math.round(x + i * (each + attack.gap)),
      y: y + height - attack.height,
      width: Math.floor(each),
      height: attack.height,
    }));
    return { left: null, attacks, rows };
  }

  const { x, y, width } = page.body;
  const under = (box: UiRect, height: number, gap = 0): UiRect => ({
    x,
    y: box.y + box.height + gap,
    width,
    height,
  });
  const shown = { x, y, width, height: picture.height };
  const named = under(shown, name.height, 4);
  const came = under(named, how.height);
  const below = under(came, can.height);
  return {
    left: { picture: shown, name: named, how: came, can: below },
    attacks: Array.from({ length: MOST_ATTACKS }, (_, i) =>
      under(below, attack.height, i * (attack.height + attack.gap)),
    ),
    rows,
  };
}
