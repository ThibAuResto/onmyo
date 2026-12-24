/** What the spells paint, in plain rectangles on whole pixels: in a fight, and on the map. */
import type Phaser from 'phaser';
import { FEET, REVEAL, type Foot } from '../../data/traces';
import { hash } from '../core/art/noise';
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

/** One print, lit from within, its shadow under it: it shows on grass as on earth, by day and by night. */
export function drawPrint(
  g: Phaser.GameObjects.Graphics,
  foot: Foot,
  { x, y, turn }: Print,
  shown: number,
): void {
  const art: readonly string[] = FEET[foot].art;
  const size = { x: art[0]?.length ?? 0, y: art.length };
  const cells = art.flatMap((row, j) =>
    [...row].flatMap((cell, i) => (cell === '#' ? [turned(i, j, size, turn)] : [])),
  );
  g.fillStyle(REVEAL.ink, shown * 0.7);
  for (const c of cells) g.fillRect(x + c.x, y + c.y + 1, 1, 1);
  g.fillStyle(REVEAL.light, shown);
  for (const c of cells) g.fillRect(x + c.x, y + c.y, 1, 1);
}
