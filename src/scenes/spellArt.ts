/** What the spells paint, in plain rectangles on whole pixels: in a fight, and on the map. */
import type Phaser from 'phaser';
import { ACTION_ICONS, ICON_INKS, ICON_SIZE } from '../../data/ui/actionIcons';
import { FEET, REVEAL, type Foot } from '../../data/traces';
import { hash } from '../core/art/noise';
import type { UiRect } from '../core/ui/dialogueBand';
import type { SpellFrame } from '../core/combat/spellEffect';
import { inkReach, turned, type Point, type Print } from '../core/world/traces';

/** One layer of a spell's effect, for this frame. */
export function paintDabs(g: Phaser.GameObjects.Graphics, dabs: SpellFrame['behind']): void {
  g.clear();
  for (const { x, y, w, h, color, alpha } of dabs) g.fillStyle(color, alpha).fillRect(x, y, w, h);
}

/** The edge of the ink as it runs out: a broken ring of drops, thinner and thinner. */
export function drawInk(g: Phaser.GameObjects.Graphics, from: Point, ms: number): void {
  const t = ms / REVEAL.runMs;
  if (t >= 1.3) return;
  const reach = inkReach(ms);
  const alpha = Math.min(1, (1.3 - t) / 0.6);
  const drops = Math.round(reach * 0.55);
  for (let i = 0; i < drops; i++) {
    if (hash(i, 3, 211) > 0.8) continue;
    const angle = (i / drops) * 2 * Math.PI;
    const back = hash(i, 1, 211) * 14 * t;
    const x = Math.round(from.x + Math.cos(angle) * (reach - back));
    const y = Math.round(from.y + Math.sin(angle) * (reach - back));
    const size = 2 + Math.floor(hash(i, 2, 211) * 3 * (1.2 - Math.min(1, t)));
    g.fillStyle(REVEAL.ink, alpha * 0.75).fillRect(x, y, size + 1, size);
    if (i % 4 === 0) g.fillStyle(REVEAL.light, alpha).fillRect(x, y, 2, 2);
  }
}

interface Dab {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

/** The prints already worked out, by foot and turn: dozens show at once, each frame. */
const prints = new Map<string, readonly Dab[]>();

/** A print in as few rectangles as its rows allow. */
function dabsOf(foot: Foot, turn: Print['turn']): readonly Dab[] {
  const key = `${foot}:${turn}`;
  const known = prints.get(key);
  if (known !== undefined) return known;
  const art: readonly string[] = FEET[foot].art;
  const size = { x: art[0]?.length ?? 0, y: art.length };
  const dabs = art.flatMap((row, j) =>
    [...row.matchAll(/#+/g)].map(({ index, 0: run }) => {
      const a = turned(index, j, size, turn);
      const b = turned(index + run.length - 1, j, size, turn);
      return {
        x: Math.min(a.x, b.x),
        y: Math.min(a.y, b.y),
        w: Math.abs(a.x - b.x) + 1,
        h: Math.abs(a.y - b.y) + 1,
      };
    }),
  );
  prints.set(key, dabs);
  return dabs;
}

/** One print, lit from within, its shadow under it: it shows on grass as on earth, by day and by night. */
export function drawPrint(
  g: Phaser.GameObjects.Graphics,
  foot: Foot,
  { x, y, turn }: Print,
  shown: number,
): void {
  const dabs = dabsOf(foot, turn);
  g.fillStyle(REVEAL.ink, shown * 0.7);
  for (const d of dabs) g.fillRect(x + d.x, y + d.y + 1, d.w, d.h);
  g.fillStyle(REVEAL.light, shown);
  for (const d of dabs) g.fillRect(x + d.x, y + d.y, d.w, d.h);
}

/** What an action of the battle menu looks like (#604), in the middle of its tile. */
export function drawActionIcon(
  g: Phaser.GameObjects.Graphics,
  action: keyof typeof ACTION_ICONS,
  tile: UiRect,
  alpha: number,
): void {
  const left = tile.x + Math.round((tile.width - ICON_SIZE) / 2);
  const top = tile.y + Math.round((tile.height - ICON_SIZE) / 2);
  ACTION_ICONS[action].forEach((row, y) => {
    for (const { index, 0: run } of row.matchAll(/([a-z])\1*/g)) {
      const ink = ICON_INKS[run.charAt(0) as keyof typeof ICON_INKS];
      g.fillStyle(parseInt(ink.slice(1), 16), alpha);
      g.fillRect(left + index, top + y, run.length, 1);
    }
  });
}
