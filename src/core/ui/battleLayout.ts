import {
  BATTLE_ARENA,
  BATTLE_CARD,
  battleBandStyle,
  battleCardStyle,
  isCompact,
  type BadgeStyle,
  type BattleBandStyle,
  type BattleCardStyle,
} from '../../../data/ui/washi';
import type { Size } from '../scale';
import { TEAM_SLOTS, type Family } from './battleMenu';
import type { UiRect } from './dialogueBand';

/** A text area: its top-left corner, width, and room in lines. */
export interface TextArea {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly maxLines: number;
  readonly lineHeight: number;
}

/** A creature card and its rows. */
export interface CardLayout {
  readonly rect: UiRect;
  /** The name, then the type badge. */
  readonly nameRow: UiRect;
  /** The HP bar; the shiki's numbers too. */
  readonly hpRow: UiRect;
  /** Trust, on the wild creature's card once taming has begun. */
  readonly trustRow: UiRect | null;
}

/** Where a creature stands: the middle of its feet. */
interface Footing {
  readonly x: number;
  readonly feet: number;
}

/** Every part of the battle screen, in interface pixels. */
export interface BattleLayout {
  /** True when the attacks and the spells share one place: only one of them shows. */
  readonly paged: boolean;
  readonly band: UiRect;
  readonly column: UiRect;
  /** A message, across the band. */
  readonly message: TextArea;
  /** The menu's line, over the attacks: the question, or the effectiveness of the attack under the cursor. */
  readonly prompt: TextArea;
  /** One per attack, in menu order. */
  readonly attacks: readonly UiRect[];
  readonly side: {
    /** The dotted lines between two families. */
    readonly dividers: readonly UiRect[];
    /** One per button, in menu order. */
    readonly buttons: readonly UiRect[];
  };
  /** In the menu's place: the team, 2 × 2; or two answers, one over the other. */
  readonly mates: readonly UiRect[];
  readonly answers: readonly UiRect[];
  /** A gesture: its instruction, then the timing bar. */
  readonly gesture: { readonly text: TextArea; readonly bar: UiRect };
  readonly wildCard: CardLayout;
  readonly playerCard: CardLayout;
  readonly wild: Footing;
  readonly player: Footing;
  /** How far the wild creature lunges at the parry: across, at its own height, clear of the cards. */
  readonly lunge: Footing;
  /** Top of the grass. */
  readonly groundTop: number;
}

/** A button of the menu: its family, and how wide its name is. */
export interface SideButton {
  readonly family: Family;
  readonly name: number;
}

export interface BattleLayoutOptions {
  /** The wild creature's card shows its trust. */
  readonly trust: boolean;
  /** Height of a creature's sprite, in interface pixels. */
  readonly creatureSize: number;
  /** How many attacks the creature out has. */
  readonly attacks: number;
  /** The menu's buttons, a family after the other. */
  readonly side: readonly SideButton[];
  /**
   * The band's height right now, between its message and menu heights while
   * it slides; the menu's height by default. Only the band moves with it:
   * the cards and the creatures stay put, laid out for the menu.
   */
  readonly bandHeight?: number;
}

/**
 * The band's height after `deltaMs` of sliding from `current` to `target`:
 * the whole way from message to menu height takes `BATTLE_BAND.slideMs`.
 */
export function slideBand(
  { height, messageHeight, slideMs }: BattleBandStyle,
  current: number,
  target: number,
  deltaMs: number,
): number {
  const step = ((height - messageHeight) * deltaMs) / slideMs;
  return current < target ? Math.min(target, current + step) : Math.max(target, current - step);
}

/**
 * The battle screen on an interface `ui` wide and high (GAME_DESIGN.md §9.1,
 * layout A of #134, its menu as in #602): the ofuda band at the bottom, the cards above it, and
 * the creatures placed around the cards so that nothing covers them.
 */
export function battleLayout(ui: Size, options: BattleLayoutOptions): BattleLayout {
  const B = battleBandStyle(ui);
  const paged = isCompact(ui);
  const bottom = Math.round(ui.height - B.bottom);
  const height = Math.round(options.bandHeight ?? B.height);
  const band = {
    x: B.side,
    y: bottom - height,
    width: Math.round(ui.width - 2 * B.side),
    height,
  };
  /** The band's top in the menu, at its tallest: the cards and creatures stand on it. */
  const menuTop = bottom - B.height;
  const left = band.x + B.column + B.pad.left;
  const width = band.x + band.width - B.pad.right - left;
  const top = band.y + B.pad.top;
  const menuLineTop = menuTop + B.pad.top;
  const line = B.text.lineHeight;
  const text = (y: number, maxLines: number): TextArea => ({
    x: left,
    y,
    width,
    maxLines,
    lineHeight: line,
  });

  const { grid } = B;
  const gridTop = menuLineTop + line + B.promptGap;
  const place = { x: left, y: gridTop, width, height: grid.height };
  const halves = (row: UiRect, count: number): UiRect[] =>
    Array.from({ length: count }, (_, i) => {
      const half = Math.floor((width - (count - 1) * grid.columnGap) / count);
      return { ...row, x: left + i * (half + grid.columnGap), width: half };
    });
  const lineHeight = Math.floor((grid.height - grid.rowGap) / 2);
  const twoRows = [0, 1].map((i) => ({
    ...place,
    y: gridTop + i * (lineHeight + grid.rowGap),
    height: lineHeight,
  }));
  // With nothing under them, the attacks go one over the other: they fill the band.
  const alone = paged || options.side.length === 0;
  const attacks = alone
    ? options.attacks === 1
      ? [{ ...place, y: gridTop + Math.floor((grid.height - lineHeight) / 2), height: lineHeight }]
      : twoRows.slice(0, options.attacks)
    : halves({ ...place, height: grid.cellHeight }, options.attacks);
  const under = grid.cellHeight + grid.rowGap;
  const side = paged
    ? familyRows(place, options.side, B)
    : familyLine({ ...place, y: gridTop + under, height: grid.height - under }, options.side, B);

  const gestureText = text(top, B.gestureLines);
  const bar = B.gestureBar;
  const gesture = {
    text: gestureText,
    bar: { x: left, y: top + B.gestureLines * line + bar.gap, width, height: bar.height },
  };

  const C = battleCardStyle(ui);
  const farX = Math.round(ui.width - C.side - C.width);
  // Compact, the cards stand side by side, each over its creature.
  const wildCard = card(C, paged ? farX : C.side, C.top, false, options.trust);
  const playerHeight = cardHeight(C, true, false);
  const playerCard = card(
    C,
    paged ? C.side : farX,
    paged ? C.top : menuTop - C.aboveBand - playerHeight,
    true,
    false,
  );

  const parts = {
    paged,
    band,
    column: { x: band.x, y: band.y, width: B.column, height: band.height },
    message: text(top, B.messageLines),
    prompt: text(menuLineTop, 1),
    attacks,
    side,
    mates: twoRows.flatMap((row) => halves(row, TEAM_SLOTS / 2)),
    answers: twoRows,
    gesture,
    wildCard,
    playerCard,
  };

  // The shiki stays clear of the wild card at its tallest, so it never moves when trust shows.
  const size = options.creatureSize;
  const A = BATTLE_ARENA;
  const wildCardBottom = C.top + cardHeight(C, false, true);
  if (paged) {
    // Under the cards, as low as the message's band lets them: the menu's hides their feet.
    const feet = Math.min(wildCardBottom + 1 + size, bottom - B.messageHeight + A.compactInBand);
    const wild = { x: centreX(wildCard.rect), feet };
    const player = { x: centreX(playerCard.rect), feet };
    const reach = Math.round(wild.x - (wild.x - player.x) * A.lungeShare);
    return {
      ...parts,
      wild,
      player,
      lunge: { x: Math.max(reach, player.x + size), feet },
      groundTop: feet - A.groundAboveFeet,
    };
  }
  const playerTop = Math.max(
    wildCardBottom + A.shikiBelowCard,
    menuTop - Math.round(size * (1 - A.shikiInBand)),
  );
  const wildFeet = playerCard.rect.y - A.wildAboveCard;
  const wildX = centreX(playerCard.rect);
  return {
    ...parts,
    wild: { x: centreX(playerCard.rect), feet: wildFeet },
    lunge: {
      x: Math.max(
        Math.round(wildX - (wildX - centreX(wildCard.rect)) * A.lungeShare),
        wildCard.rect.x + wildCard.rect.width + Math.ceil(size / 2) + A.lungeClear,
      ),
      feet: wildFeet,
    },
    player: { x: centreX(wildCard.rect), feet: playerTop + size },
    groundTop: wildFeet - A.groundAboveFeet,
  };
}

/** The buttons side by side, as wide as each other if their names let them, a line between families. */
function familyLine(
  place: UiRect,
  side: readonly SideButton[],
  { spells }: BattleBandStyle,
): BattleLayout['side'] {
  const starts = (i: number): boolean => i > 0 && side[i]?.family !== side[i - 1]?.family;
  const before = side.map((_, i) => (i === 0 ? 0 : starts(i) ? spells.familyGap : spells.gap));
  const room = place.width - before.reduce((sum, gap) => sum + gap, 0);
  const needs = side.map(({ name }) => Math.ceil(name) + 2 * spells.padX);
  const even = room / side.length;
  const spare = (room - needs.reduce((sum, need) => sum + need, 0)) / side.length;
  const widths = needs.every((need) => need <= even)
    ? needs.map(() => even)
    : needs.map((need) => need + spare);
  let x = place.x;
  const buttons = widths.map((width, i) => {
    x += before[i] ?? 0;
    // Rounded at its edges: the row ends with the attacks above, to the pixel.
    const from = Math.round(x);
    const button = { ...place, x: from, width: Math.round(x + width) - from };
    x += width;
    return button;
  });
  const dividers = buttons.flatMap((button, i) =>
    starts(i) ? [{ ...place, x: button.x - Math.ceil(spells.familyGap / 2), width: 1 }] : [],
  );
  return { dividers, buttons };
}

/** As many as there are families. */
const ROWS = 3;

/** The buttons on a page of their own: a row for each family. */
function familyRows(
  place: UiRect,
  side: readonly SideButton[],
  style: BattleBandStyle,
): BattleLayout['side'] {
  const { spells } = style;
  const rows = [...new Set(side.map(({ family }) => family))].map((family) =>
    side.filter((button) => button.family === family),
  );
  const height = Math.floor((place.height - (ROWS - 1) * spells.rowGap) / ROWS);
  const buttons = rows.flatMap((row, i) => {
    const y = place.y + i * (height + spells.rowGap);
    return familyLine({ ...place, y, height }, row, style).buttons;
  });
  return { dividers: [], buttons };
}

/**
 * Width of a type badge whose name is `nameWidth` px wide: the kanji square
 * (as wide as the badge is high), the name with its white either side, and
 * the ink border closing it.
 */
export function badgeWidth(style: BadgeStyle, nameWidth: number): number {
  return style.height + 2 * style.padX + Math.ceil(nameWidth) + 1;
}

/** Width of the trust row's boxes. */
export function trustBoxesWidth(): number {
  const { boxes, box } = BATTLE_CARD.trust;
  return boxes * box.width + (boxes - 1) * box.gap;
}

/** A card's height: name row, HP row, and the trust row if shown. */
function cardHeight(style: BattleCardStyle, player: boolean, trust: boolean): number {
  const { pad, badge, hp, trust: t } = style;
  const hpRow = player ? hp.rowHeight : hp.barHeight;
  return pad.top + badge.height + hp.gap + hpRow + (trust ? t.gap + t.rowHeight : 0) + pad.bottom;
}

function card(
  style: BattleCardStyle,
  x: number,
  y: number,
  player: boolean,
  trust: boolean,
): CardLayout {
  const { width, pad, badge, hp, trust: t } = style;
  const inner = { x: x + pad.x, width: width - 2 * pad.x };
  const nameRow = { ...inner, y: y + pad.top, height: badge.height };
  const hpRow = {
    ...inner,
    y: nameRow.y + nameRow.height + hp.gap,
    height: player ? hp.rowHeight : hp.barHeight,
  };
  const trustRow = trust
    ? { ...inner, y: hpRow.y + hpRow.height + t.gap, height: t.rowHeight }
    : null;
  return {
    rect: { x, y, width, height: cardHeight(style, player, trust) },
    nameRow,
    hpRow,
    trustRow,
  };
}

function centreX(rect: UiRect): number {
  return Math.round(rect.x + rect.width / 2);
}
