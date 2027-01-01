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
import { TEAM_SLOTS } from './battleMenu';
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
  readonly band: UiRect;
  readonly column: UiRect;
  /** A message, across the band. */
  readonly message: TextArea;
  /** The menu's line: the question, or what the attack or the spell under the cursor does. */
  readonly menuLine: TextArea;
  /** One per attack, in menu order. */
  readonly attacks: readonly UiRect[];
  /** Right of them, what opens the spells and the team, a cell a family; a dotted line before. */
  readonly families: readonly PictureCell[];
  readonly divider: UiRect | null;
  /** What each family opens, in the attacks' place. */
  readonly pages: readonly (readonly PictureCell[])[];
  /** The line over the team or the answers, in the taller band. */
  readonly prompt: TextArea;
  /** The team, 2 × 2; or two answers, one over the other. */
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

/** A cell that shows a drawing, then a name: beside it, or under it. */
export interface PictureCell {
  readonly rect: UiRect;
  /** Inside the border. */
  readonly tile: UiRect;
  readonly text: UiRect;
  readonly beside: boolean;
}

/** A family of the menu: how wide its name is, and how many spells or orders it holds. */
export interface FamilyCell {
  readonly name: number;
  readonly holds: number;
}

export interface BattleLayoutOptions {
  /** The wild creature's card shows its trust. */
  readonly trust: boolean;
  /** Height of a creature's sprite, in interface pixels. */
  readonly creatureSize: number;
  /** How many attacks the creature out has. */
  readonly attacks: number;
  readonly families: readonly FamilyCell[];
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
 * layout A of #134, its menu as in #604): the ofuda band at the bottom, the cards above it, and
 * the creatures placed around the cards so that nothing covers them.
 */
export function battleLayout(ui: Size, options: BattleLayoutOptions): BattleLayout {
  const B = battleBandStyle(ui);
  const compact = isCompact(ui);
  const bottom = Math.round(ui.height - B.bottom);
  const height = Math.round(options.bandHeight ?? B.height);
  const band = {
    x: B.side,
    y: bottom - height,
    width: Math.round(ui.width - 2 * B.side),
    height,
  };
  /** The band's top at its tallest: the cards and creatures stand on it. */
  const tallTop = bottom - B.height;
  const left = band.x + B.column + B.pad.left;
  const width = band.x + band.width - B.pad.right - left;
  const top = band.y + B.pad.top;
  const promptTop = tallTop + B.pad.top;
  const menuLineTop = bottom - B.menuHeight + B.pad.top;
  const line = B.text.lineHeight;
  const text = (y: number, maxLines: number): TextArea => ({
    x: left,
    y,
    width,
    maxLines,
    lineHeight: line,
  });

  const { grid } = B;
  /** What a line of the band leaves under it. */
  const under = line + B.promptGap;
  const rows = (place: UiRect): UiRect[] => {
    const rowHeight = Math.floor((place.height - grid.rowGap) / 2);
    return [0, 1].map((i) => ({
      ...place,
      y: place.y + i * (rowHeight + grid.rowGap),
      height: rowHeight,
    }));
  };
  const columns = (place: UiRect, count: number): UiRect[] => {
    const each = Math.floor((place.width - (count - 1) * grid.columnGap) / count);
    return Array.from({ length: count }, (_, i) => ({
      ...place,
      x: place.x + i * (each + grid.columnGap),
      width: each,
    }));
  };
  const answers = rows({ x: left, y: promptTop + under, width, height: grid.height });

  const menu = {
    x: left,
    y: menuLineTop + under,
    width,
    height: B.menuHeight - B.pad.top - under - B.pad.bottom,
  };
  const F = B.families;
  const widths = options.families.map(({ name }) =>
    Math.max(Math.round((F.width * ui.width) / BASE_WIDTH), Math.ceil(name) + 2 * F.padX),
  );
  const count = widths.length;
  // One over the other, they are as wide as the widest, its drawing beside its name.
  const column = Math.max(0, ...widths) + F.tile + 2;
  const taken = compact ? column : widths.reduce((sum, each) => sum + each, (count - 1) * F.gap);
  const beside = count === 0 ? 0 : taken + F.divide;
  const third = Math.floor((menu.height - 2 * F.rowGap) / 3);
  const inThirds = (place: UiRect, rowsIn: number): UiRect[] =>
    Array.from({ length: rowsIn }, (_, i) => ({
      ...place,
      y: place.y + i * (third + F.rowGap),
      height: third,
    }));
  const atRight = { ...menu, x: left + width - taken, width: taken };
  const families = (
    compact
      ? inThirds(atRight, count)
      : widths.map((each, i) => ({
          ...atRight,
          x: atRight.x + widths.slice(0, i).reduce((sum, one) => sum + one + F.gap, 0),
          width: each,
        }))
  ).map((rect) => pictured(rect, F.tile, compact));
  const divider =
    count === 0 ? null : { ...menu, x: atRight.x - Math.ceil(F.divide / 2), width: 1 };
  const room = { ...menu, width: width - beside };
  const pages = options.families.map(({ holds }) => {
    const cells = compact ? inThirds(room, holds) : columns(room, holds);
    return cells.map((rect) => {
      const wide = compact || rect.width >= BESIDE_FROM;
      return pictured(rect, wide ? B.spells.tile : F.tile, wide);
    });
  });
  const [upper] = rows(room);
  const attacks = !compact
    ? columns(room, options.attacks)
    : options.attacks === 1 && upper !== undefined
      ? [{ ...upper, y: room.y + Math.floor((room.height - upper.height) / 2) }]
      : rows(room).slice(0, options.attacks);

  const gestureText = text(top, B.gestureLines);
  const bar = B.gestureBar;
  const gesture = {
    text: gestureText,
    bar: { x: left, y: top + B.gestureLines * line + bar.gap, width, height: bar.height },
  };

  const C = battleCardStyle(ui);
  const farX = Math.round(ui.width - C.side - C.width);
  // Compact, the cards stand side by side, each over its creature.
  const wildCard = card(C, compact ? farX : C.side, C.top, false, options.trust);
  const playerHeight = cardHeight(C, true, false);
  const playerCard = card(
    C,
    compact ? C.side : farX,
    compact ? C.top : tallTop - C.aboveBand - playerHeight,
    true,
    false,
  );

  const parts = {
    band,
    column: { x: band.x, y: band.y, width: B.column, height: band.height },
    message: text(top, B.messageLines),
    menuLine: text(menuLineTop, 1),
    attacks,
    families,
    divider,
    pages,
    prompt: text(promptTop, 1),
    mates: answers.flatMap((row) => columns(row, TEAM_SLOTS / 2)),
    answers,
    gesture,
    wildCard,
    playerCard,
  };

  // The shiki stays clear of the wild card at its tallest, so it never moves when trust shows.
  const size = options.creatureSize;
  const A = BATTLE_ARENA;
  const wildCardBottom = C.top + cardHeight(C, false, true);
  if (compact) {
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
    tallTop - Math.round(size * (1 - A.shikiInBand)),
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

/** From this wide, a cell has its drawing beside its name, and its gesture under it. */
const BESIDE_FROM = 100;
/** What `BATTLE_BAND.families.width` is measured on. */
const BASE_WIDTH = 640;

/** The tile of a team cell that shows its creature, inside its border (#606). */
export const faceOf = (cell: UiRect, { face }: BattleBandStyle): UiRect => ({
  x: cell.x + 1,
  y: cell.y + 1,
  width: face.width,
  height: cell.height - 2,
});

/** A cell, its drawing `size` px wide on the left, or as high on top, a line of ink between the two. */
function pictured(rect: UiRect, size: number, beside: boolean): PictureCell {
  const { x, y, width, height } = rect;
  return beside
    ? {
        rect,
        tile: { x: x + 1, y: y + 1, width: size, height: height - 2 },
        text: { x: x + size + 2, y, width: width - size - 2, height },
        beside,
      }
    : {
        rect,
        tile: { x: x + 1, y: y + 1, width: width - 2, height: size - 1 },
        text: { x, y: y + size, width, height: height - size },
        beside,
      };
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
