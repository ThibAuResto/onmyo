import type Phaser from 'phaser';
import type { ArenaDef } from '../../data/combat/arenas';

/** Where the arena is drawn, in world pixels: its whole size, and the line where the ground starts. */
export interface ArenaBox {
  readonly width: number;
  readonly height: number;
  readonly ground: number;
}

/**
 * The place a fight happens in, drawn as a woodblock print: a sky in bands,
 * the hills, what stands there, the ground. Whole pixels, flat colours.
 */
export function drawArena(g: Phaser.GameObjects.Graphics, def: ArenaDef, box: ArenaBox): void {
  const { width, height, ground } = box;
  const band = Math.ceil(ground / def.sky.length);
  def.sky.forEach((color, i) => {
    g.fillStyle(color).fillRect(0, i * band, width, band);
  });
  if (def.moon !== null) {
    const { x, y, size, color, halo } = def.moon;
    const at = { x: Math.round(x * width), y: Math.round(y * ground) };
    disc(g, at.x, at.y, Math.round(size * 1.35), halo);
    disc(g, at.x, at.y, size, color);
  }
  // Two rows of hills, the far one paler. A slow wave cut in steps of 4 px: still pixels.
  def.hills.forEach(({ color, rise, wave }, row) => {
    g.fillStyle(color);
    for (let x = 0; x < width; x += 4) {
      const swell =
        Math.sin((x / width) * wave + row * 2) + Math.sin((x / width) * wave * 2.3) * 0.4;
      const top = Math.round((rise * (1 + swell * 0.45)) / 2) * 2;
      g.fillRect(x, ground - top, 4, top);
    }
  });
  if (def.torii !== null) drawTorii(g, Math.round(width / 2), ground, def.torii);
  g.fillStyle(def.ground).fillRect(0, ground, width, height - ground);
  // The ground's edge, then tufts or stones, always the same ones.
  g.fillStyle(def.groundLight).fillRect(0, ground, width, 2);
  for (let i = 0; i < 46; i++) {
    const x = (i * 97 + 31) % width;
    const y = ground + 10 + ((i * 53) % Math.max(1, height - ground - 14));
    g.fillStyle(i % 3 === 0 ? def.groundLight : def.groundDark);
    g.fillRect(x, y, 6, 2).fillRect(x + 2, y - 2, 2, 2);
  }
}

/** A disc in steps of 2 px. */
function disc(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  r: number,
  color: number,
): void {
  g.fillStyle(color);
  for (let dy = -r; dy < r; dy += 2) {
    const half = Math.round(Math.sqrt(r * r - (dy + 1) * (dy + 1)) / 2) * 2;
    g.fillRect(x - half, y + dy, half * 2, 2);
  }
}

/** The shrine's gate, far behind, and its two lanterns. */
function drawTorii(
  g: Phaser.GameObjects.Graphics,
  x: number,
  ground: number,
  { color, dark, light }: { readonly color: number; readonly dark: number; readonly light: number },
): void {
  g.fillStyle(dark).fillRect(x - 58, ground - 98, 116, 6);
  g.fillRect(x - 64, ground - 102, 8, 6).fillRect(x + 56, ground - 102, 8, 6);
  g.fillStyle(color)
    .fillRect(x - 56, ground - 92, 112, 6)
    .fillRect(x - 44, ground - 72, 88, 6);
  for (const side of [-1, 1]) {
    const post = x + side * 36 - 4;
    g.fillStyle(color).fillRect(post, ground - 86, 8, 86);
    g.fillStyle(dark)
      .fillRect(post + 6, ground - 86, 2, 86)
      .fillRect(post - 2, ground - 8, 12, 8);
    const lamp = x + side * 88;
    g.fillStyle(dark)
      .fillRect(lamp - 10, ground - 34, 20, 4)
      .fillRect(lamp - 6, ground - 30, 12, 12);
    g.fillRect(lamp - 2, ground - 18, 4, 12).fillRect(lamp - 8, ground - 6, 16, 6);
    g.fillStyle(light).fillRect(lamp - 4, ground - 28, 8, 8);
  }
}
