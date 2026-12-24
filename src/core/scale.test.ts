import { describe, expect, it } from 'vitest';
import {
  BASE,
  HUGE_UI,
  canvasSize,
  isTextSize,
  narrowestUi,
  screenLayout,
  shownTextSize,
  textSizesFor,
  snapToArt,
  steppedZoom,
  TILE,
  UI_REFERENCE,
  WORLD_ZOOM_STEP,
} from './scale';

describe('steppedZoom', () => {
  it('fills a 1080p screen exactly at x6', () => {
    expect(steppedZoom(1920, 1080, 320, 180)).toBe(6);
  });

  it('rounds down to stay whole and inside the viewport', () => {
    expect(steppedZoom(1366, 768, 320, 180)).toBe(4);
  });

  it('is limited by the tighter axis', () => {
    expect(steppedZoom(1920, 400, 320, 180)).toBe(2);
  });

  it('never goes below 1', () => {
    expect(steppedZoom(200, 100, 320, 180)).toBe(1);
  });

  it('goes by halves when asked to', () => {
    expect(steppedZoom(1366, 768, 640, 360, 0.5)).toBe(2);
    expect(steppedZoom(1600, 900, 640, 360, 0.5)).toBe(2.5);
    expect(steppedZoom(200, 100, 640, 360, 0.5)).toBe(0.5);
  });

  it('rejects an empty base resolution', () => {
    expect(() => steppedZoom(800, 600, 0, 180)).toThrow(RangeError);
  });
});

describe('canvasSize', () => {
  it('matches the window on a plain screen', () => {
    expect(canvasSize(1920, 1080, 1)).toEqual({ width: 1920, height: 1080 });
  });

  it('counts device pixels, not CSS pixels', () => {
    // A 4K screen at 150 % Windows scaling: the browser reports 2560×1440.
    expect(canvasSize(2560, 1440, 1.5)).toEqual({ width: 3840, height: 2160 });
  });

  it('rounds to whole pixels', () => {
    expect(canvasSize(1366.5, 767.6, 1.25)).toEqual({ width: 1708, height: 960 });
  });
});

const UI = { width: 640, height: 360 };

describe('screenLayout', () => {
  it('fills a 1080p screen: world x3, interface x3', () => {
    expect(screenLayout(1920, 1080, BASE, UI)).toEqual({
      worldZoom: 3,
      uiZoom: 3,
      viewport: { x: 0, y: 0, width: 1920, height: 1080 },
      ui: { width: 640, height: 360 },
    });
  });

  it('fills a 4K screen: world x6, interface x6', () => {
    const layout = screenLayout(3840, 2160, BASE, UI);
    expect(layout.worldZoom).toBe(6);
    expect(layout.uiZoom).toBe(6);
    expect(layout.ui).toEqual({ width: 640, height: 360 });
  });

  it('centres the world in a window it does not fill', () => {
    const layout = screenLayout(1366, 768, BASE, UI);
    expect(layout.worldZoom).toBe(2);
    expect(layout.viewport).toEqual({ x: 43, y: 24, width: 1280, height: 720 });
  });

  it('rounds the interface zoom to the nearest whole one', () => {
    // 1024×768: world x1.5 (960×540), interface x2 rather than a tiny x1.
    const layout = screenLayout(1024, 768, BASE, UI);
    expect(layout.worldZoom).toBe(1.5);
    expect(layout.uiZoom).toBe(2);
    expect(layout.ui).toEqual({ width: 480, height: 270 });
  });

  it('gives the interface less room when the zoom rounds up', () => {
    // 2240×1260: world x3.5, interface 3.5 rounded up to x4, so 560×315 instead of 640×360.
    const layout = screenLayout(2240, 1260, BASE, UI);
    expect(layout.worldZoom).toBe(3.5);
    expect(layout.uiZoom).toBe(4);
    expect(layout.ui).toEqual({ width: 560, height: 315 });
  });

  it('rejects an empty interface reference', () => {
    expect(() => screenLayout(800, 600, BASE, { width: 0, height: 360 })).toThrow(RangeError);
  });

  it('never shrinks the interface below one pixel per pixel', () => {
    const layout = screenLayout(320, 180, BASE, UI);
    expect(layout.uiZoom).toBe(1);
    expect(layout.ui).toEqual({ width: 320, height: 180 });
  });
});

describe('the large text size (#137)', () => {
  const zooms = (width: number, height: number): number[] =>
    (['normal', 'large'] as const).map(
      (size) => screenLayout(width, height, BASE, UI_REFERENCE, size).uiZoom,
    );

  it('is a third larger in 1080p and in 4K', () => {
    expect(zooms(1920, 1080)).toEqual([3, 4]);
    expect(zooms(3840, 2160)).toEqual([6, 8]);
  });

  it('changes nothing where no larger whole zoom leaves enough room', () => {
    expect(zooms(1280, 720)).toEqual([2, 2]);
  });

  it('doubles the text at `huge`, down to the compact interface (#137)', () => {
    const huge = screenLayout(1920, 1080, BASE, UI_REFERENCE, 'huge');
    expect(huge.uiZoom).toBe(2 * screenLayout(1920, 1080, BASE, UI_REFERENCE).uiZoom);
    expect(huge.ui).toEqual(HUGE_UI);
    for (let zoom = 2; zoom <= 24; zoom++) {
      const { ui } = screenLayout(
        BASE.width * zoom,
        BASE.height * zoom,
        BASE,
        UI_REFERENCE,
        'huge',
      );
      expect(ui.width).toBeGreaterThanOrEqual(HUGE_UI.width);
      expect(ui.height).toBeGreaterThanOrEqual(HUGE_UI.height);
    }
  });

  it('offers only the sizes that change something on the canvas', () => {
    const sizes = (width: number, height: number) =>
      textSizesFor({ width, height }, BASE, UI_REFERENCE);
    expect(sizes(1920, 1080)).toEqual(['normal', 'large', 'huge']);
    expect(sizes(1280, 720)).toEqual(['normal', 'huge']);
    expect(shownTextSize(sizes(1280, 720), 'large')).toBe('normal');
    expect(shownTextSize(sizes(1280, 720), 'huge')).toBe('huge');
  });

  it('never shrinks the text, nor goes under the narrowest interface', () => {
    const least = narrowestUi(BASE, UI_REFERENCE);
    for (let zoom = 2; zoom <= 24; zoom++) {
      const [width, height] = [BASE.width * zoom, BASE.height * zoom];
      const normal = screenLayout(width, height, BASE, UI_REFERENCE);
      const large = screenLayout(width, height, BASE, UI_REFERENCE, 'large');
      expect(large.uiZoom).toBeGreaterThanOrEqual(normal.uiZoom);
      expect(large.ui.width).toBeGreaterThanOrEqual(least.width);
      expect(large.ui.height).toBeGreaterThanOrEqual(least.height);
      expect(large.worldZoom).toBe(normal.worldZoom);
    }
  });

  it('knows its own names only', () => {
    expect(isTextSize('large')).toBe(true);
    expect(isTextSize('gigantic')).toBe(false);
  });
});

describe('narrowestUi', () => {
  it('is 480×270 for the game frames: a 960×540 frame at ×2', () => {
    expect(narrowestUi(BASE, UI_REFERENCE)).toEqual({ width: 480, height: 270 });
  });

  it('is the smallest interface over every world zoom from ×1', () => {
    const narrowest = narrowestUi(BASE, UI_REFERENCE);
    for (let zoom = 1; zoom <= 12; zoom += WORLD_ZOOM_STEP) {
      const { ui } = screenLayout(BASE.width * zoom, BASE.height * zoom, BASE, UI_REFERENCE);
      expect(ui.width).toBeGreaterThanOrEqual(narrowest.width);
    }
  });
});

describe('snapToArt', () => {
  it('keeps the centre of a tile, and puts any place on a whole device pixel', () => {
    expect(snapToArt(3 * TILE + TILE / 2)).toBe(3 * TILE + TILE / 2);
    for (const value of [0, 17.3, 101, 250.9]) {
      for (const zoom of [1.5, 2, 2.5]) {
        expect(Number.isInteger(snapToArt(value) * zoom)).toBe(true);
      }
    }
  });
});
