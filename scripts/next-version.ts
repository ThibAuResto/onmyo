/**
 * Which version a promotion puts online, and the tag it leaves (#623, ADR 0018):
 * `qlt` tries a version (`v0.7.0-rc.1`, then `rc.2`…), prod releases the one tried last (`v0.7.0`).
 * Usage, in `.github/workflows/promote.yml`: git tag | bun scripts/next-version.ts <qlt|prod> [tag] [version]
 */
import { readFileSync } from 'node:fs';

export type Target = 'qlt' | 'prod';

interface Version {
  readonly numbers: readonly [major: number, minor: number, patch: number];
  /** The try on `qlt`; null once released. */
  readonly rc: number | null;
}

export interface Promotion {
  /** What goes online: `head`, the last commit of `main`, or a version already tagged. */
  readonly source: string;
  /** The tag to set once it is there; null when going back to a version. */
  readonly tag: string | null;
}

/** The first version, while none has been tagged: seven years. */
const FIRST = '0.7.0';

function parse(tag: string): Version | null {
  const found = /^v(\d+)\.(\d+)\.(\d+)(?:-rc\.(\d+))?$/.exec(tag);
  if (found === null) return null;
  const [, major, minor, patch, rc] = found;
  return {
    numbers: [Number(major), Number(minor), Number(patch)],
    rc: rc === undefined ? null : Number(rc),
  };
}

const nameOf = ({ numbers }: Version): string => numbers.join('.');

/** Older first; a release comes after its tries. */
function compare(a: Version, b: Version): number {
  for (const i of [0, 1, 2] as const) {
    if (a.numbers[i] !== b.numbers[i]) return a.numbers[i] - b.numbers[i];
  }
  return (a.rc ?? Infinity) === (b.rc ?? Infinity) ? 0 : (a.rc ?? Infinity) - (b.rc ?? Infinity);
}

/** What to promote to `target`. Throws, in words for whoever pressed the button. */
export function promotion(
  target: Target,
  tags: readonly string[],
  { tag = '', version = '' }: { readonly tag?: string; readonly version?: string } = {},
): Promotion {
  const known = tags
    .map(parse)
    .filter((found) => found !== null)
    .sort(compare);
  const released = known.filter(({ rc }) => rc === null);
  const isReleased = (name: string): boolean => released.some((one) => nameOf(one) === name);

  if (tag !== '') {
    if (version !== '') throw new Error('Choisis un tag ou un numéro, pas les deux.');
    const chosen = parse(tag);
    if (chosen === null || !tags.includes(tag)) throw new Error(`Aucune version ${tag}.`);
    if (target === 'qlt' || chosen.rc === null) return { source: tag, tag: null };
    if (isReleased(nameOf(chosen))) {
      throw new Error(`v${nameOf(chosen)} est déjà sortie : choisis ce tag pour y revenir.`);
    }
    return { source: tag, tag: `v${nameOf(chosen)}` };
  }

  const last = known.at(-1);
  if (target === 'prod') {
    if (version !== '') throw new Error('Le numéro se choisit en passant sur qlt.');
    if (last === undefined || last.rc === null) {
      throw new Error("Rien de nouveau sur qlt : promeus d'abord une version vers qlt.");
    }
    return { source: `v${nameOf(last)}-rc.${last.rc}`, tag: `v${nameOf(last)}` };
  }

  const name = version !== '' ? version : nextName(last);
  const wanted = parse(`v${name}-rc.1`);
  if (wanted === null) throw new Error(`« ${name} » n'est pas un numéro comme 0.8.0.`);
  const newest = released.at(-1);
  if (newest !== undefined && compare({ ...wanted, rc: null }, newest) <= 0) {
    throw new Error(`v${nameOf(newest)} est déjà sortie : choisis un numéro plus grand.`);
  }
  if (last !== undefined && compare({ ...wanted, rc: null }, last) < 0) {
    throw new Error(
      `v${nameOf(last)} est déjà à l'essai : choisis un numéro au moins aussi grand.`,
    );
  }
  const tries = known.filter((one) => one.rc !== null && nameOf(one) === nameOf(wanted));
  return { source: 'head', tag: `v${nameOf(wanted)}-rc.${(tries.at(-1)?.rc ?? 0) + 1}` };
}

/** The version being tried, else the one after the last release. */
function nextName(last: Version | undefined): string {
  if (last === undefined) return FIRST;
  const [major, minor] = last.numbers;
  return last.rc === null ? `${major}.${minor + 1}.0` : nameOf(last);
}

if (import.meta.main) {
  const [target = '', tag = '', version = ''] = process.argv.slice(2);
  if (target !== 'qlt' && target !== 'prod') throw new Error(`Unknown target: ${target}`);
  const tags = readFileSync(0, 'utf8').split('\n').filter(Boolean);
  try {
    const { source, tag: next } = promotion(target, tags, { tag, version });
    console.log(`source=${source}\ntag=${next ?? ''}`);
  } catch (error) {
    console.error(`::error::${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
  }
}
