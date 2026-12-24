import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative base: the build works at any URL (Cloudflare Pages per-branch aliases, itch.io later).
  base: './',
  server: {
    port: 5173,
    strictPort: true,
  },
  build: {
    target: 'es2022',
    // Phaser alone is ~1.4 MB minified; the real budget is 10 MB first load (GAME_DESIGN §10.3).
    chunkSizeWarningLimit: 1600,
  },
  test: {
    include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'],
    environment: 'node',
    // `bun run test:coverage`: what the tests reach, src/core first. Listing
    // every file shows the pure modules no test loads. No threshold yet.
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['src/**/*.test.ts', 'src/testing/**', 'src/types/**'],
      reporter: ['text-summary', 'html'],
    },
  },
});
