import { beforeEach, describe, expect, it } from 'vitest';
import { ActionState } from '../core/input/ActionState';
import { parseMapping } from '../core/input/mapping';
import { KeyboardSource } from './KeyboardSource';

const mapping = parseMapping({
  confirm: ['Enter', 'KeyZ'],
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
});

/** Builds a keyboard-like event; Node has Event but not KeyboardEvent. */
interface KeyOptions {
  repeat?: boolean;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
}

function key(
  type: 'keydown' | 'keyup',
  code: string,
  timeStamp: number,
  options: KeyOptions = {},
): Event {
  const event = new Event(type, { cancelable: true });
  Object.defineProperties(event, {
    code: { value: code },
    timeStamp: { value: timeStamp },
    repeat: { value: options.repeat ?? false },
    ctrlKey: { value: options.ctrlKey ?? false },
    metaKey: { value: options.metaKey ?? false },
    altKey: { value: options.altKey ?? false },
    shiftKey: { value: options.shiftKey ?? false },
  });
  return event;
}

function blur(timeStamp: number): Event {
  const event = new Event('blur');
  Object.defineProperty(event, 'timeStamp', { value: timeStamp });
  return event;
}

describe('KeyboardSource', () => {
  let target: EventTarget;
  let state: ActionState;
  let source: KeyboardSource;

  beforeEach(() => {
    target = new EventTarget();
    state = new ActionState();
    source = new KeyboardSource(target, mapping);
    source.attach(state);
  });

  it('turns a mapped key into its action, with the event time', () => {
    target.dispatchEvent(key('keydown', 'KeyZ', 120));
    state.update();
    expect(state.justPressed('confirm')).toBe(true);
    expect(state.pressedAt('confirm')).toBe(120);
    target.dispatchEvent(key('keyup', 'KeyZ', 300));
    state.update();
    expect(state.justReleased('confirm')).toBe(true);
    expect(state.releasedHoldMs('confirm')).toBe(180);
  });

  it('blocks the browser default for mapped keys only', () => {
    const tab = key('keydown', 'Tab', 0);
    const other = key('keydown', 'KeyQ', 0);
    target.dispatchEvent(tab);
    target.dispatchEvent(other);
    expect(tab.defaultPrevented).toBe(true);
    expect(other.defaultPrevented).toBe(false);
  });

  it('ignores auto-repeat of a held key', () => {
    target.dispatchEvent(key('keydown', 'Enter', 0));
    state.update();
    target.dispatchEvent(key('keydown', 'Enter', 500, { repeat: true }));
    state.update();
    expect(state.justPressed('confirm')).toBe(false);
    expect(state.pressedAt('confirm')).toBe(0);
  });

  it.each([
    ['Ctrl', { ctrlKey: true }],
    ['Cmd', { metaKey: true }],
    ['Alt', { altKey: true }],
  ])('leaves %s + key to the browser', (_name, modifier) => {
    const find = key('keydown', 'KeyF', 0, modifier);
    target.dispatchEvent(find);
    state.update();
    expect(state.isDown('debugFps')).toBe(false);
    expect(find.defaultPrevented).toBe(false);
  });

  it('still maps Shift + key', () => {
    const event = key('keydown', 'KeyZ', 0, { shiftKey: true });
    target.dispatchEvent(event);
    state.update();
    expect(state.justPressed('confirm')).toBe(true);
    expect(event.defaultPrevented).toBe(true);
  });

  it('releases a held key even when Ctrl is down at keyup', () => {
    target.dispatchEvent(key('keydown', 'ArrowRight', 0));
    target.dispatchEvent(key('keyup', 'ArrowRight', 50, { ctrlKey: true }));
    state.update();
    expect(state.isDown('right')).toBe(false);
  });

  it('picks up a key still held when focus comes back', () => {
    target.dispatchEvent(key('keydown', 'ArrowLeft', 0));
    target.dispatchEvent(blur(100));
    state.update();
    target.dispatchEvent(key('keydown', 'ArrowLeft', 400, { repeat: true }));
    state.update();
    expect(state.isDown('left')).toBe(true);
    expect(state.pressedAt('left')).toBe(400);
  });

  it('keeps the action down while a second key for it is held', () => {
    target.dispatchEvent(key('keydown', 'Enter', 0));
    target.dispatchEvent(key('keydown', 'KeyZ', 10));
    target.dispatchEvent(key('keyup', 'Enter', 20));
    state.update();
    expect(state.isDown('confirm')).toBe(true);
  });

  it('releases everything when the window loses focus', () => {
    target.dispatchEvent(key('keydown', 'ArrowUp', 0));
    target.dispatchEvent(key('keydown', 'Enter', 0));
    state.update();
    target.dispatchEvent(blur(90));
    state.update();
    expect(state.isDown('up')).toBe(false);
    expect(state.justReleased('confirm')).toBe(true);
  });

  it('lets go of the keys macOS says nothing of when Cmd goes up', () => {
    target.dispatchEvent(key('keydown', 'ArrowRight', 0));
    state.update();
    target.dispatchEvent(Object.assign(key('keyup', 'MetaLeft', 30), { key: 'Meta' }));
    state.update();
    expect(state.isDown('right')).toBe(false);
  });

  it('stops running when Windows only says the other Shift went up (#332)', () => {
    target.dispatchEvent(Object.assign(key('keydown', 'ShiftLeft', 0), { key: 'Shift' }));
    state.update();
    expect(state.isDown('run')).toBe(true);
    target.dispatchEvent(Object.assign(key('keyup', 'ShiftRight', 30), { key: 'Shift' }));
    state.update();
    expect(state.isDown('run')).toBe(false);
  });

  it('stops listening once detached, and releases held keys', () => {
    target.dispatchEvent(key('keydown', 'ArrowUp', 0));
    source.detach();
    state.update();
    expect(state.isDown('up')).toBe(false);
    target.dispatchEvent(key('keydown', 'ArrowDown', 10));
    state.update();
    expect(state.isDown('down')).toBe(false);
  });
});
