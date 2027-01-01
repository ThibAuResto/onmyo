/** The years after, from under the door (docs/year-7.md, step 13). */
import type Phaser from 'phaser';
import { WITHIN, type Heard } from '../../../data/within';
import { hushMusic } from '../../audio/music';
import { playSfx } from '../../audio/playSfx';
import { SHEET_COLUMN } from '../sheets';
import { TILE } from '../screen';
import { settle } from './barred';
import { over } from './dreams';
import { toneOf } from './mirage';
import type { Act, ActStage } from './stage';
import { LAST_DUEL } from '../../../data/lastDuel';

/** The line of light under the door, what it throws on the grass, and whoever stands in it. */
class Slit {
  /** How bright, from 0 to 1. */
  glow = 1;
  /** Where somebody is, from its middle, in px; far out when nobody. */
  x = -WITHIN.slit.half * 2;
  half: number = WITHIN.shadow.half;
  private tone: string = WITHIN.years[0]?.light ?? WITHIN.shadow.tone;
  private readonly drawn: Phaser.GameObjects.Graphics;

  constructor(private readonly scene: Phaser.Scene) {
    // Over the dark that falls on everything else.
    this.drawn = scene.add.graphics().setDepth(Number.MAX_SAFE_INTEGER - 1);
    this.draw();
  }

  /** The light goes, and is of another season when it comes back. */
  async turns(to: string): Promise<void> {
    const onUpdate = () => this.draw();
    await over(this.scene, { targets: this, glow: 0.15, duration: WITHIN.turnMs, onUpdate });
    this.tone = to;
    await over(this.scene, { targets: this, glow: 1, duration: WITHIN.turnMs, onUpdate });
  }

  async moves(from: number, to: number, half: number, ms: number): Promise<void> {
    this.x = from;
    this.half = half;
    await over(this.scene, {
      targets: this,
      x: to,
      duration: ms,
      ease: 'Linear',
      onUpdate: () => this.draw(),
    });
  }

  private draw(): void {
    const { slit, shadow } = WITHIN;
    const [cx, top] = [slit.x * TILE, Math.round(slit.y * TILE)];
    const g = this.drawn.clear();
    const tone = toneOf(this.tone);
    for (let down = 0; down < slit.falls; down += 2) {
      const share = down / slit.falls;
      const half = Math.round(slit.half + slit.spreads * share);
      const on = down < slit.high ? 1 : slit.alpha * (1 - share);
      // What stands in it is thrown as wide as the light is.
      const wide = half / slit.half;
      const [a, b] = [
        Math.max(-half, Math.min(half, Math.round((this.x - this.half) * wide))),
        Math.max(-half, Math.min(half, Math.round((this.x + this.half) * wide))),
      ];
      if (down < slit.high)
        g.fillStyle(toneOf(shadow.tone), 1).fillRect(cx - half, top + down, half * 2, 2);
      g.fillStyle(tone, on * this.glow);
      if (a > -half) g.fillRect(cx - half, top + down, a + half, 2);
      if (b < half) g.fillRect(cx + b, top + down, half - b, 2);
    }
  }
}

async function goesBy(slit: Slit, step: NonNullable<Heard['step']>): Promise<void> {
  const { shadow, slit: line } = WITHIN;
  const out = line.half + shadow.seatedHalf * 2;
  const part = (out - shadow.seatedX) / (out * 2);
  if (step === 'by') await slit.moves(-out, out, shadow.half, shadow.byMs);
  else if (step === 'sits') {
    await slit.moves(out, shadow.seatedX, shadow.half, shadow.byMs * part);
    await slit.moves(shadow.seatedX, shadow.seatedX, shadow.seatedHalf, 300);
  } else await slit.moves(shadow.seatedX, out, shadow.half, shadow.byMs * part);
}

function drawBowl(scene: Phaser.Scene): void {
  const { x, y, rim, clay, lid } = WITHIN.bowl;
  const [left, top] = [Math.round(x * TILE) - 8, Math.round(y * TILE) - 12];
  const g = scene.add.graphics().setDepth(Number.MAX_SAFE_INTEGER);
  g.fillStyle(toneOf(rim)).fillRect(left, top, 16, 13);
  g.fillStyle(toneOf(clay))
    .fillRect(left + 1, top + 6, 14, 4)
    .fillRect(left + 4, top + 10, 8, 2);
  g.fillStyle(toneOf(lid))
    .fillRect(left + 2, top + 2, 12, 3)
    .fillRect(left + 6, top, 4, 2);
}

/** Two sit side by side on the grass, and listen. */
function sitDown(stage: ActStage): void {
  const { progress } = stage;
  const { shiki, player } = stage.shikiRests();
  stage.turn('up');
  settle(player, LAST_DUEL.seated);
  if (progress.house !== null)
    shiki
      .setTexture(WITHIN.lies[progress.house], SHEET_COLUMN.down)
      .setPosition(player.x + TILE, player.y)
      .setVisible(true);
  stage.breathes(shiki, true);
}

export const yearsWithin: Act = async (stage) => {
  const { scene } = stage;
  const { eye, years, waitMs } = WITHIN;
  const { main } = scene.cameras;
  main.stopFollow();
  main.centerOn(eye.x * TILE, eye.y * TILE);
  sitDown(stage);
  const slit = new Slit(scene);
  await stage.wait(waitMs);
  for (const { says, light, step, sound, bowl, silenceMs } of years) {
    if (step !== undefined) await goesBy(slit, step);
    if (light !== undefined) await slit.turns(light);
    if (step === 'leaves') await goesBy(slit, 'sits');
    if (sound !== undefined) playSfx(scene, sound, 0.4);
    if (bowl === true) drawBowl(scene);
    await stage.wait(waitMs / 2);
    await stage.say({ id: says });
    await stage.wait(silenceMs ?? waitMs / 2);
  }
  await stage.wait(WITHIN.silenceMs);
  // What she asks, and the last words of the game, are the scene's own (data/year7.ts).
  hushMusic(scene, 0.3);
};
