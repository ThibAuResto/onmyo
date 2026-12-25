import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { filesOfBuild } from './first-load';

const dirs: string[] = [];
function build(...files: string[]): string {
  const dist = mkdtempSync(join(tmpdir(), 'onmyo-dist-'));
  dirs.push(dist);
  mkdirSync(join(dist, 'assets'));
  for (const file of files) writeFileSync(join(dist, 'assets', file), 'x');
  return dist;
}
afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true });
});

const PAGE = `<script type="module" src="./assets/index-a1.js"></script>
  <link rel="modulepreload" href="./assets/phaser-b2.js">`;

describe('the files of the first load (#349)', () => {
  it('counts the page, its code and what the game asks for, each once', () => {
    const urls = ['assets/gen/title.png', 'assets/gen/title.png'];
    expect(filesOfBuild(build(), PAGE, urls)).toEqual([
      'index.html',
      'assets/index-a1.js',
      'assets/phaser-b2.js',
      'assets/gen/title.png',
    ]);
  });

  it('finds a map under its hashed name', () => {
    expect(filesOfBuild(build('port-Xy12.tmj'), '', ['/data/maps/port.tmj'])).toContain(
      'assets/port-Xy12.tmj',
    );
  });

  it('counts a map put in the code with the code', () => {
    expect(filesOfBuild(build(), '', ['/data/maps/port.tmj'])).toEqual(['index.html']);
  });
});
