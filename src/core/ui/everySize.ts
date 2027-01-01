import { BASE, screenLayout, TEXT_SIZES, UI_REFERENCE, WORLD_ZOOM_STEP, type Size } from '../scale';

/** For the tests: every interface a window gives, from 640×360 to beyond 4K, at every text size (#594). */
export function everySize(): Size[] {
  const found = new Map<string, Size>();
  for (let zoom = 2 * WORLD_ZOOM_STEP; zoom <= 12; zoom += WORLD_ZOOM_STEP) {
    for (const size of TEXT_SIZES) {
      const [width, height] = [BASE.width * zoom, BASE.height * zoom];
      const { ui } = screenLayout(width, height, BASE, UI_REFERENCE, size);
      found.set(ui.width.toFixed(2), ui);
    }
  }
  return [...found.values()].sort((a, b) => a.width - b.width);
}
