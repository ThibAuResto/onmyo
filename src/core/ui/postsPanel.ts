import { PANEL, postsStyle } from '../../../data/ui/washi';
import type { Size } from '../scale';
import { POST_IDS } from '../vigil/vigil';
import type { UiRect } from './dialogueBand';

/** A post's card: its texts are centred on it. */
interface PostCard {
  readonly rect: UiRect;
  readonly name: UiRect;
  readonly icon: UiRect;
  readonly who: UiRect;
  /** What they will do; null where the card has no room for it. */
  readonly how: UiRect | null;
}

interface TraySlot {
  readonly rect: UiRect;
  readonly icon: UiRect;
}

/** Every part of the panel of the posts, in interface pixels. */
export interface PostsLayout {
  readonly panel: UiRect;
  readonly title: UiRect;
  /** One for each post, in their order. */
  readonly cards: readonly PostCard[];
  readonly note: UiRect;
  /** One page of creatures. */
  readonly slots: readonly TraySlot[];
  readonly button: UiRect;
}

/** The panel, centred on an interface `ui` wide and high. */
export function postsLayout(ui: Size): PostsLayout {
  const p = postsStyle(ui);
  const height =
    p.headerHeight +
    p.card.height +
    p.noteTop +
    p.noteHeight +
    p.slot.height +
    p.buttonTop +
    p.button.height +
    p.bottom;
  const panel = {
    x: Math.round((ui.width - p.width) / 2),
    y: Math.round((ui.height - height) / 2),
    width: p.width,
    height,
  };
  const left = panel.x + p.padX;
  const inner = p.width - 2 * p.padX;
  const cardsY = panel.y + p.headerHeight;
  const width = Math.floor((inner - (POST_IDS.length - 1) * p.card.gap) / POST_IDS.length);
  const howTop = p.card.whoTop + p.card.line;
  const cards = POST_IDS.map((_, i): PostCard => {
    const x = left + i * (width + p.card.gap);
    const line = (top: number): UiRect => ({ x, y: cardsY + top, width, height: p.card.line });
    return {
      rect: { x, y: cardsY, width, height: p.card.height },
      name: line(p.card.nameTop),
      icon: {
        x: x + Math.round((width - p.card.icon) / 2),
        y: cardsY + p.card.iconTop,
        width: p.card.icon,
        height: p.card.icon,
      },
      who: line(p.card.whoTop),
      how: howTop + p.card.line <= p.card.height ? line(howTop) : null,
    };
  });
  const noteY = cardsY + p.card.height + p.noteTop;
  const trayY = noteY + p.noteHeight;
  const tray = p.slots * p.slot.width + (p.slots - 1) * p.slot.gap;
  const trayX = left + Math.floor((inner - tray) / 2);
  const slots = Array.from({ length: p.slots }, (_, i): TraySlot => {
    const rect = {
      x: trayX + i * (p.slot.width + p.slot.gap),
      y: trayY,
      width: p.slot.width,
      height: p.slot.height,
    };
    const { icon } = p.slot;
    return {
      rect,
      icon: {
        x: rect.x + Math.floor((rect.width - icon) / 2),
        y: rect.y + Math.floor((rect.height - icon) / 2),
        width: icon,
        height: icon,
      },
    };
  });
  return {
    panel,
    title: { x: left, y: panel.y, width: inner - PANEL.seal.size, height: p.headerHeight },
    cards,
    note: { x: left, y: noteY, width: inner, height: p.noteHeight },
    slots,
    button: {
      x: panel.x + Math.round((p.width - p.button.width) / 2),
      y: trayY + p.slot.height + p.buttonTop,
      width: p.button.width,
      height: p.button.height,
    },
  };
}
