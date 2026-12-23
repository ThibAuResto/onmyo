import { describe, expect, it } from 'vitest';
import { isTipId, tipBefore, TIPS } from './tips';

describe('tipBefore', () => {
  it('explains each kind of gesture the first time it comes', () => {
    expect(tipBefore({ kind: 'gesture', gesture: 'tap' }, [])).toBe('tap');
    expect(tipBefore({ kind: 'gesture', gesture: 'hold' }, ['tap'])).toBe('hold');
  });

  it('tells the parry apart from an attack with the same gesture', () => {
    expect(tipBefore({ kind: 'parry' }, ['tap'])).toBe('parry');
  });

  it('says nothing twice', () => {
    expect(tipBefore({ kind: 'menu' }, TIPS)).toBeNull();
    expect(tipBefore({ kind: 'gesture', gesture: 'tap' }, ['tap'])).toBeNull();
  });

  it('knows its own names only', () => {
    expect(TIPS.every(isTipId)).toBe(true);
    expect(isTipId('sword')).toBe(false);
  });
});
