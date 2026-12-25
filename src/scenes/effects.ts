/** The drawn effects (data/effects.ts, #326): loaded, then played on a sprite of the scene. */
import type Phaser from 'phaser';
import { EFFECT_FPS, type EffectId, effectFile, EFFECTS } from '../../data/effects';
import sheets from '../../data/effectSheets.json';

const keyOf = (id: EffectId): string => `effect-${id}`;

/** Asks for the effects not here yet. To call from `preload`. */
export function preloadEffects(scene: Phaser.Scene, ids: Iterable<EffectId>): void {
  for (const id of new Set(ids)) {
    if (scene.textures.exists(keyOf(id))) continue;
    const { width: frameWidth, height: frameHeight, frames } = sheets[id];
    const cut = { frameWidth, frameHeight, endFrame: frames - 1 };
    scene.load.spritesheet(keyOf(id), effectFile(id), cut);
  }
}

/** What an effect plays on, hidden until then. */
export function addEffectSprite(scene: Phaser.Scene): Phaser.GameObjects.Sprite {
  // Its origin at the corner: whole pixels, whatever the size of the frame.
  return scene.add.sprite(0, 0, '__DEFAULT').setOrigin(0, 0).setVisible(false);
}

interface EffectPlay {
  /** Where it stands: the feet of a target, the foot of a fire. */
  readonly at: { readonly x: number; readonly y: number };
  /** Effects go right: mirrored, they go left. */
  readonly toLeft?: boolean;
}

export function playEffect(
  sprite: Phaser.GameObjects.Sprite,
  id: EffectId,
  { at, toLeft = false }: EffectPlay,
): void {
  const key = keyOf(id);
  // A file that did not come: no effect, and the game goes on.
  if (!sprite.scene.textures.exists(key)) return;
  const { anims } = sprite.scene;
  if (!anims.exists(key)) {
    const frames = anims.generateFrameNumbers(key);
    anims.create({ key, frames, frameRate: EFFECT_FPS });
  }
  const loop = EFFECTS[id].loop === true;
  const { width, x, y } = sheets[id];
  sprite
    .setFlipX(toLeft)
    .setPosition(at.x - (toLeft ? width - x : x), at.y - y)
    .setVisible(true)
    .play({ key, repeat: loop ? -1 : 0, hideOnComplete: !loop });
}
