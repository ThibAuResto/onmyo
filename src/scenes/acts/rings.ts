/** A gesture on the map: a red ring that goes to the yellow one. */
import type Phaser from 'phaser';
import { GUARD_WALK } from '../../../data/guardWalk';
import { RINGS, ROPE } from '../../../data/rings';
import type { GestureResult } from '../../core/combat/GestureRun';
import type { GestureDef } from '../../core/combat/model';
import { toneOf } from './mirage';
import { playSfx } from '../../audio/playSfx';
import type { ActStage } from './stage';

export interface Circle {
  readonly x: number;
  readonly y: number;
  readonly rx: number;
  readonly ry: number;
}

const BEAD = [
  [1, 5, 'ink'],
  [0, 3, 'tone'],
] as const;

/** Beads on the circle, `scale` times its size: inked, to show on snow as on sand. */
export function beads(
  drawn: Phaser.GameObjects.Graphics,
  { x, y, rx, ry }: Circle,
  scale: number,
  tone: string,
  alpha: number,
  grown = 0,
): void {
  const { circle, ink } = GUARD_WALK;
  const count = Math.round((Math.PI * (rx + ry) * scale) / circle.gap);
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const [bx, by] = [
      Math.round(x + Math.cos(angle) * rx * scale),
      Math.round(y + Math.sin(angle) * ry * scale),
    ];
    for (const [out, size, which] of BEAD)
      drawn
        .fillStyle(toneOf(which === 'ink' ? ink : tone), alpha)
        .fillRect(bx - 1 - out - grown, by - 1 - out - grown, size + grown * 2, size + grown * 2);
  }
}

/**
 * One gesture round `on`: pressed once, as the red ring closes on the yellow one; or
 * held, the red one growing all the while, and let go as they touch.
 */
export async function ringGesture(
  stage: ActStage,
  def: GestureDef,
  label: string,
  on: { readonly x: number; readonly y: number },
): Promise<GestureResult> {
  const { rx, ry, from, grown, fill } = RINGS;
  const { waiting, closing } = GUARD_WALK;
  const drawn = stage.scene.add.graphics().setDepth(Number.MAX_SAFE_INTEGER);
  const circle: Circle = { x: on.x, y: on.y + RINGS.down, rx, ry };
  const result = await stage.gesture(def, label, (ms, heldMs) => {
    const [at, target, near] =
      def.kind === 'tap'
        ? [ms, def.targetMs, def.toleranceMs]
        : [heldMs, (def.minMs + def.maxMs) / 2, (def.maxMs - def.minMs) / 2];
    const now = Math.abs(at - target) <= near;
    const share = Math.min(1.25, at / target);
    const scale =
      def.kind === 'tap' ? from.tap - (from.tap - 1) * share : from.hold + (1 - from.hold) * share;
    drawn.clear();
    if (now) drawn.fillStyle(toneOf(waiting), fill).fillEllipse(circle.x, circle.y, rx * 2, ry * 2);
    beads(drawn, circle, 1, waiting, 1, now ? grown.now : grown.waiting);
    beads(drawn, circle, Math.max(0.1, scale), closing, 1, grown.waiting);
  });
  drawn.destroy();
  return result;
}

/** The other gesture of Musubi: a rope one draws in, held as long as it takes. Let go too soon, it slackens. */
export async function tieRope(
  stage: ActStage,
  on: { readonly x: number; readonly y: number },
): Promise<void> {
  const { scene } = stage;
  const { def, prompt, from, rx, ry, tone, strands } = ROPE;
  const drawn = scene.add.graphics().setDepth(Number.MAX_SAFE_INTEGER);
  for (;;) {
    const result = await stage.gesture(def, prompt, (_, heldMs) => {
      const share = Math.min(1, heldMs / def.minMs);
      const tight = from - (from - 1) * share;
      drawn.clear();
      for (let i = 0; i < strands; i++)
        beads(drawn, { x: on.x, y: on.y + i * 4, rx, ry }, tight, tone, 1, share === 1 ? 2 : 0);
    });
    if (result === 'success') break;
    playSfx(scene, 'bindFails');
  }
  playSfx(scene, 'taut');
  await stage.wait(ROPE.tiedMs);
  drawn.destroy();
}
