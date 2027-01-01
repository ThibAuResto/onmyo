import { TEAM_SIZE } from '../../../data/combat/creatures';
import { teamPageStyle } from '../../../data/ui/washi';
import type { Size } from '../scale';
import { bookLayout } from './book';
import type { UiRect } from './dialogueBand';

interface MemberRow {
  readonly rect: UiRect;
  readonly icon: { readonly x: number; readonly y: number; readonly size: number };
  readonly name: UiRect;
  /** The type's badge on the left, how they came after it, or in `how` under it. */
  readonly under: UiRect;
  readonly how: UiRect | null;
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
  /** The room for the rows, and how high they are in all: they scroll (#594). */
  readonly list: UiRect;
  readonly long: number;
}

/** The most attacks a creature has. */
export const MOST_ATTACKS = 2;

const PICTURE_GAP = 4;
/** Half of the widest creature that stands in the picture. */
export const HALF_BODY = 24;

/** The team's page of the notebook (#584), on an interface `ui` wide and high. */
export function teamPageLayout(ui: Size): TeamPageLayout {
  const { picture, name, how, can, attack, row } = teamPageStyle(ui);
  const { left: page, right } = bookLayout(ui);
  const listed = ({ x, y: top, width }: UiRect): MemberRow[] =>
    Array.from({ length: TEAM_SIZE }, (_, i) => {
      const rect = { x, y: top + i * (row.height + row.gap), width, height: row.height };
      const texts = row.name.height + row.how.height * (row.howBelow ? 2 : 1);
      const y = rect.y + Math.round((row.height - texts) / 2);
      const text = { x: x + row.textX, width: width - row.textX - row.padX };
      const under = { ...text, y: y + row.name.height, height: row.how.height };
      return {
        rect,
        icon: {
          x: x + row.padX,
          y: rect.y + Math.round((row.height - row.icon) / 2),
          size: row.icon,
        },
        name: { ...text, y, height: row.name.height },
        under,
        how: row.howBelow ? { ...under, y: under.y + under.height } : null,
      };
    });
  const rows = listed(right.body);
  const long = TEAM_SIZE * (row.height + row.gap) - row.gap;

  if (page === null) {
    const { x, y, width, height } = right.body;
    const each = (width - (MOST_ATTACKS - 1) * attack.gap) / MOST_ATTACKS;
    const attacks = Array.from({ length: MOST_ATTACKS }, (_, i) => ({
      x: Math.round(x + i * (each + attack.gap)),
      y: y + height - attack.height,
      width: Math.floor(each),
      height: attack.height,
    }));
    const list = { ...right.body, height: height - attack.height - attack.gap };
    return { left: null, attacks, rows, list, long };
  }

  const { x, y, width, height } = page.body;
  const under = (box: UiRect, height: number, gap = 0): UiRect => ({
    x,
    y: box.y + box.height + gap,
    width,
    height,
  });
  // What is under the picture shows whole: on a low page, the picture gives way (#594).
  const words = PICTURE_GAP + name.height + how.height + can.height;
  const fights = MOST_ATTACKS * (attack.height + attack.gap) - attack.gap;
  const shown = { x, y, width, height: Math.min(picture.height, height - words - fights) };
  const named = under(shown, name.height, PICTURE_GAP);
  const came = under(named, how.height);
  const below = under(came, can.height);
  return {
    left: { picture: shown, name: named, how: came, can: below },
    attacks: Array.from({ length: MOST_ATTACKS }, (_, i) =>
      under(below, attack.height, i * (attack.height + attack.gap)),
    ),
    rows,
    list: right.body,
    long,
  };
}

/** How far apart `count` of them stand in a picture `width` wide, `most` when there is room: nobody out of it. */
export const pitchIn = (width: number, count: number, most: number): number =>
  Math.min(most, (width - 2 * HALF_BODY) / Math.max(1, count - 1));
