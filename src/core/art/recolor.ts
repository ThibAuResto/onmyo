import type { Look, Outfit } from '../../../data/player';
import { parseHex, type Bitmap } from './pixels';

/** Colours to change, from and to. */
export type Recolor = Readonly<Record<string, string>>;

/** Ren (docs/rival.md): the boy of the pack, with ink-black hair and an indigo coat. */
export const REN_COLORS: Recolor = {
  '#d14b34': '#3d4a8a',
  '#965340': '#2a3160',
  '#548789': '#8c1c13',
  '#51614e': '#5a1410',
};

/** The outfits, light then dark, in the palette's colours. */
const OUTFIT_COLORS: Readonly<Record<Outfit, readonly [string, string]>> = {
  sea: ['#5fa8c8', '#2d6f8e'],
  moss: ['#8cbf5f', '#4f8a4b'],
  gold: ['#f6d77a', '#e0b04a'],
};

/** The sheet of the pack (CC0) each silhouette of the player comes from. */
export const LOOK_SOURCES = {
  short: 'boy.png',
  long: 'princess.png',
  curly: 'villager2.png',
} as const satisfies Record<Look, string>;

/** The colours of a silhouette in an outfit. Nobody else on the island wears them. */
export function playerColors(look: Look, outfit: Outfit): Recolor {
  const [light, dark] = OUTFIT_COLORS[outfit];
  if (look === 'short') return { '#548789': light, '#51614e': dark, '#2e3939': dark };
  if (look === 'long') {
    return {
      '#3b3643': '#6b4226',
      '#4e484a': '#9c6b3f',
      '#f1c471': light,
      '#abc2bc': light,
      '#d78b4a': dark,
      '#8d977f': dark,
    };
  }
  return { '#d14b34': '#9c6b3f', '#8f3e56': '#6b4226', '#548789': light, '#4a5270': dark };
}

/** The same image with some colours changed for others; the rest stays as it was. */
export function recolor(image: Bitmap, colors: Recolor): Bitmap {
  const key = (r: number, g: number, b: number): number => (r << 16) | (g << 8) | b;
  const to = new Map(Object.entries(colors).map(([a, b]) => [key(...parseHex(a)), parseHex(b)]));
  const data = new Uint8ClampedArray(image.data);
  for (let i = 0; i < data.length; i += 4) {
    const found = to.get(key(data[i] ?? 0, data[i + 1] ?? 0, data[i + 2] ?? 0));
    if (found !== undefined && (data[i + 3] ?? 0) > 0) data.set(found, i);
  }
  return { width: image.width, height: image.height, data };
}
