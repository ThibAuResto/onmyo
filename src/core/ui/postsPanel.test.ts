import { describe, expect, it } from 'vitest';
import { SPECIES } from '../../../data/combat/creatures';
import { TEXTS } from '../../../data/i18n/texts';
import { PAGE_ARROW, PANEL, postsStyle, type WashiFont } from '../../../data/ui/washi';
import { POSTS } from '../../../data/vigil';
import { LOCALES } from '../i18n/locale';
import { Translator } from '../i18n/Translator';
import { BASE, HUGE_UI, narrowestUi, UI_REFERENCE } from '../scale';
import { metricsOf } from '../text/fontMetrics';
import { fitText, measureText } from '../text/textLayout';
import { POST_IDS } from '../vigil/vigil';
import type { UiRect } from './dialogueBand';
import { postsLayout } from './postsPanel';

const bottom = ({ y, height }: UiRect): number => y + height;

describe.each([
  ['full', narrowestUi(BASE, UI_REFERENCE)],
  ['compact', HUGE_UI],
])('the panel of the posts, %s (#533)', (_, ui) => {
  const at = postsLayout(ui);
  const style = postsStyle(ui);

  it('fits the interface, each part under the one before', () => {
    expect(at.panel.x).toBeGreaterThanOrEqual(0);
    expect(at.panel.y).toBeGreaterThanOrEqual(0);
    expect(at.panel.x + at.panel.width + PANEL.shadow.x).toBeLessThanOrEqual(ui.width);
    expect(bottom(at.panel) + PANEL.shadow.y).toBeLessThanOrEqual(ui.height);
    const [card, slot] = [at.cards[0]?.rect, at.slots[0]?.rect];
    if (card === undefined || slot === undefined) throw new Error('empty panel');
    expect(bottom(at.title)).toBeLessThanOrEqual(card.y);
    expect(bottom(card)).toBeLessThanOrEqual(at.note.y);
    expect(bottom(at.note)).toBeLessThanOrEqual(slot.y);
    expect(bottom(slot)).toBeLessThan(at.button.y);
    expect(bottom(at.button)).toBeLessThan(bottom(at.panel) - PANEL.innerLineInset);
  });

  it('keeps cards and slots side by side, inside the panel, clear of the arrows', () => {
    for (const row of [at.cards, at.slots]) {
      row.forEach(({ rect, icon }, i) => {
        const next = row[i + 1]?.rect;
        if (next !== undefined) expect(rect.x + rect.width).toBeLessThan(next.x);
        expect(icon.x).toBeGreaterThanOrEqual(rect.x);
        expect(icon.x + icon.width).toBeLessThanOrEqual(rect.x + rect.width);
        expect(bottom(icon)).toBeLessThanOrEqual(bottom(rect));
      });
      const [first, last] = [row[0]?.rect, row.at(-1)?.rect];
      const room = PAGE_ARROW.inset + PAGE_ARROW.width;
      expect(first?.x).toBeGreaterThanOrEqual(at.panel.x + room);
      expect((last?.x ?? 0) + (last?.width ?? 0)).toBeLessThanOrEqual(
        at.panel.x + at.panel.width - room,
      );
    }
    expect(at.cards).toHaveLength(POST_IDS.length);
  });

  it.each(LOCALES)('holds its texts, %s', (locale) => {
    const t = new Translator(TEXTS, locale);
    const wide = (text: string, { font, size }: { font: WashiFont; size: number }): number =>
      measureText(text, metricsOf(font), size);
    expect(wide(t.t('vigil.title'), style.title)).toBeLessThanOrEqual(at.title.width);
    const names: string[] = Object.values(SPECIES).map(({ name }) => name);
    const holders = Object.values(POSTS).map(({ holder }) => t.t(holder.name));
    const card = at.cards[0];
    if (card === undefined) throw new Error('no card');
    const inside = card.rect.width - 2;
    for (const text of [...names, ...holders, ...Object.values(POSTS).map((p) => t.t(p.name))]) {
      expect(wide(text, style.name), text).toBeLessThanOrEqual(inside);
    }
    if (card.how !== null) {
      for (const key of ['vigil.school', 'vigil.how.tame', 'vigil.how.bind']) {
        expect(wide(t.t(key), style.how), key).toBeLessThanOrEqual(inside);
      }
    }
    const label = wide(t.t('vigil.night'), style.button.text) + style.button.moon;
    expect(label + style.button.gap).toBeLessThanOrEqual(at.button.width - 2 * style.button.line);
    const { font, size } = style.note;
    const longest = (all: readonly string[]): string =>
      all.reduce((a, b) => (wide(b, style.note) > wide(a, style.note) ? b : a));
    const posts = Object.values(POSTS).map(({ name }) => t.t(name));
    const params = {
      name: longest(names.concat(holders)),
      who: longest(names.concat(holders)),
      post: longest(posts),
      does: longest(['keys', 'mouse', 'touch'].map((by) => t.t(`vigil.press.${by}`))),
    };
    const says = [
      'help',
      'helpKeys',
      'put',
      'carry',
      'drop',
      'swap',
      'holder',
      'remove',
      'tooTired',
      'nightHelp',
    ];
    for (const key of [...says, 'does.tame', 'does.bind']) {
      const text = t.t(`vigil.${key}`, params);
      const fit = fitText(text, metricsOf(font), size, { width: at.note.width, maxLines: 2 });
      expect(fit, text).toMatchObject({ fits: true });
    }
  });
});
