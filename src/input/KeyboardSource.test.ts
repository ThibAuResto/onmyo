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
  language: ['KeyL'],
  debugTime: ['KeyT'],
  debugFps: ['KeyF'],
});

/** Builds a keyboard-like event; Node has Event but not KeyboardEvent. */
function key(type: 'keydown' | 'keyup', code: string, timeStamp: number, repeat = false): Event {
  const event = new Event(type, { cancelable: true });
  Object.defineProperties(event, {
    code: { value: code },
    repeat: { value: repeat },
    timeStamp: { value: timeStamp },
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

  it('ignores auto-repeat', () => {
    target.dispatchEvent(key('keydown', 'Enter', 0));
    state.update();
    target.dispatchEvent(key('keydown', 'Enter', 500, true));
    state.update();
    expect(state.justPressed('confirm')).toBe(false);
    expect(state.pressedAt('confirm')).toBe(0);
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
