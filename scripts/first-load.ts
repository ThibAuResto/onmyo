/**
 * What a new player downloads before they can walk (GAME_DESIGN.md §10.3): the
 * page and its code, the fonts, the title, then the first zone and its music.
 * The scenes ask for the same lists (src/story/files.ts), so it cannot drift.
 * Usage: bunx vite build && bun scripts/first-load.ts [budget in bytes]
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, extname, join } from 'node:path';
import { createServer } from 'vite';

/** The files of the build a list of the game's urls and the page itself stand for. */
export function filesOfBuild(dist: string, page: string, urls: readonly string[]): string[] {
  const built = readdirSync(join(dist, 'assets'));
  // Vite adds a hash to what the code imports by url, and puts the smallest in
  // the code itself: those have no file, and weigh in it.
  const hashed = (url: string): string[] => {
    const [ext, name] = [extname(url), basename(url, extname(url))];
    const found = built.find((f) => f.startsWith(`${name}-`) && f.endsWith(ext));
    return found === undefined ? [] : [`assets/${found}`];
  };
  const linked = [...page.matchAll(/(?:src|href)="\.\/([^"]+)"/g)].flatMap((m) => m[1] ?? []);
  return [
    ...new Set([
      'index.html',
      ...linked,
      ...urls.flatMap((url) => (url.startsWith('/') ? hashed(url) : [url])),
    ]),
  ];
}

/** Every url the title and the first zone ask for, from the game's own lists. */
export async function firstUrls(): Promise<string[]> {
  // The game's modules go through Vite, which knows its `?url` imports.
  const vite = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
    logLevel: 'error',
    optimizeDeps: { noDiscovery: true },
  });
  try {
    const load = async <T>(path: string): Promise<T> => (await vite.ssrLoadModule(path)) as T;
    const { titleFiles, zoneFiles } =
      await load<typeof import('../src/story/files')>('/src/story/files.ts');
    const { Progress } = await load<typeof import('../src/progress/installProgress')>(
      '/src/progress/installProgress.ts',
    );
    const { START, ZONES } = await load<typeof import('../data/maps/zones')>('/data/maps/zones.ts');
    const { TRACKS } = await load<typeof import('../data/music/tracks')>('/data/music/tracks.ts');
    const { musicFor } = await load<typeof import('../src/core/audio/musicFor')>(
      '/src/core/audio/musicFor.ts',
    );
    const { FONTS } = await load<typeof import('../data/ui/washi')>('/data/ui/washi.ts');
    const { effectFile } = await load<typeof import('../data/effects')>('/data/effects.ts');
    return [
      ...Object.values(FONTS).map((font) => font.url),
      ...titleFiles(new Progress()).map((file) => file.url),
      ...zoneFiles(START.zone, new Progress()).map((file) => file.url),
      effectFile('fire'),
      TRACKS.theme.url,
      TRACKS[musicFor(START.zone, ZONES[START.zone].fixedHour)].url,
    ];
  } finally {
    await vite.close();
  }
}

const mb = (bytes: number): string => (bytes / 1048576).toFixed(2);

if (import.meta.main) {
  const dist = 'dist';
  const page = readFileSync(join(dist, 'index.html'), 'utf8');
  const files = filesOfBuild(dist, page, await firstUrls())
    .map((path) => ({ path, size: statSync(join(dist, path)).size }))
    .sort((a, b) => b.size - a.size);
  const total = files.reduce((sum, { size }) => sum + size, 0);
  const budget = Number(process.argv[2] ?? 10485760);
  // In Markdown and in French: the CI adds it to the run's summary as it is.
  console.log(`### Premier chargement\n`);
  console.log(`**${mb(total)} Mo** / budget ${mb(budget)} Mo, en ${files.length} fichiers\n`);
  console.log('```');
  for (const { path, size } of files.slice(0, 10)) {
    console.log(`${(size / 1024).toFixed(1).padStart(8)} Ko  ${path}`);
  }
  console.log('```');
  if (total > budget) {
    console.error(`First load is ${mb(total)} MB, over the ${mb(budget)} MB budget`);
    process.exit(1);
  }
}
