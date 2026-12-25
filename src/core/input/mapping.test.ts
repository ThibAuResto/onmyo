import { describe, expect, it } from 'vitest';
import keyboard from '../../../data/input/keyboard.json';
import { ACTIONS } from './actions';
import { parseMapping } from './mapping';

const full = {
  confirm: ['Enter'],
  cancel: ['Escape'],
  up: ['ArrowUp'],
  down: ['ArrowDown'],
  left: ['ArrowLeft'],
  right: ['ArrowRight'],
  menu: ['Tab'],
  run: ['ShiftLeft'],
  reveal: ['KeyR'],
  light: ['KeyE'],
  debugTime: ['KeyT'],
  debugFps: ['KeyF'],
};

describe('parseMapping', () => {
  it('maps each control to its action', () => {
    const mapping = parseMapping({ ...full, confirm: ['Enter', 'KeyZ'] });
    expect(mapping.get('Enter')).toBe('confirm');
    expect(mapping.get('KeyZ')).toBe('confirm');
    expect(mapping.get('Tab')).toBe('menu');
    expect(mapping.get('KeyQ')).toBeUndefined();
  });

  it('accepts the shipped keyboard mapping and binds every action', () => {
    const bound = new Set(parseMapping(keyboard).values());
    expect([...bound].sort()).toEqual([...ACTIONS].sort());
  });

  it('rejects something that is not an object', () => {
    expect(() => parseMapping(null)).toThrow();
    expect(() => parseMapping(['Enter'])).toThrow();
    expect(() => parseMapping('Enter')).toThrow();
  });

  it('rejects an unknown action', () => {
    expect(() => parseMapping({ ...full, jump: ['Space'] })).toThrow(/Unknown action/);
  });

  it('rejects an empty or invalid control list', () => {
    expect(() => parseMapping({ ...full, menu: [] })).toThrow(/non-empty/);
    expect(() => parseMapping({ ...full, menu: 'Tab' })).toThrow(/non-empty/);
    expect(() => parseMapping({ ...full, menu: [''] })).toThrow(/invalid control/);
    expect(() => parseMapping({ ...full, menu: [42] })).toThrow(/invalid control/);
  });

  it('rejects a control bound to two actions', () => {
    expect(() => parseMapping({ ...full, cancel: ['Escape', 'Enter'] })).toThrow(/both/);
  });

  it('rejects a control listed twice under the same action', () => {
    expect(() => parseMapping({ ...full, confirm: ['Enter', 'Enter'] })).toThrow(
      /Control "Enter" is listed twice under "confirm"/,
    );
  });

  it('rejects a mapping that leaves an action unbound', () => {
    const partial: Partial<typeof full> = { ...full };
    delete partial.menu;
    expect(() => parseMapping(partial)).toThrow(/Unbound actions: menu/);
  });
});
