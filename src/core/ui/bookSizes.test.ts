import { describe, expect, it } from 'vitest';
import { TEAM_SIZE } from '../../../data/combat/creatures';
import { ISLAND_HELP } from '../../../data/keysHelp';
import {
  BOOK,
  keysPageStyle,
  storyPageStyle,
  TEAM_PAGE,
  teamPageStyle,
} from '../../../data/ui/washi';
import { bookLayout } from './book';
import type { UiRect } from './dialogueBand';
import { everySize } from './everySize';
import { keysPageLayout } from './keysPage';
import { storyPageLayout } from './storyPage';
import { HALF_BODY, pitchIn, teamPageLayout } from './teamPage';

const inside = (box: UiRect, outer: UiRect): boolean =>
  box.x >= outer.x &&
  box.y >= outer.y &&
  box.x + box.width <= outer.x + outer.width &&
  box.y + box.height <= outer.y + outer.height;

it('knows the window where the notebook overflowed', () => {
  expect(everySize()).toContainEqual({ width: 560, height: 315 });
});

describe.each(everySize())('the notebook on $width×$height', (ui) => {
  const { left, right, panel } = bookLayout(ui);
  const first = (left ?? right).body;

  it('keeps on its pages all that does not scroll', () => {
    const team = teamPageLayout(ui);
    const story = storyPageLayout(ui);
    const keys = keysPageLayout(ui);
    const still = [
      ...team.attacks,
      ...(team.left ? [team.left.picture, team.left.name, team.left.how, team.left.can] : []),
      ...(story.left ? [story.left.now, story.left.head, ...story.left.years] : []),
      ...keys.island.flatMap(({ caps, label }) => [caps, label]),
      keys.note,
    ];
    for (const box of still) expect(inside(box, first)).toBe(true);
    expect(keys.island).toHaveLength(ISLAND_HELP.length);
    expect(team.left?.picture.height ?? TEAM_PAGE.picture.height).toBeGreaterThan(80);
  });

  it('gives what scrolls a place on the page, and its bar one in the margin', () => {
    const { list, long, rows } = teamPageLayout(ui);
    const { told } = storyPageLayout(ui);
    const { fight } = keysPageLayout(ui);
    const { gap, width } = BOOK.bar;
    for (const [view, line] of [
      [list, teamPageStyle(ui).row.height],
      [told, storyPageStyle(ui).told.height],
      [fight, keysPageStyle(ui).fight.text.height],
    ] as const) {
      expect(inside(view, right.body)).toBe(true);
      expect(view.height).toBeGreaterThan(2 * line);
      expect(Number.isInteger(view.x) && Number.isInteger(view.y)).toBe(true);
      expect(view.x + view.width + gap + width).toBeLessThan(panel.x + panel.width - 2);
    }
    const last = rows[TEAM_SIZE - 1]?.rect;
    expect((last?.y ?? 0) + (last?.height ?? 0) - list.y).toBe(long);
  });

  it('stands the whole team in its picture', () => {
    const picture = teamPageLayout(ui).left?.picture;
    if (picture === undefined) return;
    const pitch = pitchIn(picture.width, TEAM_SIZE + 1, teamPageStyle(ui).picture.pitch);
    expect(TEAM_SIZE * pitch + 2 * HALF_BODY).toBeLessThanOrEqual(picture.width);
    expect(pitch).toBeGreaterThan(30);
  });
});
