import METRICS from '../../../data/fonts/metrics.json';
import { FONTS, type WashiFont } from '../../../data/ui/washi';
import type { FontMetrics } from './textLayout';

/** Glyph widths of a washi font, written by `bun run fonts:subset`. */
export function metricsOf(font: WashiFont): FontMetrics {
  const metrics = (METRICS as Readonly<Record<string, FontMetrics>>)[FONTS[font].key];
  if (metrics === undefined) throw new Error(`No metrics for ${font}: run bun run fonts:subset`);
  return metrics;
}
