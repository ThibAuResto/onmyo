import { describe, expect, it } from 'vitest';
import { PANEL, READABILITY, SAVE_PANEL, SAVED_SCROLL } from '../../../data/ui/washi';
import { BASE, HUGE_UI, narrowestUi, UI_REFERENCE } from '../scale';
import type { UiRect } from './dialogueBand';
import { pickSlot, SAVE_BUTTONS, saveMenuLayout } from './saveMenu';

const P = SAVE_PANEL;

/** True if `inner` lies wholly inside `outer`. */
function inside(inner: UiRect, outer: UiRect): boolean {
  return (
    inner.x >= outer.x &&
    inner.y >= outer.y &&
    inner.x + inner.width <= outer.x + outer.width &&
    inner.y + inner.height <= outer.y + outer.height
  );
}

const bottom = (r: UiRect): number => r.y + r.height;
const right = (r: UiRect): number => r.x + r.width;

describe('saveMenuLayout', () => {
  const layout = saveMenuLayout(UI_REFERENCE);

  it('centres a 400×250 panel on the interface, on whole pixels', () => {
    expect(layout.panel).toEqual({ x: 120, y: 55, width: 400, height: 250 });
  });

  it('fits the narrowest interface, its shadow included', () => {
    const ui = narrowestUi(BASE, UI_REFERENCE);
    const { panel } = saveMenuLayout(ui);
    expect(panel.x).toBeGreaterThanOrEqual(0);
    expect(panel.y).toBeGreaterThanOrEqual(0);
    expect(right(panel) + PANEL.shadow.x).toBeLessThanOrEqual(ui.width);
    expect(bottom(panel) + PANEL.shadow.y).toBeLessThanOrEqual(ui.height);
  });

  it('on the compact interface, shows one column at a time, all of it in view (#137)', () => {
    const { panel, paged, slots, buttons, headerLine, footerLine, message } =
      saveMenuLayout(HUGE_UI);
    expect(paged).toBe(true);
    expect(right(panel) + PANEL.shadow.x).toBeLessThanOrEqual(HUGE_UI.width);
    expect(bottom(panel) + PANEL.shadow.y).toBeLessThanOrEqual(HUGE_UI.height);
    for (const { rect } of [...slots, ...buttons]) {
      expect(inside(rect, panel)).toBe(true);
      expect(rect.y).toBeGreaterThanOrEqual(bottom(headerLine));
      expect(bottom(rect)).toBeLessThanOrEqual(footerLine.y);
    }
    expect(inside(message, panel)).toBe(true);
  });

  it('keeps the title in the header, clear of the seal', () => {
    const { panel, scroll, title, headerLine } = layout;
    expect(scroll.x).toBe(panel.x + P.padX);
    expect(scroll.y).toBeGreaterThan(panel.y);
    expect(scroll.y + SAVED_SCROLL.height).toBeLessThan(headerLine.y);
    expect(title.x).toBe(scroll.x + SAVED_SCROLL.width + SAVED_SCROLL.titleGap);
    expect(right(title)).toBe(right(panel) - PANEL.seal.size - P.header.title.sealGap);
    expect(title.y).toBeGreaterThan(panel.y);
    expect(bottom(title)).toBeLessThanOrEqual(headerLine.y);
    expect(headerLine).toMatchObject({ y: panel.y + P.header.height - 1, height: 1 });
  });

  it('stacks the 3 slots on the left, under the header, above the footer', () => {
    const { slots, headerLine, footerLine, panel } = layout;
    expect(slots).toHaveLength(3);
    expect(slots[0]?.rect.y).toBe(bottom(headerLine) + P.bodyTop);
    slots.forEach(({ rect, name, detail }, i) => {
      expect(rect.x).toBe(panel.x + P.padX);
      expect(rect.height).toBe(P.slot.height);
      if (i > 0) expect(rect.y).toBe(bottom(slots[i - 1]?.rect ?? rect) + P.slot.gap);
      expect(inside(name, rect)).toBe(true);
      expect(inside(detail, rect)).toBe(true);
      expect(name.y + name.height).toBeLessThanOrEqual(detail.y);
    });
    expect(bottom(slots[2]?.rect ?? panel)).toBeLessThanOrEqual(footerLine.y);
  });

  it('puts settings, export, import, erase, home and close right of a dotted line, level with the slots', () => {
    const { slots, buttons, divider, panel } = layout;
    expect(buttons).toHaveLength(SAVE_BUTTONS.length);
    expect(bottom(buttons.at(-1)?.rect ?? panel)).toBeLessThanOrEqual(bottom(divider));
    const firstSlot = slots[0]?.rect ?? panel;
    expect(divider.x).toBe(right(firstSlot) + P.columnGap);
    expect(divider.width).toBe(1);
    expect(divider.y).toBe(firstSlot.y);
    expect(bottom(divider)).toBe(bottom(slots[2]?.rect ?? panel));
    buttons.forEach(({ rect, label }, i) => {
      expect(rect.x).toBe(divider.x + P.buttons.padLeft);
      expect(right(rect)).toBe(right(panel) - P.padX);
      expect(rect.y).toBe(firstSlot.y + i * (P.buttons.height + P.buttons.gap));
      expect(inside(label, rect)).toBe(true);
    });
  });

  it('lays the message line in the footer, shorter after the import mark', () => {
    const { panel, footerLine, message, marked, mark } = layout;
    expect(footerLine).toMatchObject({ y: bottom(panel) - P.footer.height, height: 1 });
    expect(message.y).toBeGreaterThanOrEqual(bottom(footerLine));
    expect(bottom(message)).toBeLessThanOrEqual(bottom(panel) - PANEL.border);
    expect(message.x).toBe(panel.x + P.padX);
    expect(right(message)).toBe(right(panel) - P.padX);
    expect(right(marked)).toBe(right(message));
    expect(marked.x).toBe(message.x + P.footer.mark + P.footer.markGap);
    expect(mark.x).toBe(message.x + P.footer.mark / 2);
    expect(mark.y).toBe(message.y + message.height / 2);
  });

  it('leaves room for the cursor left of the slots, inside the panel', () => {
    const { panel, slots } = layout;
    expect((slots[0]?.rect.x ?? 0) - P.cursor / 2 - PANEL.border).toBeGreaterThan(panel.x);
  });

  it('meets the readability rules', () => {
    for (const { size } of [
      P.header.title,
      P.slot.name,
      P.slot.detail,
      P.buttons.label,
      P.footer.text,
    ]) {
      expect(size).toBeGreaterThanOrEqual(READABILITY.minSize);
    }
  });
});

describe('a confirm on a slot', () => {
  it('on the slot played: says so, locked or not', () => {
    expect(pickSlot(2, 2, null, false)).toBe('here');
    expect(pickSlot(2, 2, 'damaged', true)).toBe('here');
  });

  it('from a readable slot: switches at once', () => {
    expect(pickSlot(3, 1, null, false)).toBe('switch');
  });

  it('from a locked slot: asks first, then switches on the second confirm (#63)', () => {
    expect(pickSlot(3, 1, 'newer', false)).toBe('ask');
    expect(pickSlot(3, 1, 'newer', true)).toBe('switch');
  });

  it('takes back the slot played from another tab, once asked (#162)', () => {
    expect(pickSlot(2, 2, 'taken', false)).toBe('ask');
    expect(pickSlot(2, 2, 'taken', true)).toBe('switch');
  });
});
