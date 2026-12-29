import { isCompact, PANEL, SAVED_SCROLL, saveStyle } from '../../../data/ui/washi';
import { SLOTS, type Slot, type SlotLock } from '../save/Saves';
import type { Size } from '../scale';
import type { UiRect } from './dialogueBand';

/** A slot: its cell, the box of its name, and the box of its detail under it. */
interface SlotLayout {
  readonly rect: UiRect;
  readonly name: UiRect;
  readonly detail: UiRect;
}

/** A button of the right column, and the box of its label. */
interface ButtonLayout {
  readonly rect: UiRect;
  readonly label: UiRect;
}

/** Every part of the save menu, in interface pixels. */
export interface SaveMenuLayout {
  readonly panel: UiRect;
  /** True when the slots and the buttons share one place: only one of them shows. */
  readonly paged: boolean;
  /** Where the scroll of a saved game is, before the title. */
  readonly scroll: { readonly x: number; readonly y: number };
  /** The title's box, in the header, clear of the seal. */
  readonly title: UiRect;
  /** The faint line under the header. */
  readonly headerLine: UiRect;
  readonly slots: readonly SlotLayout[];
  /** The dotted line left of the buttons. */
  readonly divider: UiRect;
  /** One per SAVE_BUTTONS, in order. */
  readonly buttons: readonly ButtonLayout[];
  /** The faint line over the message. */
  readonly footerLine: UiRect;
  /** The message's box, across the footer… */
  readonly message: UiRect;
  /** …or right of a question's diamond, which is centred on `mark`. */
  readonly marked: UiRect;
  readonly mark: { readonly x: number; readonly y: number };
}

/** The right column, top to bottom: each one's label is the text `save.<key>`. */
export const SAVE_BUTTONS = ['settings', 'export', 'import', 'erase', 'home', 'close'] as const;
export type SaveButton = (typeof SAVE_BUTTONS)[number];

const SLOT_COUNT = SLOTS.length;
const BUTTON_COUNT = SAVE_BUTTONS.length;

/**
 * The save menu (GAME_DESIGN.md §9.1, « Sauvegarde »): a panel centred on an
 * interface `ui` wide and high, the slots on the left, the buttons on the right.
 */
export function saveMenuLayout(ui: Size): SaveMenuLayout {
  const { width, height, padX, header, bodyTop, slot, columnGap, buttons, footer } = saveStyle(ui);
  const paged = isCompact(ui);
  const panel = {
    x: Math.round((ui.width - width) / 2),
    y: Math.round((ui.height - height) / 2),
    width,
    height,
  };
  const left = panel.x + padX;
  const contentRight = panel.x + width - padX;

  // After the scroll that shows on the map (#481).
  const scroll = {
    x: left,
    y: panel.y + Math.round((header.height - SAVED_SCROLL.height) / 2),
  };
  const titleX = left + SAVED_SCROLL.width + SAVED_SCROLL.titleGap;
  const title = {
    x: titleX,
    y: panel.y + Math.round((header.height - header.title.height) / 2),
    width: panel.x + width - PANEL.seal.size - header.title.sealGap - titleX,
    height: header.title.height,
  };
  const headerLine = line(panel, panel.y + header.height - 1);

  // Compact, the slots and the buttons take the same place, one at a time.
  const slotWidth = width - 2 * padX - (paged ? 0 : buttons.width + columnGap);
  const top = headerLine.y + 1 + bodyTop;
  const slots = Array.from({ length: SLOT_COUNT }, (_, i): SlotLayout => {
    const rect = {
      x: left,
      y: top + i * (slot.height + slot.gap),
      width: slotWidth,
      height: slot.height,
    };
    const textWidth = slotWidth - 2 * slot.padX;
    return {
      rect,
      name: {
        x: left + slot.padX,
        y: rect.y + slot.name.top,
        width: textWidth,
        height: slot.name.height,
      },
      detail: {
        x: left + slot.padX,
        y: rect.y + slot.detail.top,
        width: textWidth,
        height: slot.detail.height,
      },
    };
  });
  const slotsBottom = top + SLOT_COUNT * slot.height + (SLOT_COUNT - 1) * slot.gap;

  const divider = { x: left + slotWidth + columnGap, y: top, width: 1, height: slotsBottom - top };
  const buttonX = paged ? left : divider.x + buttons.padLeft;
  const buttonWidth = contentRight - buttonX;
  const buttonList = Array.from({ length: BUTTON_COUNT }, (_, i): ButtonLayout => {
    const rect = {
      x: buttonX,
      y: top + i * (buttons.height + buttons.gap),
      width: buttonWidth,
      height: buttons.height,
    };
    return {
      rect,
      label: {
        x: rect.x + buttons.padX,
        y: rect.y + PANEL.border,
        width: rect.width - 2 * buttons.padX,
        height: rect.height - 2 * PANEL.border,
      },
    };
  });

  const footerLine = line(panel, panel.y + height - footer.height);
  const below = footerLine.y + 1;
  const room = panel.y + height - PANEL.border - below;
  const message = {
    x: left,
    y: below + Math.round((room - footer.text.height) / 2),
    width: contentRight - left,
    height: footer.text.height,
  };
  const shift = footer.mark + footer.markGap;
  return {
    panel,
    paged,
    scroll,
    title,
    headerLine,
    slots,
    divider,
    buttons: buttonList,
    footerLine,
    message,
    marked: { ...message, x: message.x + shift, width: message.width - shift },
    mark: { x: message.x + footer.mark / 2, y: message.y + message.height / 2 },
  };
}

/** A 1 px line across the panel, inside its border, at `y`. */
function line(panel: UiRect, y: number): UiRect {
  return { x: panel.x + PANEL.border, y, width: panel.width - 2 * PANEL.border, height: 1 };
}

/** What a confirm on a slot does: says it is the one played, asks first, or switches. */
export type SlotPick = 'here' | 'ask' | 'switch';

/**
 * A confirm on `slot`. Taken by another tab, the slot played can be picked to
 * take it back (#162). Leaving a locked slot drops a game that was never
 * saved (#63): the first confirm asks, the second one (`asked`) switches.
 */
export function pickSlot(
  slot: Slot,
  current: Slot,
  lock: SlotLock | null,
  asked: boolean,
): SlotPick {
  if (slot === current && lock !== 'taken') return 'here';
  return lock !== null && !asked ? 'ask' : 'switch';
}
