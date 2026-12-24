/**
 * Cuts the washi fonts (ADR 0009) down to what the game shows, as woff2 in
 * public/assets/fonts/, and writes their glyph widths to data/fonts/metrics.json
 * for the text layout (src/core/text/textLayout.ts).
 *
 * Kept: basic Latin, Latin-1 and the French extras œ Œ … ‘ ’ “ ” in every font, plus the type
 * kanji (data/combat/types.ts) in Shippori Mincho only. It fails when a font
 * lacks one of them, when a player text uses a character outside the subset,
 * or when a font's license reserves its name.
 *
 * Usage: bun run fonts:subset (needs fontTools: pip install fonttools brotli)
 * Sources, not in git: the Google Fonts family zips, unzipped into
 * assets-src/fonts/zen-maru-gothic/ and assets-src/fonts/shippori-mincho/.
 */
import { spawnSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { TYPES } from '../data/combat/types';
import { allPlayerTexts } from '../data/i18n/texts';
import { FONTS, type WashiFont } from '../data/ui/washi';
import type { FontMetrics } from '../src/core/text/textLayout';

const SOURCES = 'assets-src/fonts';
const OUT = 'public/assets';
const METRICS = 'data/fonts/metrics.json';

interface Family {
  readonly dir: string;
  /** Where its OFL license goes, next to the fonts. */
  readonly license: string;
}

const FAMILIES = {
  zenMaru: { dir: 'zen-maru-gothic', license: 'fonts/OFL-zen-maru-gothic.txt' },
  shippori: { dir: 'shippori-mincho', license: 'fonts/OFL-shippori-mincho.txt' },
} as const satisfies Record<string, Family>;

/**
 * Each washi font: its family, its source file there, whether it carries the
 * kanji, and whether its digits are made fixed width (GAME_DESIGN.md §9.1:
 * numbers are in Zen Maru Gothic, which only has proportional digits).
 */
const SUBSETS: Record<
  WashiFont,
  { family: keyof typeof FAMILIES; file: string; kanji: boolean; tabularDigits: boolean }
> = {
  text: { family: 'zenMaru', file: 'ZenMaruGothic-Medium.ttf', kanji: false, tabularDigits: true },
  strong: { family: 'zenMaru', file: 'ZenMaruGothic-Bold.ttf', kanji: false, tabularDigits: true },
  title: { family: 'shippori', file: 'ShipporiMincho-Bold.ttf', kanji: true, tabularDigits: false },
};

/**
 * French typography outside Latin-1: the œ of « cœur », the ellipsis and the
 * curly quotes and apostrophe. Kept in data/fonts/metrics.json, so tests can
 * check them (src/core/text/fontMetrics.test.ts).
 */
const FRENCH_EXTRA = 'œŒ…‘’“”';

/** Basic Latin and Latin-1, printable characters only, plus FRENCH_EXTRA. */
const LATIN =
  [
    ...range(0x20, 0x7e),
    ...range(0xa0, 0xff).filter((c) => c !== 0xad), // no soft hyphen
  ]
    .map((c) => String.fromCodePoint(c))
    .join('') + FRENCH_EXTRA;
const KANJI = Object.values(TYPES)
  .map((type) => type.kanji)
  .join('');

interface FontInfo extends FontMetrics {
  readonly missing: readonly string[];
  readonly license: string;
  readonly familyName: string;
}

function range(from: number, to: number): number[] {
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
}

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

function run(command: string, args: readonly string[]): string {
  const result = spawnSync(command, args, { encoding: 'utf8' });
  if (result.error) fail(`${command} failed to start: ${result.error.message}`);
  if (result.status !== 0) fail(`${command} failed:\n${result.stderr}`);
  return result.stdout;
}

function fontInfo(path: string, chars: string): FontInfo {
  return JSON.parse(run('python3', ['scripts/font-info.py', path, chars])) as FontInfo;
}

// Player texts must only use characters every font keeps.
const outside = new Set(
  [...allPlayerTexts().join('')].filter((c) => !LATIN.includes(c) && c !== '\n'),
);
if (outside.size > 0) {
  fail(
    `Player texts use characters outside the font subset: ${[...outside].join(' ')}\n` +
      'Add them to LATIN in scripts/subset-fonts.ts, or change the texts.',
  );
}

for (const [key, family] of Object.entries(FAMILIES)) {
  const license = join(SOURCES, family.dir, 'OFL.txt');
  if (!existsSync(license)) {
    fail(
      `Missing ${license}: unzip the Google Fonts "${key}" family zip into ${dirname(license)}/.`,
    );
  }
  // OFL: a Reserved Font Name, declared in the copyright lines above the
  // license text, may not be kept on a modified (subset) font.
  const header = readFileSync(license, 'utf8').split(/This Font Software is licensed/i)[0] ?? '';
  if (/Reserved Font Name/i.test(header)) {
    fail(`${license} reserves a font name: a subset could not keep it (ADR 0009).`);
  }
  mkdirSync(dirname(join(OUT, family.license)), { recursive: true });
  copyFileSync(license, join(OUT, family.license));
}

const metrics: Record<string, FontMetrics> = {};
for (const [font, subset] of Object.entries(SUBSETS) as [
  WashiFont,
  (typeof SUBSETS)[WashiFont],
][]) {
  const source = join(SOURCES, FAMILIES[subset.family].dir, subset.file);
  if (!existsSync(source)) fail(`Missing ${source}.`);
  const chars = LATIN + (subset.kanji ? KANJI : '');
  const out = join(OUT, FONTS[font].url.replace(/^assets\//, ''));

  const before = fontInfo(source, chars);
  if (before.missing.length > 0) {
    fail(`${subset.file} has no glyph for: ${before.missing.join(' ')}`);
  }
  run('pyftsubset', [
    source,
    `--text=${chars}`,
    '--flavor=woff2',
    '--no-hinting',
    '--desubroutinize',
    `--output-file=${out}`,
  ]);
  if (subset.tabularDigits) run('python3', ['scripts/font-tabular-digits.py', out]);
  // pyftsubset drops what it cannot find without a word: check the result too.
  const after = fontInfo(out, chars);
  if (after.missing.length > 0) fail(`${out} lost: ${after.missing.join(' ')}`);
  metrics[FONTS[font].key] = { unitsPerEm: after.unitsPerEm, advances: after.advances };

  const digits = new Set([...'0123456789'].map((d) => after.advances[d]));
  console.log(
    `${out}: ${(statSync(out).size / 1024).toFixed(1)} KB, ${Object.keys(after.advances).length} glyphs, ` +
      `digits ${digits.size === 1 ? 'fixed width' : 'NOT fixed width'}, ${after.familyName}`,
  );
}

mkdirSync(dirname(METRICS), { recursive: true });
writeFileSync(METRICS, `${JSON.stringify(metrics, null, 2)}\n`);
console.log(`${METRICS}: written.`);
