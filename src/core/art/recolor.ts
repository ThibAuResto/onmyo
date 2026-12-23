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
