import { describe, expect, it, vi } from 'vitest';
import { type MediaQuery, watchPixelRatio } from './pixelRatio';

/** A fake `matchMedia`: records each query and lets the test fire its change. */
function fakeMedia() {
  const queries: { query: string; listener: (() => void) | null }[] = [];
  const media = (query: string): MediaQuery => {
    const entry: (typeof queries)[number] = { query, listener: null };
    queries.push(entry);
    return {
      addEventListener: (_type, listener) => (entry.listener = listener),
      removeEventListener: (_type, listener) => {
        if (entry.listener === listener) entry.listener = null;
      },
    };
  };
  const fire = (): void => queries.at(-1)?.listener?.();
  return { media, queries, fire };
}

describe('watchPixelRatio', () => {
  it('listens for the ratio leaving its current value', () => {
    const { media, queries } = fakeMedia();
    watchPixelRatio(media, () => 1.5, vi.fn());
    // The -webkit- query covers Safari before 16, which has no dppx.
    expect(queries.map((q) => q.query)).toEqual([
      '(resolution: 1.5dppx), (-webkit-device-pixel-ratio: 1.5)',
    ]);
  });

  it('keeps watching even if the callback throws', () => {
    const { media, queries, fire } = fakeMedia();
    const onChange = vi.fn(() => {
      throw new Error('boom');
    });
    watchPixelRatio(media, () => 1, onChange);
    expect(fire).toThrow('boom');
    expect(queries.at(-1)?.listener).not.toBeNull();
  });

  it('reports a change, then listens again from the new ratio', () => {
    const { media, queries, fire } = fakeMedia();
    let ratio = 1;
    const onChange = vi.fn();
    watchPixelRatio(media, () => ratio, onChange);

    ratio = 1.5;
    fire();
    ratio = 2;
    fire();

    expect(onChange).toHaveBeenCalledTimes(2);
    expect(queries.map((q) => q.query.split(',')[0])).toEqual([
      '(resolution: 1dppx)',
      '(resolution: 1.5dppx)',
      '(resolution: 2dppx)',
    ]);
    // Only the latest query still listens.
    expect(queries.filter((q) => q.listener !== null)).toHaveLength(1);
  });

  it('stops listening once stopped', () => {
    const { media, queries, fire } = fakeMedia();
    const onChange = vi.fn();
    const stop = watchPixelRatio(media, () => 1, onChange);
    stop();
    fire();
    expect(onChange).not.toHaveBeenCalled();
    expect(queries.every((q) => q.listener === null)).toBe(true);
  });
});
