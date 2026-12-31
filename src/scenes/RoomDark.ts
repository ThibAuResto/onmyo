import Phaser from 'phaser';
import { LIGHT } from '../../data/light';
import { ROOM_DARK_DEPTH } from './sheets';

/** The rounds the dark opens by, from the player out: rows of pixels, no smooth gradient. */
const ROUNDS = 7;

/** A room without a fire (`EveningDef.byAkari`): the dark over it, that Akari opens round the player. */
export class RoomDark {
  private readonly whole: Phaser.GameObjects.Rectangle;
  private readonly open: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene, tone: string, width: number, height: number) {
    const multiply = Phaser.BlendModes.MULTIPLY;
    this.whole = scene.add
      .rectangle(0, 0, width, height, Phaser.Display.Color.HexStringToColor(tone).color)
      .setOrigin(0)
      .setDepth(ROOM_DARK_DEPTH)
      .setBlendMode(multiply);
    // Wide enough to cover the room wherever the player stands in it.
    const [w, h] = [width * 2, height * 2];
    const veil = `room-dark-${w}x${h}-${tone}`;
    if (!scene.textures.exists(veil)) {
      const texture = scene.textures.createCanvas(veil, w, h);
      if (texture !== null) {
        const { context } = texture;
        context.fillStyle = tone;
        context.fillRect(0, 0, w, h);
        const [dark, lit] = [
          Phaser.Display.Color.HexStringToColor(tone),
          Phaser.Display.Color.IntegerToColor(LIGHT.color),
        ];
        for (let i = 0; i < ROUNDS; i++) {
          const near = (i + 1) / ROUNDS;
          const radius = LIGHT.radius * (1 - i / (ROUNDS + 1));
          const mix = (from: number, to: number) => Math.round(from + (to - from) * near);
          const { red, green, blue } = dark;
          // To white at the heart, a little warm on the way.
          context.fillStyle = `rgb(${mix(red, 255)}, ${mix(green, (lit.green + 255) / 2)}, ${mix(blue, (lit.blue + 255) / 2)})`;
          for (let y = -radius; y < radius; y += 2) {
            const half = 2 * Math.round(Math.sqrt(Math.max(0, radius ** 2 - (y + 1) ** 2)) / 2);
            context.fillRect(w / 2 - half, Math.round(h / 2 + y * 0.85), half * 2, 2);
          }
        }
        texture.refresh();
      }
    }
    this.open = scene.add.image(0, 0, veil).setDepth(ROOM_DARK_DEPTH).setBlendMode(multiply);
  }

  /** `shown`: how lit Akari is, from 0 to 1. */
  update(shown: number, player: Phaser.GameObjects.Sprite): void {
    this.whole.setAlpha(1 - shown);
    this.open.setAlpha(shown).setPosition(Math.round(player.x), Math.round(player.y));
  }
}
