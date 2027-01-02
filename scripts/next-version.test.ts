import { describe, expect, it } from 'vitest';
import { promotion } from './next-version';

describe('a promotion to qlt', () => {
  it('tries the first version, then the same one again until it is released', () => {
    expect(promotion('qlt', [])).toEqual({ source: 'head', tag: 'v0.7.0-rc.1' });
    expect(promotion('qlt', ['v0.7.0-rc.1']).tag).toBe('v0.7.0-rc.2');
    // Ten comes after nine, whatever the order git gives.
    expect(promotion('qlt', ['v0.7.0-rc.10', 'v0.7.0-rc.9']).tag).toBe('v0.7.0-rc.11');
  });

  it('goes on to the next version after a release', () => {
    expect(promotion('qlt', ['v0.7.0', 'v0.7.0-rc.3']).tag).toBe('v0.8.0-rc.1');
  });

  it('takes the number asked for, unless it is behind', () => {
    const tags = ['v0.7.0-rc.1', 'v0.7.0', 'v0.8.0-rc.1'];
    expect(promotion('qlt', tags, { version: '1.0.0' }).tag).toBe('v1.0.0-rc.1');
    expect(promotion('qlt', tags, { version: '0.8.0' }).tag).toBe('v0.8.0-rc.2');
    for (const version of ['0.7.0', '0.6.0', '0.7.1', 'v1', '1.0.0; rm']) {
      expect(() => promotion('qlt', tags, { version }), version).toThrow();
    }
  });

  it('goes back to a tag without setting another', () => {
    const tags = ['v0.7.0-rc.1', 'v0.7.0-rc.2'];
    expect(promotion('qlt', tags, { tag: 'v0.7.0-rc.1' })).toEqual({
      source: 'v0.7.0-rc.1',
      tag: null,
    });
  });
});

describe('a promotion to prod', () => {
  it('releases the version tried last on qlt', () => {
    expect(promotion('prod', ['v0.7.0-rc.1', 'v0.7.0-rc.2'])).toEqual({
      source: 'v0.7.0-rc.2',
      tag: 'v0.7.0',
    });
  });

  it('has nothing to release before a try, or after a release', () => {
    expect(() => promotion('prod', [])).toThrow();
    expect(() => promotion('prod', ['v0.7.0-rc.1', 'v0.7.0'])).toThrow();
  });

  it('releases the try chosen, and goes back to a past release', () => {
    const tags = ['v0.7.0-rc.1', 'v0.7.0', 'v0.8.0-rc.1', 'v0.8.0-rc.2'];
    expect(promotion('prod', tags, { tag: 'v0.8.0-rc.1' }).tag).toBe('v0.8.0');
    expect(promotion('prod', tags, { tag: 'v0.7.0' })).toEqual({ source: 'v0.7.0', tag: null });
    // Never two sets of files under one number.
    expect(() => promotion('prod', tags, { tag: 'v0.7.0-rc.1' })).toThrow();
  });

  it('takes no tag it does not know, nor a number', () => {
    for (const tag of ['v9.9.9', 'main', 'v0.7.0-beta', '$(id)']) {
      expect(() => promotion('prod', ['v0.7.0', 'v0.7.0-beta'], { tag }), tag).toThrow();
    }
    expect(() => promotion('prod', ['v0.7.0-rc.1'], { version: '0.8.0' })).toThrow();
  });
});
