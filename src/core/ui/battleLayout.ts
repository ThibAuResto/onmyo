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
import { ATTACK_COLUMNS, ATTACK_SLOTS, attackCell, spellCell, spellColumns } from './battleMenu';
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
  /** True when the grid and the spells share one place: only one of them shows. */
  readonly paged: boolean;
  readonly band: UiRect;
  readonly column: UiRect;
  /** A message, across the band. */
  readonly message: TextArea;
  /** The menu's line, over the grid: the question, or the effectiveness of the attack under the cursor. */
  readonly prompt: TextArea;
  /** One cell per attack slot, in menu order. */
  readonly cells: readonly UiRect[];
  readonly spells: {
    /** The dotted line on their left. */
    readonly divider: UiRect;
    /** One per spell, in menu order. */
    readonly rows: readonly UiRect[];
  };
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

export interface BattleLayoutOptions {
  /** The wild creature's card shows its trust. */
  readonly trust: boolean;
  /** Height of a creature's sprite, in interface pixels. */
  readonly creatureSize: number;
  /** How many capture spells the menu lists. */
  readonly spells: number;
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
 * layout A of #134): the ofuda band at the bottom, the cards above it, and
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

  const { grid, spells } = B;
  const gridTop = menuLineTop + line + B.promptGap;
  // No spells (a duel): the grid takes the whole width, no empty column beside it.
  // Compact, the spells take the grid's place instead.
  const beside = options.spells > 0 && !paged;
  const gridWidth = beside ? width - spells.gap - spells.width : width;
  const cellWidth = Math.floor((gridWidth - grid.columnGap) / 2);
  const cells = Array.from({ length: ATTACK_SLOTS }, (_, i) => {
    const { column, row } = attackCell(i);
    return {
      x: left + column * (cellWidth + grid.columnGap),
      y: gridTop + row * (grid.cellHeight + grid.rowGap),
      width: cellWidth,
      height: grid.cellHeight,
    };
  });
  const gridHeight = 2 * grid.cellHeight + grid.rowGap;
  const dividerX = left + gridWidth + spells.gap;
  const spellLeft = paged ? left : dividerX + spells.padLeft;
  const spellWidth = left + width - spellLeft;
  const columns = spellColumns(options.spells);
  const { row } = spells;
  const spellSize = {
    width: Math.floor((spellWidth - (columns - 1) * row.columnGap) / columns),
    height: Math.floor((gridHeight - (spells.rows - 1) * row.gap) / spells.rows),
  };
  const spellRows = Array.from({ length: options.spells }, (_, i) => {
    const cell = spellCell(i, options.spells);
    return {
      x: spellLeft + (cell.column - ATTACK_COLUMNS) * (spellSize.width + row.columnGap),
      y: gridTop + cell.row * (spellSize.height + row.gap),
      ...spellSize,
    };
  });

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
    cells,
    spells: {
      divider: { x: dividerX, y: gridTop, width: 1, height: gridHeight },
      rows: spellRows,
    },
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

/** The two answers to a question: a row each across the grid, laid out without spells. */
export function answerRows({ cells }: BattleLayout): readonly UiRect[] {
  return [0, ATTACK_COLUMNS].flatMap((i) => {
    const [first, last] = [cells[i], cells[i + ATTACK_COLUMNS - 1]];
    if (first === undefined || last === undefined) return [];
    return [{ ...first, width: last.x + last.width - first.x }];
  });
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
